/* The shared "brain" of Chitti and Nila.
   It answers questions from what is written on this site and nothing else. The whole site is
   split into short passages at build time (/robot-kb.json). This file loads those passages when
   the first question is asked, builds a search index in the reader's browser, finds the passages
   that best match the question, and replies with the sentences that answer it plus a link to the
   exact section. No question ever leaves the browser.

   window.aiwaBrain.ask(question)  -> Promise<{ found, parts, more }>
   window.aiwaBrain.more()         -> Promise<{ found, parts, more }>   (the next passage on the same topic)
   `parts` uses the robots' message format: strings, { b: bold }, { a: text, href }, { hit, href, sub }. */
(function () {
  'use strict';
  if (window.aiwaBrain) return;
  var KB_URL = '/robot-kb.json';

  var STOP = Object.create(null);
  ('a an the is are was were be been being to of in on for and or with what whats how why when where which who whom whose ' +
   'do does did can could should would will shall may might must i me my we our you your it its this that these those about ' +
   'explain tell show define definition meaning mean means give please learn understand know want need some any more most there ' +
   'here vs versus between difference different use used using find get help much many like just also than then into from by as ' +
   'at so if not no yes am im have has had let lets us they them their he she his her one say said really very thing things ' +
   'kind sort type types way ways actually exactly simple simply briefly short basically ok okay hi hey hello chitti nila dont cant doesnt isnt ive im never ever still yet new total').split(' ').forEach(function (w) { STOP[w] = 1; });

  // Abbreviations and spelling variants readers type -> the words the lessons use.
  var SYN = {
    nn: 'neural network', ann: 'neural network', dnn: 'deep neural network', mlp: 'neural network layers', cnn: 'convolutional network', cnns: 'convolutional network',
    rnn: 'recurrent network', rnns: 'recurrent network', lstm: 'lstm recurrent', gru: 'recurrent', svm: 'support vector machine', svms: 'support vector machine',
    knn: 'nearest neighbours', nb: 'naive bayes', pca: 'pca principal component', llm: 'language model llm', llms: 'language model llm',
    gpt: 'transformer language model', chatgpt: 'language model llm', ml: 'machine learning', ai: 'artificial intelligence ai', dl: 'deep learning',
    xgboost: 'gradient boosting', lightgbm: 'gradient boosting', catboost: 'gradient boosting', rf: 'random forest', ols: 'least squares',
    mse: 'mean squared error', sgd: 'stochastic gradient descent sgd', tsne: 't-sne', rag: 'rag retrieval', rl: 'reinforcement learning',
    vae: 'vae variational autoencoder', vaes: 'vae variational autoencoder', gan: 'gan generator discriminator', gans: 'gan generator discriminator',
    mcp: 'mcp model context protocol', lora: 'lora low-rank', eda: 'exploring dataset', nlp: 'language text', genai: 'generative', dqn: 'dqn deep q-network',
    ppo: 'ppo policy', kl: 'kl divergence', psi: 'psi population stability index', mlops: 'production deploy monitoring', llmops: 'production llm cost',
    regularization: 'regularisation', optimization: 'optimisation', optimizer: 'optimiser', optimizers: 'optimiser', neighbors: 'neighbours', neighbor: 'neighbours',
    normalization: 'normalisation', quantization: 'quantisation', tokenization: 'tokens tokenizer', initialization: 'initialisation', visualization: 'visualise',
    maths: 'math', mathematics: 'math', hallucination: 'hallucinate wrong confident', hallucinations: 'hallucinate wrong confident', finetune: 'fine-tuning',
    finetuning: 'fine-tuning', backprop: 'backpropagation', convnet: 'convolutional network', perceptron: 'neuron', dataframe: 'pandas table',
    deploy: 'deploy production', deployment: 'deploy production', overfit: 'overfitting', underfit: 'underfitting', 'q-value': 'q-learning value',
    coding: 'programming python code', coder: 'programming python', programmer: 'programming python', code: 'code programming',
    prompt: 'prompt prompting', vector: 'vector vectors', agentic: 'agent', bot: 'agent', chatbot: 'language model assistant',
  };

  function norm(s) { return (s || '').toLowerCase().replace(/[’‘]/g, '\'').replace(/[^a-z0-9²\-'+ ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function stem(w) {
    if (w.length < 4) return w;
    w = w.replace(/'s$/, '').replace(/iz(e|es|ed|ing|ation|er|ers)$/, 'is$1');
    if (/ies$/.test(w) && w.length > 4) return w.slice(0, -3) + 'y';
    if (/sses$/.test(w)) return w.slice(0, -2);
    if (/(ing|ings)$/.test(w) && w.length > 5) { w = w.replace(/ings?$/, ''); if (/(.)\1$/.test(w) && !/(ll|ss)$/.test(w)) w = w.slice(0, -1); return w; }
    if (/ed$/.test(w) && w.length > 4) { w = w.slice(0, -2); if (/(.)\1$/.test(w) && !/(ll|ss)$/.test(w)) w = w.slice(0, -1); return w; }
    if (/es$/.test(w) && w.length > 4 && /(ch|sh|x|z|ss)es$/.test(w)) return w.slice(0, -2);
    if (/s$/.test(w) && !/(ss|us|is)$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function words(s) { return norm(s).split(' ').filter(Boolean); }
  function toks(s) { var out = []; words(s).forEach(function (w) { w = w.replace(/^['-]+|['-]+$/g, ''); if ((w.length > 1 || /^\d$/.test(w)) && !STOP[w]) out.push(stem(w)); }); return out; }

  /* ---------- load and index ---------- */
  var kb = null, loading = null;
  function load() {
    if (kb) return Promise.resolve(kb);
    if (!loading) {
      loading = fetch(KB_URL, { credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error('kb ' + r.status); return r.json(); }).then(function (j) {
        var P = j.p, post = Object.create(null), len = new Float32Array(P.length), total = 0;
        for (var i = 0; i < P.length; i++) {
          var p = P[i], tf = Object.create(null), body = toks(p.x), head = toks(p.t + ' ' + p.h);
          for (var a = 0; a < body.length; a++) tf[body[a]] = (tf[body[a]] || 0) + 1;
          for (a = 0; a < head.length; a++) tf[head[a]] = (tf[head[a]] || 0) + 2.5;      // words in the title or heading count for more
          p._h = ' ' + head.join(' ') + ' ';
          len[i] = body.length + head.length * 2.5; total += len[i];
          for (var w in tf) { (post[w] || (post[w] = [])).push(i, tf[w]); }
        }
        kb = { P: P, post: post, len: len, avg: total / P.length, N: P.length, vocab: Object.keys(post) };
        return kb;
      });
      loading.catch(function () { loading = null; });
    }
    return loading;
  }

  /* ---------- small spelling help: map an unknown word to the closest known one ---------- */
  function near(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return false;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i]; var best = cur[0];
      for (j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (cur[j] < best) best = cur[j]; }
      if (best > max) return false;
      prev = cur;
    }
    return prev[b.length] <= max;
  }
  function fixWord(w) {
    if (kb.post[w] || w.length < 5) return w;
    var max = w.length >= 9 ? 2 : 1, best = null, bestN = 0;
    for (var i = 0; i < kb.vocab.length; i++) {
      var v = kb.vocab[i];
      if (v[0] !== w[0] || !near(w, v, max)) continue;
      var n = kb.post[v].length;
      if (n > bestN) { bestN = n; best = v; }
    }
    return best || w;
  }

  /* ---------- understand the question ---------- */
  function topicOf(q) {
    return norm(q).replace(/^(so |and |but |ok |okay |please |hey |hi )+/, '')
      .replace(/^(what is|what are|what's|whats|what does|what do|explain|define|describe|tell me about|tell me|meaning of|how does|how do|how is|how are|how can i|how to|teach me|i want to learn|show me|where can i learn|do you know|can you explain|what is meant by|what do you mean by|who is|who are|why is|why are|why does|why do|when should i use|when to use|give me|give an|give)\s+/, '')
      .replace(/^(about|a|an|the)\s+/, '').replace(/\s+(work|works|mean|means|do|does|used for|is|are)$/, '').trim();
  }
  function parse(q, last) {
    var n = norm(q), raw = words(n), list = [], seen = Object.create(null), corrected = [];
    var starter = /^(why|how|and|so|but|what about|how about|example|examples|an example|give (me )?an example|when|where|really|which one)\b/.test(n);
    var pronoun = /\b(it|its|that|this|they|them|those)\b/.test(n);
    function add(w, weight) { if (!w || STOP[w] || (w.length < 2 && !/^\d$/.test(w))) return; var s = stem(w); if (seen[s]) { if (weight > seen[s].w) seen[s].w = weight; return; } seen[s] = { t: s, w: weight }; list.push(seen[s]); }
    raw.forEach(function (w) {
      w = w.replace(/^['-]+|['-]+$/g, '');
      if (Object.prototype.hasOwnProperty.call(SYN, w)) { add(w, 1); var own1 = seen[stem(w)]; if (own1) own1.alts = SYN[w].split(' ').map(stem); SYN[w].split(' ').forEach(function (x) { add(x, 0.75); }); }
      else if (!STOP[w] && (w.length > 1 || /^\d$/.test(w))) {
        var s = stem(w), f = fixWord(s);
        if (f !== s) corrected.push(f);
        if (!seen[f]) { seen[f] = { t: f, w: 1 }; list.push(seen[f]); }
      }
    });
    var own = list.filter(function (t) { return t.w === 1 && t.t !== 'example'; }).length;
    if (last && last.terms && ((starter && own <= 1) || (pronoun && own <= 2) || own === 0)) {
      last.terms.forEach(function (t) { if (!seen[t.t]) { seen[t.t] = { t: t.t, w: t.w }; list.push(seen[t.t]); } });
      own = list.filter(function (t) { return t.w === 1 && t.t !== 'example'; }).length;
    }
    return {
      n: n, terms: list, own: own, topic: topicOf(q),
      define: /^(what is|what are|what's|whats|define|meaning of|what is meant by|what do you mean by|explain|tell me about|describe)\b/.test(n),
      example: /\bexamples?\b/.test(n), why: /^why\b/.test(n), how: /^how\b/.test(n),
      compare: /\b(vs|versus|difference|differ|compare|compared|better than|or)\b/.test(n),
      stageNo: (n.match(/\bstage (\d)\b/) || [])[1] || null,
      count: /\b(how many|what are the|list( the)?|all( the)?|which|name the) stages\b|stages are there|how many (lessons|stages|courses)/.test(n),
      site: /\b(learn ai|learn here|where (do|should|can) i|what should i (learn|read|do)|best way to learn)\b/.test(n) || /\b(site|website|stage|stages|lesson|lessons|course|courses|chapter|chapters|path|paths|start|begin|beginner|arasu|chitti|nila|glossary|practice|playground|quiz|quizzes|order|first|next|syllabus|curriculum|topics)\b/.test(n),
    };
  }

  /* ---------- rank passages (BM25, with a few sensible bonuses) ---------- */
  function rank(Q) {
    var score = new Float32Array(kb.N), hit = new Uint8Array(kb.N), k1 = 1.4, b = 0.7, usable = 0, ownKnown = 0;
    Q.terms.forEach(function (t) {
      var pl = kb.post[t.t]; if (!pl) return;
      usable++; if (t.w === 1) ownKnown++;
      var df = pl.length / 2, idf = Math.log(1 + (kb.N - df + 0.5) / (df + 0.5));
      t.idf = idf;
      for (var i = 0; i < pl.length; i += 2) {
        var d = pl[i], tf = pl[i + 1];
        score[d] += t.w * idf * (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * kb.len[d] / kb.avg));
        if (t.w === 1) hit[d]++;
      }
    });
    if (!usable) return [];
    var topicStem = ' ' + toks(Q.topic).join(' ') + ' ', out = [];
    Q.ownKnown = ownKnown;
    for (var d = 0; d < kb.N; d++) {
      if (!score[d]) continue;
      var p = kb.P[d], s = score[d];
      s *= 0.35 + 0.65 * (ownKnown ? Math.min(1, hit[d] / Math.min(ownKnown, 4)) : 1);   // prefer passages that cover the whole question
      if (topicStem.length > 4 && p._h.indexOf(topicStem) >= 0) s *= 1.5;            // the topic is in the title or heading
      if (p.k === 'term') { var nm = ' ' + toks(p.t.replace(/\(.*?\)/g, '')).join(' ') + ' '; s *= (topicStem.trim() && (nm === topicStem || (Q.define && nm.length > 4 && topicStem.indexOf(nm) === 0))) ? 3 : 0.9; }
      else if (p.k === 'quiz') s *= 0.8;
      else if (p.k === 'course') s *= (Q.define || Q.how) ? 0.7 : 0.86;
      else if (p.k === 'site') s *= Q.site ? 1.7 : 1.2;
      if ((Q.define || Q.how) && p.k === 'lesson') {
        if (!p.h) s *= 1.3;                                                           // the opening of a lesson usually explains its topic
        else if (/example|worked|numpy|mistake|try it|project/i.test(p.h)) s *= 0.78;
      }
      if (Q.count && !Q.stageNo && p.h === 'Stages') s *= 6;
      if (Q.stageNo && p.k === 'site' && /^Stage \d/.test(p.t)) s *= p.t.indexOf('Stage ' + Q.stageNo + ':') === 0 ? 5 : 0.2;
      if (Q.example && /\b(for example|example|such as|imagine|suppose)\b/i.test(p.x)) s *= 1.3;
      if (Q.why && /\b(because|so that|the reason|which is why|that is why)\b/i.test(p.x)) s *= 1.2;
      if (/^key (takeaways|terms)/i.test(p.h)) s *= (Q.define || Q.compare) ? 1.0 : 0.85;
      out.push({ d: d, s: s, n: hit[d] });
    }
    out.sort(function (a, c) { return c.s - a.s; });
    return out.slice(0, 12);
  }

  /* ---------- pick the sentences that answer the question ---------- */
  function sentences(x) {
    var bits = x.split(/([.!?]+["')\]]*\s+)(?=[A-Z0-9"'(\[])/), out = [], merged = [];
    for (var k = 0; k < bits.length; k += 2) out.push(bits[k] + (bits[k + 1] || ''));
    out.forEach(function (s) {
      s = s.trim(); if (!s) return;
      var prev = merged[merged.length - 1];
      if (prev && (/\b(e\.g|i\.e|vs|etc|Fig|No)\.$/.test(prev) || prev.length < 25)) merged[merged.length - 1] = prev + ' ' + s; else merged.push(s);
    });
    return merged;
  }
  function excerpt(p, Q, maxChars) {
    var x = p.x;
    if (x.length <= maxChars) return x;
    if ((x.match(/ · /g) || []).length >= 4) { var cut = x.slice(0, maxChars + 120); return cut.slice(0, Math.max(cut.lastIndexOf(' · '), cut.lastIndexOf('. ') + 1, 200)) + ' …'; }   // a table: keep whole rows
    var ss = sentences(x), want = Object.create(null), scored;
    Q.terms.forEach(function (t) { want[t.t] = t.idf || 1; });
    scored = ss.map(function (s, i) {
      var seen = Object.create(null), v = 0;
      toks(s).forEach(function (w) { if (want[w] && !seen[w]) { seen[w] = 1; v += want[w]; } });
      if (i === 0) v += 0.6;                                                        // opening sentences usually set the scene
      if (Q.define && /\b(is|are|means|called)\b/.test(s)) v += 0.5;
      return { i: i, s: s, v: v / Math.sqrt(8 + s.length / 12) };
    });
    var best = scored.slice().sort(function (a, c) { return c.v - a.v; })[0];
    // take a run of neighbouring sentences around the best one, so the answer reads naturally
    var lo = best.i, hi = best.i, total = best.s.length;
    while (total < maxChars) {
      var nextUp = hi + 1 < ss.length ? scored[hi + 1] : null, nextDown = lo > 0 ? scored[lo - 1] : null;
      var pickUp = nextUp && (!nextDown || nextUp.v >= nextDown.v * 0.8);
      var cand = pickUp ? nextUp : nextDown;
      if (!cand || total + cand.s.length > maxChars + 80) break;
      if (pickUp) hi++; else lo--;
      total += cand.s.length;
    }
    return (lo > 0 ? '… ' : '') + ss.slice(lo, hi + 1).join(' ') + (hi < ss.length - 1 ? ' …' : '');
  }

  var KIND = { lesson: 'Lesson', course: 'Interactive course', quiz: 'From a lesson quiz', term: 'Glossary', site: 'About this site' };
  function sourceLine(p) { return { hit: p.t + (p.h && p.k !== 'term' && p.k !== 'quiz' ? ' › ' + p.h : ''), href: p.u, sub: KIND[p.k] || '' }; }
  function base(u) { return u.split('#')[0]; }

  var last = null;
  function compose(Q, hits) {
    var top = kb.P[hits[0].d], parts = [], used = {};
    // a glossary definition, when the question asks for one and the term exists
    var term = null;
    var topicStem = ' ' + toks(Q.topic).join(' ') + ' ';
    if (Q.define || Q.own <= 3) hits.slice(0, 8).some(function (h) {
      var p = kb.P[h.d]; if (p.k !== 'term') return false;
      var name = ' ' + toks(p.t.replace(/\(.*?\)/g, '')).join(' ') + ' ';
      if (name === topicStem || (Q.define && name.length > 4 && topicStem.indexOf(name) === 0)) { term = p; return true; }
      return false;
    });
    var main = top;
    // "A vs B": give both glossary meanings, then the passage that talks about both
    var pair = [];
    if (Q.compare) {
      var qs = ' ' + toks(Q.n).join(' ') + ' ';
      kb.P.forEach(function (p) { if (p.k !== 'term' || pair.length >= 2) return; var nm = ' ' + toks(p.t.replace(/\(.*?\)/g, '')).join(' ') + ' '; if (nm.length > 3 && qs.indexOf(nm) >= 0) pair.push(p); });
    }
    if (pair.length === 2) {
      parts.push({ b: pair[0].t }, ': ' + pair[0].x + '\n\n', { b: pair[1].t }, ': ' + pair[1].x);
      main = null;
      hits.some(function (h) { var p = kb.P[h.d]; if (p.k === 'lesson' || p.k === 'course') { main = p; return true; } return false; });
      if (main) parts.push('\n\n' + excerpt(main, Q, 300));
      term = null;
    } else if (term) {
      parts.push({ b: term.t }, ': ' + term.x);
      main = null;
      var name = ' ' + toks(term.t.replace(/\(.*?\)/g, '')).join(' ') + ' ';
      hits.some(function (h) { var p = kb.P[h.d]; if ((p.k === 'lesson' || p.k === 'course') && base(p.u) === base(term.u)) { main = p; return true; } return false; });
      if (!main || main.k === 'course') {
        var w1 = name.trim(), rareWord = w1.indexOf(' ') < 0 && kb.post[w1] && Math.log(1 + (kb.N - kb.post[w1].length / 2 + 0.5) / (kb.post[w1].length / 2 + 0.5)) > 3.2;
        hits.slice(0, 8).some(function (h) { var p = kb.P[h.d]; if (p.k === 'lesson' && p._h.indexOf(name) >= 0 && (rareWord || w1.indexOf(' ') > 0)) { main = p; return true; } return false; });
      }
      if (!main && name.trim().indexOf(' ') > 0) hits.some(function (h) { var p = kb.P[h.d]; if ((p.k === 'lesson' || p.k === 'course') && p._h.indexOf(name) >= 0) { main = p; return true; } return false; });
      if (main) { parts.push('\n\n' + excerpt(main, Q, 320)); }
    } else {
      if (top.k === 'term') hits.some(function (h) { var p = kb.P[h.d]; if (p.k !== 'term') { top = main = p; return true; } return false; });
      parts.push(top.k === 'term' ? top.x : excerpt(top, Q, 440));
    }
    if (main) { parts.push(sourceLine(main)); used[base(main.u)] = 1; }
    else if (term) { parts.push(sourceLine(term)); used[base(term.u)] = 1; }
    var extra = 0;
    var ref = 0; hits.forEach(function (h) { if (kb.P[h.d].k !== 'term' && h.s > ref) ref = h.s; });
    hits.forEach(function (h) {
      var p = kb.P[h.d];
      if (extra >= 2 || used[base(p.u)] || p.k === 'term' || p.k === 'quiz' || h.s < ref * 0.5) return;
      used[base(p.u)] = 1; extra++;
      parts.push({ hit: p.t + (p.h ? ' › ' + p.h : ''), href: p.u, sub: 'Also covers this' });
    });
    last = { terms: Q.terms.slice(0, 6), d: main ? kb.P.indexOf(main) : hits[0].d, hits: hits, shown: 1 };
    return { found: true, parts: parts, more: true };
  }

  function notFound(Q, hits) {
    var parts = ['I could not find that on this site. I answer only from Arasu\'s lessons, courses and glossary, so I will not guess.'];
    if (hits.length) {
      parts.push('\nThe closest things I have:');
      var used = {}, n = 0;
      hits.forEach(function (h) { var p = kb.P[h.d]; if (n >= 3 || used[base(p.u)]) return; used[base(p.u)] = 1; n++; parts.push(sourceLine(p)); });
    } else {
      parts.push(' Try a shorter phrase, such as "gradient descent" or "what is RAG", or look in the ', { a: 'glossary', href: '/glossary/' }, '.');
    }
    return { found: false, parts: parts, more: false };
  }

  function ask(q) {
    return load().then(function () {
      var Q = parse(q, last), hits = rank(Q);
      if (!hits.length) return notFound(Q, []);
      // confidence: a passage must contain enough of the question's own words, weighted by how
      // distinctive each word is. A word the site never uses counts heavily against a match.
      function coverage(h) {
        var p = kb.P[h.d], text = ' ' + toks(p.x + ' ' + p.t + ' ' + p.h).join(' ') + ' ', mass = 0, got = 0;
        function has(t) { return text.indexOf(' ' + t + ' ') >= 0; }
        Q.terms.forEach(function (t) {
          if (t.w !== 1) return;
          var known = kb.post[t.t] || (t.alts && t.alts.some(function (a) { return kb.post[a]; }));
          var w = known ? (t.idf || 3) : 7;
          mass += w;
          if (has(t.t) || (t.alts && t.alts.some(has))) got += w;
        });
        if (!mass) Q.terms.forEach(function (t) { if (kb.post[t.t]) { mass += t.idf; if (has(t.t)) got += t.idf; } });
        return mass ? got / mass : 0;
      }
      var good = -1, any = false, bestCov = 0;
      for (var i = 0; i < Math.min(hits.length, 8); i++) {
        var c = coverage(hits[i]);
        if (c > 0) any = true;
        if (c > bestCov) bestCov = c;
        if (c >= 0.6 && hits[i].s >= 1.5 && kb.P[hits[i].d].k !== 'term') { good = i; break; }
      }
      if (good < 0) {
        // a glossary entry on its own is a fine answer to "what is X"
        if (kb.P[hits[0].d].k === 'term' && coverage(hits[0]) >= 0.6) return compose(Q, hits);
        return notFound(Q, any && bestCov > 0.5 && hits[0].s >= 2.2 ? hits : []);
      }
      if (good > 0) { var g = hits.splice(good, 1)[0]; var at = kb.P[hits[0].d].k === 'term' ? 1 : 0; hits.splice(at, 0, g); }
      return compose(Q, hits);
    });
  }

  function more() {
    return load().then(function () {
      if (!last) return { found: false, parts: ['Ask me a question first, then say "more" and I will keep going.'], more: false };
      var cur = kb.P[last.d], next = kb.P[last.d + 1];
      if (next && base(next.u) === base(cur.u) && next.k === cur.k) {
        last.d = last.d + 1;
        return { found: true, parts: [next.x.length > 520 ? excerpt(next, { terms: last.terms }, 520) : next.x, sourceLine(next)], more: true };
      }
      var h = last.hits[last.shown];
      if (h) { last.shown++; last.d = h.d; var p = kb.P[h.d]; return { found: true, parts: [excerpt(p, { terms: last.terms }, 440), sourceLine(p)], more: true }; }
      return { found: false, parts: ['That is everything I have on that. Ask me something else!'], more: false };
    });
  }

  window.aiwaBrain = { ask: ask, more: more, load: load };
})();
