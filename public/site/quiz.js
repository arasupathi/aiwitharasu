/* End-of-lesson quiz. The questions come from a JSON block inside <section class="quiz">.
   Scores are saved only in this browser: localStorage "aiwa:quiz" = { lessonId: { best, total, at } }.
   Passing (4 of 5 or better) also marks the lesson as complete. */
(function () {
  'use strict';
  var box = document.querySelector('section.quiz[data-quiz-id]');
  if (!box) return;
  var data; try { data = JSON.parse(box.querySelector('script[type="application/json"]').textContent); } catch (e) { return; }
  if (!data || !data.length) return;
  var id = box.getAttribute('data-quiz-id');
  var list = box.querySelector('.quiz-list'), result = box.querySelector('.quiz-result');
  var letters = ['A', 'B', 'C', 'D', 'E'];
  function get(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* blocked */ } }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  var answered, correct;
  function build() {
    answered = 0; correct = 0;
    list.textContent = ''; result.hidden = true; result.textContent = '';
    data.forEach(function (q, qi) {
      var card = document.createElement('div'); card.className = 'quiz-q';
      var h = document.createElement('p'); h.className = 'quiz-text'; h.textContent = (qi + 1) + '. ' + q.q; card.appendChild(h);
      var opts = document.createElement('div'); opts.className = 'quiz-opts';
      var order = shuffle(q.o.map(function (_, i) { return i; }));
      var buttons = [];
      order.forEach(function (oi, k) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'quiz-opt';
        b.innerHTML = '<span class="quiz-letter"></span><span class="quiz-label"></span>';
        b.querySelector('.quiz-letter').textContent = letters[k];
        b.querySelector('.quiz-label').textContent = q.o[oi];
        b.dataset.oi = oi;
        b.addEventListener('click', function () { choose(card, q, oi, buttons); });
        buttons.push(b); opts.appendChild(b);
      });
      card.appendChild(opts);
      var tools = document.createElement('div'); tools.className = 'quiz-tools';
      var hint = document.createElement('button'); hint.type = 'button'; hint.className = 'quiz-hint'; hint.textContent = '💡 Ask Chitti for a hint';
      hint.addEventListener('click', function () {
        if (card.classList.contains('is-done')) return;
        var wrong = buttons.filter(function (b) { return +b.dataset.oi !== q.a && !b.disabled; });
        if (wrong.length <= 1) { hint.disabled = true; return; }
        var drop = wrong[Math.floor(Math.random() * wrong.length)];
        drop.disabled = true; drop.classList.add('is-out');
        hint.disabled = true; hint.textContent = '💡 One wrong answer removed';
        var msg = 'Hint for question ' + (qi + 1) + ': I crossed out "' + q.o[+drop.dataset.oi] + '". That one is definitely wrong.' + (q.h ? ' ' + q.h : ' Think back to the section about it in this lesson.');
        if (window.aiwaChitti && window.aiwaChitti.say) window.aiwaChitti.say(msg);
      });
      tools.appendChild(hint);
      card.appendChild(tools);
      var why = document.createElement('p'); why.className = 'quiz-why'; why.hidden = true; card.appendChild(why);
      list.appendChild(card);
    });
  }
  function choose(card, q, oi, buttons) {
    if (card.classList.contains('is-done')) return;
    card.classList.add('is-done');
    var ok = oi === q.a;
    if (ok) correct++;
    answered++;
    buttons.forEach(function (b) {
      b.disabled = true;
      if (+b.dataset.oi === q.a) b.classList.add('is-right');
      else if (+b.dataset.oi === oi) b.classList.add('is-wrong');
    });
    var why = card.querySelector('.quiz-why');
    why.hidden = false;
    why.textContent = (ok ? '✓ Correct. ' : '✗ Not quite. ') + (q.e || '');
    card.querySelector('.quiz-hint').disabled = true;
    if (answered === data.length) finish();
  }
  function finish() {
    var scores = get('aiwa:quiz', {});
    var prev = scores[id];
    var best = Math.max(correct, prev ? prev.best : 0);
    scores[id] = { best: best, total: data.length, at: Date.now() };
    set('aiwa:quiz', scores);
    var pass = correct >= Math.ceil(data.length * 0.8);
    result.hidden = false;
    result.innerHTML = '';
    var big = document.createElement('p'); big.className = 'quiz-score';
    big.textContent = 'You scored ' + correct + ' out of ' + data.length + (pass ? ' 🎉' : '');
    var sub = document.createElement('p'); sub.className = 'muted';
    sub.textContent = pass ? 'Well done! This lesson is now marked as complete.' : 'Score ' + Math.ceil(data.length * 0.8) + ' or more to complete the lesson. Re-read the parts you missed and try again.';
    var again = document.createElement('button'); again.type = 'button'; again.className = 'pg-btn'; again.textContent = 'Try the quiz again';
    again.addEventListener('click', function () { build(); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    result.appendChild(big); result.appendChild(sub); result.appendChild(again);
    if (pass) {
      var done = get('aiwa:done', {});
      if (!done[id]) { done[id] = Date.now(); set('aiwa:done', done); }
      var btn = document.querySelector('[data-progress-toggle]');
      if (btn) { btn.classList.add('is-done'); btn.setAttribute('aria-pressed', 'true'); var l = btn.querySelector('.pg-label'); if (l) l.textContent = 'Completed ✓  (click to undo)'; }
      try { window.dispatchEvent(new Event('aiwa:lesson-done')); } catch (e) { /* old browser */ }
    }
    if (window.aiwaBadges) window.aiwaBadges.check();
  }
  build();
  var prev = get('aiwa:quiz', {})[id];
  if (prev) { var n = box.querySelector('.quiz-best'); if (n) { n.hidden = false; n.textContent = 'Your best so far: ' + prev.best + ' / ' + prev.total; } }
})();
