/* Site search for aiwitharasu.com. Searches every lesson, every course chapter and the glossary,
   using /robot-index.json (built at deploy time, shared with Chitti). Opens with the Search button,
   with Ctrl+K / Cmd+K, or with "/". Runs entirely in the browser. */
(function () {
  'use strict';
  var btn = document.querySelector('[data-search-open]');
  var indexP = null;
  function load() {
    if (!indexP) { indexP = fetch('/robot-index.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }); indexP.catch(function () { indexP = null; }); }
    return indexP;
  }
  function norm(s) { return (s || '').toLowerCase().replace(/[’']/g, '\'').replace(/[^a-z0-9+#.\- ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  var STOP = ' a an the is are of to in on for and or with what how why do does i me my you it this that about explain ';
  var SYN = { nn: 'neural network', svm: 'support vector', knn: 'nearest neighbour', pca: 'principal component', llm: 'language model', ml: 'machine learning', dl: 'deep learning', rf: 'random forest', regularization: 'regularisation', optimization: 'optimisation', neighbors: 'neighbours', neighbor: 'neighbour', func: 'function', def: 'function', dict: 'dictionary' };
  function toks(q) {
    var out = [];
    norm(q).split(' ').forEach(function (w) {
      if (!w || STOP.indexOf(' ' + w + ' ') >= 0) return;
      (SYN[w] || w).split(' ').forEach(function (x) { var s = x.length > 4 ? x.replace(/(ies|es|s)$/, '') : x; if (s && out.indexOf(s) < 0) out.push(s); });
    });
    return out;
  }
  var prepared = null;
  function prep(ix) {
    if (prepared) return prepared;
    var docs = [];
    ix.glossary.forEach(function (g) { docs.push({ kind: 'Glossary', t: g.t, u: g.u, sub: g.m, _t: norm(g.t), _b: norm(g.m), w: 1.2 }); });
    ix.lessons.forEach(function (l) { docs.push({ kind: 'Lesson ' + l.n, t: l.t, u: l.u, sub: l.d, _t: norm(l.t), _h: norm(l.h.join(' | ')), _b: norm(l.d + ' ' + l.x), w: 1 }); });
    ix.courses.forEach(function (c) {
      docs.push({ kind: 'Course', t: c.t, u: c.u, sub: c.d, _t: norm(c.t), _b: norm(c.d), w: 1.1 });
      c.ch.forEach(function (ch) { docs.push({ kind: c.t.replace(/ Atlas$/, '') + ' · ch. ' + (ch.t.match(/^S?\d+/) || [''])[0], t: ch.t.replace(/^S?\d+\.\s*/, ''), u: c.u + '#' + ch.id, sub: ch.h.slice(0, 4).join(' · '), _t: norm(ch.t), _h: norm(ch.h.join(' | ')), _b: '', w: 0.9 }); });
    });
    prepared = docs;
    return docs;
  }
  function count(h, w) { var n = 0, i = h.indexOf(w); while (i >= 0 && n < 8) { n++; i = h.indexOf(w, i + w.length); } return n; }
  function search(docs, q) {
    var ts = toks(q), phrase = norm(q);
    if (!ts.length) return [];
    var res = [];
    docs.forEach(function (d) {
      var s = 0, hit = 0;
      ts.forEach(function (w) {
        var v = (d._t.indexOf(w) >= 0 ? 8 : 0) + (d._h && d._h.indexOf(w) >= 0 ? 3 : 0) + Math.min(count(d._b || '', w), 6) * 0.6;
        if (v) hit++;
        s += v;
      });
      if (!hit) return;
      if (phrase.length > 3 && d._t.indexOf(phrase) >= 0) s += 12;
      if (d._t === phrase) s += 20;
      s = s * d.w * (hit / ts.length) * (hit === ts.length ? 1.5 : 1);
      res.push({ d: d, s: s });
    });
    res.sort(function (a, b) { return b.s - a.s; });
    return res.slice(0, 12).map(function (r) { return r.d; });
  }

  // ---- the dialog ----
  var dlg, input, list, status, items = [], active = -1, lastFocus = null;
  function build() {
    dlg = document.createElement('div');
    dlg.className = 'srch';
    dlg.setAttribute('role', 'dialog');
    dlg.setAttribute('aria-modal', 'true');
    dlg.setAttribute('aria-label', 'Search the site');
    dlg.hidden = true;
    dlg.innerHTML = '<div class="srch-scrim" data-close></div><div class="srch-box">' +
      '<div class="srch-top"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 20l-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<input type="search" placeholder="Search lessons, courses and terms…" aria-label="Search" autocomplete="off" spellcheck="false"><button type="button" class="srch-esc" data-close>Esc</button></div>' +
      '<p class="srch-status" aria-live="polite"></p><ul class="srch-list" role="listbox"></ul>' +
      '<div class="srch-foot"><span>↑ ↓ to move · Enter to open</span><span>Try: overfitting, dictionary, attention, pandas</span></div></div>';
    document.body.appendChild(dlg);
    input = dlg.querySelector('input'); list = dlg.querySelector('.srch-list'); status = dlg.querySelector('.srch-status');
    dlg.addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) close(); });
    input.addEventListener('input', run);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') { var a = items[active] || items[0]; if (a) { location.href = a.u; close(); } }
    });
    dlg.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }
  function move(k) {
    if (!items.length) return;
    active = (active + k + items.length) % items.length;
    [].forEach.call(list.children, function (li, i) { li.setAttribute('aria-selected', String(i === active)); if (i === active) li.scrollIntoView({ block: 'nearest' }); });
  }
  var timer;
  function run() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var q = input.value.trim();
      list.textContent = ''; items = []; active = -1;
      if (!q) { status.textContent = ''; return; }
      status.textContent = 'Searching…';
      load().then(function (ix) {
        items = search(prep(ix), q);
        status.textContent = items.length ? items.length + ' result' + (items.length > 1 ? 's' : '') : 'Nothing found. Try a shorter word, or ask Chitti in the corner.';
        items.forEach(function (d, i) {
          var li = document.createElement('li');
          li.setAttribute('role', 'option');
          var a = document.createElement('a');
          a.href = d.u;
          var k = document.createElement('span'); k.className = 'srch-kind'; k.textContent = d.kind;
          var t = document.createElement('span'); t.className = 'srch-title'; t.textContent = d.t;
          var s = document.createElement('span'); s.className = 'srch-sub'; s.textContent = (d.sub || '').slice(0, 140);
          a.appendChild(k); a.appendChild(t); a.appendChild(s);
          a.addEventListener('click', close);
          li.appendChild(a);
          li.addEventListener('mouseenter', function () { active = i; move(0); });
          list.appendChild(li);
        });
        if (items.length) { active = 0; move(0); }
      }, function () { status.textContent = 'Search could not load. Check your connection.'; });
    }, 120);
  }
  function open() {
    if (!dlg) build();
    lastFocus = document.activeElement;
    dlg.hidden = false;
    document.documentElement.classList.add('srch-lock');
    input.focus(); input.select();
    load();
  }
  function close() {
    if (!dlg || dlg.hidden) return;
    dlg.hidden = true;
    document.documentElement.classList.remove('srch-lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (btn) btn.addEventListener('click', open);
  document.addEventListener('keydown', function (e) {
    var typing = /input|textarea|select/i.test((e.target && e.target.tagName) || '') || (e.target && e.target.isContentEditable);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
    else if (e.key === '/' && !typing) { e.preventDefault(); open(); }
  });
  var mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  var kbd = document.querySelector('[data-search-open] kbd');
  if (kbd) kbd.textContent = mac ? '⌘K' : 'Ctrl K';
})();
