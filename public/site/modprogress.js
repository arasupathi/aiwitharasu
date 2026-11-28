/* Fills "n/N done" counters and bars: <span data-mod-done="id1,id2"> next to a [data-mod-fill]. */
(function () {
  var done; try { done = JSON.parse(localStorage.getItem('aiwa:done') || '{}') || {}; } catch (e) { done = {}; }
  document.querySelectorAll('[data-mod-done]').forEach(function (el) {
    var ids = el.getAttribute('data-mod-done').split(',').filter(Boolean);
    var n = ids.filter(function (i) { return done[i]; }).length;
    el.textContent = n + '/' + ids.length + ' done';
    var box = el.closest('.mod-head') || el.parentNode;
    var fill = box && box.querySelector('[data-mod-fill]');
    if (fill) fill.style.width = (100 * n / ids.length).toFixed(1) + '%';
  });
  document.querySelectorAll('.row a[data-lesson-id]').forEach(function (a) {
    if (done[a.getAttribute('data-lesson-id')]) a.classList.add('is-done');
  });
})();
