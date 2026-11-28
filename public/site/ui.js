/* Site-wide small features: light/dark switch, learning-day streak, and badge toasts.
   Everything is saved only in this browser (localStorage). */
(function () {
  'use strict';
  var root = document.documentElement;
  function get(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* blocked */ } }

  /* ---- light / dark ---- */
  function isDark() {
    var t = root.getAttribute('data-theme');
    if (t) return t === 'dark';
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }
  function paint() { root.classList.toggle('is-dark', isDark()); }
  document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('aiwa:theme', next); } catch (e) { /* blocked */ }
      paint();
    });
  });
  if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);
  paint();

  /* ---- learning days (for streaks): a day counts when a lesson, course or practice page is opened ---- */
  var p = location.pathname;
  if (/^\/(learn|labs|practice|news)\//.test(p)) {
    var d = new Date(), key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    var days = get('aiwa:days', []);
    if (days.indexOf(key) < 0) { days.push(key); days = days.slice(-400); set('aiwa:days', days); }
  }

  /* ---- toast: window.aiwaToast('text', 'Badge name') ---- */
  window.aiwaToast = function (title, text) {
    var t = document.createElement('div');
    t.className = 'aiwa-toast';
    t.setAttribute('role', 'status');
    t.innerHTML = '<strong></strong><span></span><a href="/progress/">See my progress →</a>';
    t.querySelector('strong').textContent = title;
    t.querySelector('span').textContent = text || '';
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('is-in'); });
    setTimeout(function () { t.classList.remove('is-in'); setTimeout(function () { t.remove(); }, 400); }, 6000);
  };
})();
