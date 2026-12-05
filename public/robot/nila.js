/* Nila, the second agent on aiwitharasu.com: Arasu's practice coach.
   Chitti (arivu.js) finds lessons and explains terms; Nila looks after practice:
   quick quizzes, the playgrounds and the weekly challenge.
   She glides along the bottom-left of the page, stays put when asked, and says
   hello to Chitti when they meet. Runs entirely in the browser; nothing is sent anywhere. */
(function () {
  'use strict';
  if (window.__nila) return;
  window.__nila = true;

  var NAME = 'Nila';
  var ROLE = 'Arasu\'s practice coach';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow = function () { return document.documentElement.clientWidth < 561; };

  function get(k) { try { return localStorage.getItem('nila-' + k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem('nila-' + k, v); } catch (e) { /* blocked */ } }
  function sget(k) { try { return sessionStorage.getItem('nila-' + k); } catch (e) { return null; } }
  function sset(k, v) { try { sessionStorage.setItem('nila-' + k, v); } catch (e) { /* blocked */ } }
  function readJSON(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------- her look: a round hovering robot with a visor ---------- */
  var SVG =
    '<svg viewBox="0 0 120 160" aria-hidden="true" focusable="false">' +
    '<defs><linearGradient id="nlShell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9C86FF"/><stop offset="1" stop-color="#6A4FE0"/></linearGradient>' +
    '<radialGradient id="nlEye" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#E9FFF8"/><stop offset=".6" stop-color="#5EF0C8"/><stop offset="1" stop-color="#22B894"/></radialGradient></defs>' +
    '<ellipse class="nl-shadow" cx="60" cy="152" rx="26" ry="5" fill="rgba(16,27,44,.22)"/>' +
    '<g class="av-body-group">' +
    '<path d="M36 34 L30 12 L48 26 Z" fill="#6A4FE0" stroke="#2A2150" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<path d="M84 34 L90 12 L72 26 Z" fill="#6A4FE0" stroke="#2A2150" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<circle class="nl-gem" cx="60" cy="22" r="5" fill="#5EF0C8" stroke="#2A2150" stroke-width="2"/>' +
    '<g class="av-arm-l"><rect x="8" y="66" width="16" height="30" rx="8" fill="url(#nlShell)" stroke="#2A2150" stroke-width="2.5"/></g>' +
    '<g class="av-arm-r"><rect x="96" y="66" width="16" height="30" rx="8" fill="url(#nlShell)" stroke="#2A2150" stroke-width="2.5"/></g>' +
    '<circle cx="60" cy="72" r="44" fill="url(#nlShell)" stroke="#2A2150" stroke-width="2.5"/>' +
    '<rect x="27" y="48" width="66" height="32" rx="16" fill="#1A1440"/>' +
    '<path class="av-eye" d="M38 66 Q46 54 54 66" fill="none" stroke="url(#nlEye)" stroke-width="5" stroke-linecap="round"/>' +
    '<path class="av-eye" d="M66 66 Q74 54 82 66" fill="none" stroke="url(#nlEye)" stroke-width="5" stroke-linecap="round"/>' +
    '<rect class="av-mouth" x="53" y="72" width="14" height="4" rx="2" fill="#5EF0C8"/>' +
    '<circle cx="34" cy="88" r="3.5" fill="#FFB3D9" opacity=".8"/><circle cx="86" cy="88" r="3.5" fill="#FFB3D9" opacity=".8"/>' +
    '<circle cx="60" cy="100" r="9" fill="#1A1440"/>' +
    '<path d="M60 94 L62 99 L67 100 L62 101.5 L60 106 L58 101.5 L53 100 L58 99 Z" fill="#5EF0C8"/>' +
    '<rect x="40" y="114" width="14" height="10" rx="4" fill="#2A2150"/><rect x="66" y="114" width="14" height="10" rx="4" fill="#2A2150"/>' +
    '<ellipse class="nl-flame" cx="47" cy="131" rx="5" ry="8" fill="#FFB86B"/><ellipse class="nl-flame nl-flame-2" cx="73" cy="131" rx="5" ry="8" fill="#FFB86B"/>' +
    '</g></svg>';
  var FACE =
    '<svg viewBox="12 18 96 100" class="av-face" aria-hidden="true" focusable="false">' +
    '<circle cx="60" cy="72" r="44" fill="#8B72F5" stroke="#2A2150" stroke-width="4"/>' +
    '<rect x="27" y="48" width="66" height="32" rx="16" fill="#1A1440"/>' +
    '<path d="M38 66 Q46 54 54 66" fill="none" stroke="#5EF0C8" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M66 66 Q74 54 82 66" fill="none" stroke="#5EF0C8" stroke-width="6" stroke-linecap="round"/></svg>';

  /* ---------- content ---------- */
  var QUIZ = [
    { q: 'You train a model and it scores 99% on training data but 70% on test data. What is most likely happening?', o: ['Underfitting', 'Overfitting', 'Data drift', 'A perfect model'], a: 1, e: 'A big gap between training and test scores is the classic sign of overfitting: the model memorised the training examples.' },
    { q: 'Which Python data type would you use to count how many times each word appears?', o: ['list', 'tuple', 'dict', 'set'], a: 2, e: 'A dict maps each word (key) to its count (value).' },
    { q: 'In gradient descent, what happens if the learning rate is far too large?', o: ['Training is very slow', 'It can overshoot and never settle', 'It always finds the best answer', 'Nothing changes'], a: 1, e: 'Big steps jump past the bottom of the valley, so the loss can bounce around or even grow.' },
    { q: 'What does len("hello") return in Python?', o: ['4', '5', '6', 'hello'], a: 1, e: 'len counts characters: h-e-l-l-o is 5.' },
    { q: 'A spam filter flags 10 emails; 8 really are spam. What is its precision?', o: ['8%', '20%', '80%', '100%'], a: 2, e: 'Precision = correct alarms / all alarms = 8 / 10 = 80%.' },
    { q: 'What is a token, for a language model?', o: ['A password', 'A piece of text such as a word or part of a word', 'A whole document', 'A GPU'], a: 1, e: 'Models read and write text as tokens: common words, word pieces and punctuation.' },
    { q: 'Which of these is unsupervised learning?', o: ['Predicting house prices', 'Grouping customers by behaviour without labels', 'Classifying spam', 'Predicting tomorrow\'s temperature'], a: 1, e: 'Clustering finds groups without any right answers to learn from.' },
    { q: 'What does [x * 2 for x in range(3)] give?', o: ['[0, 2, 4]', '[2, 4, 6]', '[0, 1, 2]', '[1, 2, 3]'], a: 0, e: 'range(3) is 0, 1, 2; doubled gives 0, 2, 4.' },
    { q: 'What is RAG?', o: ['A training trick for images', 'Finding relevant documents and adding them to the prompt', 'A type of GPU', 'A Python library for charts'], a: 1, e: 'Retrieval-augmented generation lets a model answer from your own documents.' },
    { q: 'Why do we keep a separate test set?', o: ['To train faster', 'To check honestly how the model does on unseen data', 'To make the model bigger', 'To store backups'], a: 1, e: 'The test set is data the model never learned from, so it gives an honest estimate.' },
    { q: 'What does ReLU do to a negative number?', o: ['Doubles it', 'Makes it 0', 'Makes it positive', 'Leaves it unchanged'], a: 1, e: 'ReLU keeps positive values and turns negative values into 0.' },
    { q: 'Which line opens a file safely so it is closed automatically?', o: ['open("a.txt")', 'with open("a.txt") as f:', 'file.close("a.txt")', 'read("a.txt")'], a: 1, e: 'The with statement closes the file for you, even if an error happens.' },
    { q: 'An AI agent is best described as…', o: ['A model that only answers one question', 'A model that uses tools in a loop to reach a goal', 'A database', 'A human assistant'], a: 1, e: 'Agents plan, call tools, look at the results and repeat until the goal is done.' },
    { q: 'Temperature 0 in an LLM usually means…', o: ['Most random output', 'The most likely token is picked, so output is more predictable', 'The model is switched off', 'Shorter answers'], a: 1, e: 'Low temperature makes the choice of next token close to greedy.' },
    { q: 'What is k in k-means clustering?', o: ['The number of features', 'The number of groups to find', 'The learning rate', 'The number of rows'], a: 1, e: 'You choose k, the number of clusters the algorithm should form.' },
  ];
  var CHEERS = [
    'Small and steady beats big and rare. Ten minutes today counts!',
    'Every expert was once confused by exactly what you\'re learning now.',
    'You don\'t need to understand everything. Understand the next thing.',
    'Mistakes in a quiz are useful lessons. Take one!',
    'Your brain is literally rewiring itself while you practise. Nice.',
  ];
  var MEET = [
    ['Hi Chitti! 👋', 'Hey Nila! 😊'],
    ['Chitti, any new lessons?', 'Plenty! Want to quiz them?'],
    ['Race you to the corner!', 'You\'re on! 🏁'],
    ['How many quizzes today?', 'Not enough yet! 😄'],
    ['Nice walk, Chitti?', 'Lovely! Great readers today.'],
    ['Did you read the news post?', 'Yes, agents everywhere! 🤖'],
  ];

  /* ---------- DOM ---------- */
  var root = el('div', 'arivu nila');
  var bubble = el('div', 'arivu-bubble');
  var bubbleText = el('p');
  var bubbleX = el('button', 'av-x', '×'); bubbleX.type = 'button'; bubbleX.setAttribute('aria-label', 'Dismiss');
  var bubbleChips = el('div', 'av-chips');
  bubble.appendChild(bubbleX); bubble.appendChild(bubbleText); bubble.appendChild(bubbleChips);
  bubble.setAttribute('role', 'status');

  var panel = el('div', 'arivu-panel');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Chat with ' + NAME);
  var head = el('div', 'av-head');
  head.innerHTML = FACE;
  var who = el('div');
  who.appendChild(el('div', 'av-name', NAME));
  who.appendChild(el('div', 'av-role', ROLE + ' · quizzes and practice'));
  head.appendChild(who);
  var closeBtn = el('button', 'av-x', '×'); closeBtn.type = 'button'; closeBtn.setAttribute('aria-label', 'Close chat');
  head.appendChild(closeBtn);
  var log = el('div', 'av-log'); log.setAttribute('aria-live', 'polite');
  var chips = el('div', 'av-chips');
  var form = el('form', 'av-form');
  var input = el('input'); input.type = 'text'; input.placeholder = 'Ask anything from the site, or "quiz me"…'; input.maxLength = 300; input.autocomplete = 'off';
  input.setAttribute('aria-label', 'Message ' + NAME);
  var send = el('button', null, 'Send'); send.type = 'submit';
  form.appendChild(input); form.appendChild(send);
  var foot = el('div', 'av-foot');
  foot.appendChild(el('span', null, 'Runs in your browser.'));
  var modeBtn = el('button'); modeBtn.type = 'button'; foot.appendChild(modeBtn);
  var hideBtn = el('button', null, 'Tuck me away'); hideBtn.type = 'button'; foot.appendChild(hideBtn);
  panel.appendChild(head); panel.appendChild(log); panel.appendChild(chips); panel.appendChild(form); panel.appendChild(foot);

  var bot = el('button', 'arivu-bot nila-bot'); bot.type = 'button';
  bot.setAttribute('aria-label', 'Chat with ' + NAME + ', ' + ROLE);
  bot.innerHTML = SVG;
  var walker = el('div', 'av-walker');
  var quip = el('div', 'av-quip'); quip.setAttribute('aria-hidden', 'true');
  walker.appendChild(quip); walker.appendChild(bot);
  root.appendChild(panel); root.appendChild(bubble); root.appendChild(walker);

  /* ---------- states ---------- */
  var timers = {};
  function flash(cls, ms) { root.classList.add(cls); clearTimeout(timers[cls]); timers[cls] = setTimeout(function () { root.classList.remove(cls); }, ms); }
  var tucked = get('tucked') === '1';
  function setTucked(v) { tucked = v; set('tucked', v ? '1' : '0'); root.classList.toggle('is-quiet', v && !root.classList.contains('is-open')); }

  /* ---------- gliding around (x grows to the right from her left corner) ---------- */
  var mode = get('mode') || 'walk';
  var homeX = mode === 'stay' ? (parseFloat(get('x') || '0') || 0) : 0;
  var walkX = 0, walkTimer = null, walkEnd = null, dragging = false;
  function maxRight() { var off = parseFloat(getComputedStyle(root).left) || 0; return Math.max(0, document.documentElement.clientWidth - 260 - off); }   // keeps clear of Chitti's corner
  function clampX(x) { return Math.max(0, Math.min(maxRight(), x)); }
  function busy() { return root.classList.contains('is-open') || bubble.classList.contains('is-on'); }
  function moveTo(x, speed, done) {
    x = clampX(x);
    var dist = Math.abs(x - walkX);
    var ms = dist < 2 ? 0 : (reduced ? 0 : Math.max(450, dist / (speed || 60) * 1000));
    clearTimeout(walkEnd);
    walker.style.transitionDuration = ms + 'ms';
    if (dist >= 2) root.classList.toggle('is-facing-right', x > walkX);
    walkX = x;
    walker.style.transform = 'translateX(' + x + 'px)';
    if (ms) root.classList.add('is-strolling');
    walkEnd = setTimeout(function () { root.classList.remove('is-strolling'); if (done) done(); }, ms);
  }
  function glide() {
    clearTimeout(walkTimer);
    walkTimer = setTimeout(glide, 11000 + Math.random() * 15000);
    if (mode !== 'walk' || reduced || tucked || narrow() || dragging || busy() || document.visibilityState !== 'visible') return;
    root.classList.add('is-out');
    var target = Math.random() < .25 ? 0 : Math.random() * maxRight() * 0.85;
    moveTo(target, 65, function () { if (Math.random() < .3) flash('is-waving', 1500); });
  }
  function comeHome() { if (walkX !== 0) moveTo(0, 700); }
  function backToSpot() { if (!busy() && mode === 'stay' && homeX > 0) moveTo(homeX, 700); }
  function setModeLabel() { modeBtn.textContent = mode === 'stay' ? '🛸 Glide around' : '📍 Stay in one place'; }
  function setMode(m, x) {
    mode = m; set('mode', m);
    homeX = m === 'stay' ? clampX(typeof x === 'number' ? x : walkX) : 0;
    set('x', String(homeX));
    setModeLabel();
    if (m === 'walk') { clearTimeout(walkTimer); walkTimer = setTimeout(glide, 2500); }
  }

  var dragStart = null, justDragged = false;
  bot.addEventListener('pointerdown', function (e) { if (e.button === 0 && !root.classList.contains('is-open')) dragStart = { x: e.clientX, w: walkX, id: e.pointerId }; });
  window.addEventListener('pointermove', function (e) {
    if (!dragStart || e.pointerId !== dragStart.id) return;
    var dx = e.clientX - dragStart.x;
    if (!dragging && Math.abs(dx) < 8) return;
    if (!dragging) { dragging = true; root.classList.add('is-dragging', 'is-out'); hideBubble(); setTucked(false); walker.style.transitionDuration = '0ms'; }
    walkX = clampX(dragStart.w + dx);
    walker.style.transform = 'translateX(' + walkX + 'px)';
  });
  window.addEventListener('pointerup', function () {
    if (!dragStart) return;
    dragStart = null;
    if (!dragging) return;
    dragging = false; justDragged = true;
    root.classList.remove('is-dragging');
    setTimeout(function () { justDragged = false; }, 60);
    setMode('stay', walkX);
    showQuip(pick(['I\'ll wait here!', 'Good spot ✨', 'Staying put.']));
  });

  var quipTimer;
  function showQuip(text, ms, side) {
    if (busy()) return;
    quip.classList.remove('q-left', 'q-right');
    if (side) quip.classList.add('q-' + side);
    quip.textContent = text;
    quip.classList.add('is-on');
    flash('is-talking', 900);
    clearTimeout(quipTimer);
    quipTimer = setTimeout(function () { quip.classList.remove('is-on'); }, ms || 2600);
  }

  /* ---------- bubble and chat ---------- */
  var bubbleTimer;
  function say(text, options) {
    comeHome();
    root.classList.add('is-out'); root.classList.remove('is-quiet');
    bubbleText.textContent = text;
    bubbleChips.textContent = '';
    (options || []).forEach(function (o) {
      var b = el('button', 'av-chip', o.label); b.type = 'button';
      b.addEventListener('click', function () { hideBubble(true); openChat(o.run); });
      bubbleChips.appendChild(b);
    });
    bubble.classList.add('is-on');
    flash('is-talking', 1400);
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { hideBubble(); }, 20000);
  }
  function hideBubble(keep) {
    clearTimeout(bubbleTimer);
    bubble.classList.remove('is-on');
    if (!keep) setTimeout(rest, 300);
  }
  function rest() {
    if (busy()) return;
    if (mode === 'stay' && homeX > 0) return backToSpot();
    if (walkX === 0) root.classList.remove('is-out');
    root.classList.toggle('is-quiet', tucked);
  }
  var started = false;
  function openChat(run) {
    hideBubble(true);
    comeHome();
    root.classList.add('is-open', 'is-out');
    root.classList.remove('is-quiet');
    bot.setAttribute('aria-expanded', 'true');
    if (window.aiwaChitti && window.aiwaChitti.close) window.aiwaChitti.close();
    if (!started) { started = true; if (!run) greet(); }
    if (run) run();
    setTimeout(function () { if (!narrow()) input.focus(); }, 250);
  }
  function closeChat() {
    root.classList.remove('is-open');
    bot.setAttribute('aria-expanded', 'false');
    setTimeout(rest, 400);
  }
  function scrollLog() { log.scrollTop = log.scrollHeight; }
  function addMe(t) { log.appendChild(el('div', 'av-msg me', t)); scrollLog(); }
  function render(box, parts) {
    (Array.isArray(parts) ? parts : [parts]).forEach(function (p) {
      if (typeof p === 'string') box.appendChild(document.createTextNode(p));
      else if (p.b) box.appendChild(el('strong', null, p.b));
      else if (p.a) { var a = el('a', null, p.a); a.href = p.href; box.appendChild(a); }
      else if (p.hit) { var h = el('a', 'av-hit'); h.href = p.href; h.appendChild(document.createTextNode(p.hit)); if (p.sub) h.appendChild(el('small', null, p.sub)); box.appendChild(h); }
    });
  }
  var queue = Promise.resolve();
  function reply(parts, list) {
    queue = queue.then(function () {
      return new Promise(function (res) {
        var t = el('div', 'av-msg bot typing'); t.innerHTML = '<i></i><i></i><i></i>';
        log.appendChild(t); scrollLog(); chips.textContent = '';
        root.classList.add('is-talking');
        setTimeout(function () {
          t.remove();
          var m = el('div', 'av-msg bot'); render(m, parts); log.appendChild(m);
          setChips(list || mainChips());
          scrollLog();
          setTimeout(function () { root.classList.remove('is-talking'); }, 500);
          res();
        }, reduced ? 50 : 500);
      });
    });
  }
  function setChips(list) {
    chips.textContent = '';
    list.forEach(function (c) {
      var b = el('button', 'av-chip', c.label); b.type = 'button';
      b.addEventListener('click', function () { addMe(c.label); c.run(); });
      chips.appendChild(b);
    });
  }
  function mainChips() {
    return [
      { label: 'Quiz me', run: quiz },
      { label: 'Something to play with', run: play },
      { label: 'Weekly challenge', run: challenge },
      { label: 'Cheer me on', run: cheer },
    ];
  }

  /* ---------- what she can do ---------- */
  function greet() {
    var n = null; try { n = localStorage.getItem('arivu-name'); } catch (e) { /* */ }
    reply(['Hi' + (n ? ' ' + n : '') + '! I\'m ', { b: NAME }, ', ' + ROLE + '. Chitti helps you find and understand lessons; I help you practise them. What shall we do?']);
  }
  var asked = [];
  function quiz() {
    var pool = QUIZ.filter(function (q) { return asked.indexOf(q) < 0; });
    if (!pool.length) { asked = []; pool = QUIZ.slice(); }
    var q = pick(pool); asked.push(q);
    var L = ['A', 'B', 'C', 'D'];
    var order = q.o.map(function (_, i) { return i; }).sort(function () { return Math.random() - .5; });
    reply(q.q + '\n' + order.map(function (oi, k) { return L[k] + '. ' + q.o[oi]; }).join('\n'),
      order.map(function (oi, k) { return { label: L[k], run: function () { check(q, oi); } }; }));
  }
  var score = { right: 0, total: 0 };
  function check(q, chosen) {
    score.total++;
    var ok = chosen === q.a;
    if (ok) score.right++;
    reply([(ok ? pick(['Correct! 🎉 ', 'Yes! ', 'Spot on! ']) : 'Not quite. The answer is "' + q.o[q.a] + '". ') + q.e + '\n\nScore this chat: ' + score.right + ' / ' + score.total],
      [{ label: 'Another one', run: quiz }, { label: 'Something to play with', run: play }, { label: 'Done for now', run: function () { reply(pick(CHEERS)); } }]);
  }
  function play() {
    reply(['Pick one and have fun:',
      { hit: 'Fit a line by dragging points', href: '/practice/line-fit/', sub: 'Watch gradient descent find the best line' },
      { hit: 'Draw a digit for a neural network', href: '/practice/draw-a-digit/', sub: 'It guesses what you drew, live' },
      { hit: 'See how text becomes tokens', href: '/practice/tokenizer/', sub: 'Type anything and count the tokens' },
      { hit: 'This week\'s Python challenge', href: '/practice/challenge/', sub: 'Write code, run the tests in your browser' }]);
  }
  function streak() {
    reply(['This site does not track scores or streaks: read any lesson you need, in any order. Want to test yourself instead?'],
      [{ label: 'Quiz me', run: quiz }, { label: 'Something to play with', run: play }]);
  }
  function challenge() {
    reply(['Try the weekly Python challenge: write a small function and run the tests right in your browser.',
      { hit: 'This week\'s challenge', href: '/practice/challenge/', sub: 'Runs in your browser, nothing to install' }]);
  }
  function cheer() { reply(pick(CHEERS), [{ label: 'Quiz me', run: quiz }, { label: 'Another one', run: cheer }]); }
  function news() { reply(['Catch up on the latest AI news, explained simply:', { hit: 'AI this week', href: '/news/', sub: 'With the lesson behind each story' }]); }
  /* Nila shares Chitti's brain (brain.js): it answers from every passage on the site. */
  var brainPromise;
  function withBrain() {
    if (window.aiwaBrain) return Promise.resolve(window.aiwaBrain);
    if (!brainPromise) {
      brainPromise = new Promise(function (ok, fail) {
        var sc = document.createElement('script'); sc.src = '/robot/brain.js';
        sc.onload = function () { if (window.aiwaBrain) ok(window.aiwaBrain); else fail(new Error('no brain')); };
        sc.onerror = function () { fail(new Error('brain failed to load')); };
        document.head.appendChild(sc);
      });
      brainPromise.catch(function () { brainPromise = null; });
    }
    return brainPromise;
  }
  function brainChips(r) {
    var list = [];
    if (r.more) list.push({ label: 'Tell me more', run: tellMore });
    list.push({ label: 'Quiz me', run: quiz }, { label: 'Something to play with', run: play });
    return list;
  }
  function tellMore() {
    withBrain().then(function (b) { return b.more(); }).then(function (r) { reply(r.parts, brainChips(r)); }, cannotLoad);
  }
  function cannotLoad() { reply('I could not load my notes just now. Check your connection and ask me again.'); }
  function handOff(text) {
    withBrain().then(function (b) { return b.ask(text); }).then(function (r) { reply(r.parts, brainChips(r)); }, cannotLoad);
  }
  function handle(text) {
    var t = text.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
    var words = t.split(' ').length;
    var both = /\b(both|all|everyone|everybody|you two|chitti and|and chitti)\b/.test(t);
    if (/\b(stay|stop moving|stop walking|don't move|dont move|stand still|be still|park)\b/.test(t) && words <= 8) {
      setMode('stay', homeX > 0 ? homeX : 0);
      if (both && window.aiwaChitti) window.aiwaChitti.setMode('stay');
      return reply((both ? 'We\'ll both stay put. ' : 'Okay, I\'ll stay in one place. ') + 'Drag me sideways to park me anywhere. Say "glide" to let me move again.');
    }
    if (/\b(walk|glide|move around|roam|wander|fly|float)\b/.test(t) && !/random walk/.test(t) && words <= 8) {
      setMode('walk');
      if (both && window.aiwaChitti) window.aiwaChitti.setMode('walk');
      return reply(both ? 'Off we go, both of us! 🛸🚶' : 'Wheee! I\'ll glide along the bottom now and then. 🛸');
    }
    if (/^(hi+|hello+|hey+|hai|vanakkam|namaste)\b/.test(t) && words <= 4) return reply(pick(['Hi there!', 'Hello!', 'Hey!']) + ' Ready to practise?');
    if (/\b(chitti)\b/.test(t) && words <= 6) return reply('Chitti is my teammate. He finds lessons, explains highlighted text and suggests what to learn next. I do quizzes, playgrounds and the weekly challenge. Together we\'re your study crew! 🤝', [{ label: 'Open Chitti', run: function () { closeChat(); if (window.aiwaChitti) window.aiwaChitti.ask('hi'); } }, { label: 'Quiz me', run: quiz }]);
    if (/^(more|tell me more|go on|continue|what else|keep going|more please)$/.test(t)) return tellMore();
    if (/\b(quiz|test me|question me|practice|practise)\b/.test(t) && words <= 5) return quiz();
    if (/\b(play|playground|game|something fun)\b/.test(t) && words <= 5) return play();
    if (/\b(weekly challenge|challenge|python task)\b/.test(t) && words <= 6) return reply(['Here\'s this week\'s coding challenge:', { hit: 'Weekly Python challenge', href: '/practice/challenge/', sub: 'Runs in your browser, with tests' }]);
    if (/\b(streak|badge|badges|my progress|my score|certificate)\b/.test(t) && words <= 6) return streak();
    if (/^(the )?challenge$/.test(t)) return challenge();
    if (/\b(news|ai this week|latest news)\b/.test(t) && words <= 6) return news();
    if (/\b(motivat|cheer me|tired|bored|sad|i am stuck|i'm stuck|give up)\b/.test(t) && words <= 8) return cheer();
    if (/\b(who are you|your name|what can you do)\b/.test(t) || t === 'help') return reply('I\'m ' + NAME + ', ' + ROLE + '. Ask me anything that is covered on this site and I will answer from the lessons, courses, quizzes and glossary, with a link to the exact section. I can also quiz you, point you to playgrounds and the weekly challenge, and cheer you on. I only answer from what is written here, so if the site does not cover something I will say so.');
    if (/^(thanks|thank you|thx|ok|okay|cool|nice|great|super)\b/.test(t)) return reply(pick(['Anytime! ✨', 'You\'re welcome!', 'Keep going!']));
    if (/^(bye|goodbye|see you|later|good night)\b/.test(t)) { reply('Bye! Come back for a quick quiz tomorrow. 👋'); return setTimeout(closeChat, 1800); }
    handOff(text);
  }

  /* ---------- meeting Chitti ---------- */
  var lastMeet = 0;
  function watchForChitti() {
    if (reduced || !window.aiwaChitti || !window.aiwaChitti.pos || document.visibilityState !== 'visible' || busy() || tucked) return;
    if (Date.now() - lastMeet < 45000) return;
    var c = window.aiwaChitti.pos();
    if (c.open) return;
    var r = bot.getBoundingClientRect();
    var mine = r.left + r.width / 2;
    if (!r.width || Math.abs(mine - c.x) > 130) return;
    lastMeet = Date.now();
    var pair = pick(MEET);
    clearTimeout(walkTimer); walkTimer = setTimeout(glide, 9000);
    if (window.aiwaChitti.pause) window.aiwaChitti.pause(9000);
    root.classList.toggle('is-facing-right', c.x > mine);
    var chittiRight = c.x > mine;
    showQuip(pair[0], 3200, chittiRight ? 'left' : 'right');
    setTimeout(function () { window.aiwaChitti.quip(pair[1], 2800, chittiRight ? 'right' : 'left'); }, 1500);
    setTimeout(function () { flash('is-waving', 1400); }, 600);
  }

  /* ---------- API for Chitti and the rest of the site ---------- */
  window.aiwaNila = {
    open: function () { openChat(); },
    close: function () { if (root.classList.contains('is-open')) closeChat(); },
    setMode: function (m) { setMode(m, m === 'stay' ? walkX : 0); },
    quip: function (t, ms) { showQuip(t, ms); },
  };

  /* ---------- events ---------- */
  bot.addEventListener('click', function () { if (justDragged) return; if (root.classList.contains('is-open')) closeChat(); else openChat(); });
  closeBtn.addEventListener('click', closeChat);
  bubbleX.addEventListener('click', function () { hideBubble(); });
  modeBtn.addEventListener('click', function () {
    if (mode === 'walk') { setMode('stay', 0); reply('Okay, I\'ll stay in this corner. Drag me sideways to park me elsewhere.'); }
    else { setMode('walk'); reply('Gliding again! 🛸'); }
  });
  hideBtn.addEventListener('click', function () { setTucked(true); closeChat(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value.trim(); if (!v) return; input.value = ''; addMe(v); handle(v); });
  root.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (root.classList.contains('is-open')) closeChat(); else hideBubble(); } });
  window.addEventListener('resize', function () { if (walkX > maxRight()) moveTo(maxRight(), 2000); });

  function start() {
    document.body.appendChild(root);
    setModeLabel();
    bot.setAttribute('aria-expanded', 'false');
    root.classList.toggle('is-quiet', tucked);
    if (mode === 'stay' && homeX > 0 && !narrow()) { walker.style.transitionDuration = '0ms'; root.classList.add('is-out'); walkX = clampX(homeX); walker.style.transform = 'translateX(' + walkX + 'px)'; }
    else walkTimer = setTimeout(glide, 9000 + Math.random() * 6000);
    setInterval(watchForChitti, 700);
    // one friendly hello per visit, as a small speech line (never a pop-up)
    if (!tucked && !sget('hi')) setTimeout(function () { if (document.visibilityState === 'visible') { sset('hi', '1'); root.classList.add('is-out'); showQuip(pick(['Hi! I\'m Nila 👋', 'Practice time? Click me!', 'I\'m Nila, the quiz robot ✨']), 3500); setTimeout(rest, 4500); } }, 7000);
    // a gentle practice nudge after finishing a lesson quiz
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.quiz-opt')) setTimeout(function () {
        var res = document.querySelector('.quiz-result:not([hidden])');
        if (res && !sget('nudged') && !busy() && !tucked) { sset('nudged', '1'); say('Nice work on that quiz! Want to try something hands-on next?', [{ label: 'Show me', run: play }, { label: 'Quiz me more', run: quiz }]); }
      }, 1500);
    });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && mode === 'walk') { clearTimeout(walkTimer); walkTimer = setTimeout(glide, 5000); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
