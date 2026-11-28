/* Learning progress for aiwitharasu.com, saved only in the reader's browser (localStorage).
   - Lessons: "Mark as complete" at the end of each lesson.
   - Learn page and home page: ticks and progress bars per stage.
   - Labs page: chapters completed in each interactive course (the courses save their own ticks). */
(function () {
  'use strict';
  var KEY = 'aiwa:done';
  function read() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function write(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage blocked */ } }
  var done = read();

  /* ---- a lesson page ---- */
  var btn = document.querySelector('[data-progress-toggle]');
  if (btn) {
    var id = btn.getAttribute('data-progress-toggle');
    var paint = function () {
      var on = !!done[id];
      btn.setAttribute('aria-pressed', String(on));
      btn.classList.toggle('is-done', on);
      btn.querySelector('.pg-label').textContent = on ? 'Completed ✓  (click to undo)' : 'Mark this lesson as complete';
    };
    btn.addEventListener('click', function () {
      done = read();
      if (done[id]) delete done[id]; else done[id] = Date.now();
      write(done); paint();
      var stageEl = document.querySelector('[data-stage-progress]');
      if (stageEl) paintStage(stageEl);
    });
    paint();
  }

  /* ---- ticks next to lesson links (Learn page, lesson lists) ---- */
  document.querySelectorAll('[data-lesson-id]').forEach(function (a) {
    if (done[a.getAttribute('data-lesson-id')]) a.classList.add('is-done');
  });

  /* ---- progress bars: <div data-stage-progress="id1,id2,..."> ---- */
  function paintStage(el) {
    var ids = (el.getAttribute('data-stage-progress') || '').split(',').filter(Boolean);
    var n = ids.filter(function (i) { return done[i]; }).length;
    if (!ids.length) return;
    el.hidden = n === 0 && el.hasAttribute('data-hide-empty');
    var bar = el.querySelector('.pg-fill'), txt = el.querySelector('.pg-text');
    if (bar) bar.style.width = (100 * n / ids.length).toFixed(1) + '%';
    if (txt) txt.textContent = n + ' of ' + ids.length + ' done';
  }
  document.querySelectorAll('[data-stage-progress]').forEach(paintStage);

  /* ---- interactive courses: <a data-course-key="tea" data-chapters="36"> ---- */
  document.querySelectorAll('[data-course-key]').forEach(function (el) {
    var key = el.getAttribute('data-course-key'), total = +el.getAttribute('data-chapters') || 0, n = 0;
    try { var arr = JSON.parse(localStorage.getItem(key + ':done') || '[]'); n = Array.isArray(arr) ? arr.length : 0; } catch (e) { n = 0; }
    if (!n || !total) return;
    var box = el.querySelector('[data-course-progress]');
    if (!box) return;
    box.hidden = false;
    box.querySelector('.pg-fill').style.width = Math.min(100, 100 * n / total).toFixed(1) + '%';
    box.querySelector('.pg-text').textContent = n + ' of ' + total + ' chapters done';
  });
})();
