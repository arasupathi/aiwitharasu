/* Background animation for aiwitharasu.com: a slow "neural network" of drifting
   nodes behind the page, with signals that travel along the links, plus a gentle
   fade-in for cards and figures as they scroll into view.
   Turns itself off for visitors who prefer reduced motion, pauses when the tab is
   hidden, and runs at about 30 frames a second to stay light. */
(function () {
  'use strict';
  if (window.__aiwaBg) return;
  window.__aiwaBg = true;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- fade-in on scroll ---------- */
  function reveal() {
    if (reduced || !('IntersectionObserver' in window) || /^\/labs\//.test(location.pathname)) return;
    var sel = '.note, .feature, .next-card, .prac-card, .stage, .card, .path, figure.anim, .home-stats > *, .news-list li, .prog-stat, .bdg-grid > *, .stg-list > *, .play, .lesson-head, .page-head';
    var vh = window.innerHeight;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    document.querySelectorAll(sel).forEach(function (el, i) {
      if (el.closest('.arivu, .nila')) return;
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.92) return;               // already on screen: leave it alone
      if (r.height > vh * 1.5) return;             // very tall blocks (a whole lesson) are never hidden
      el.classList.add('rv');
      el.style.transitionDelay = (i % 4) * 60 + 'ms';
      io.observe(el);
    });
  }

  /* ---------- the network canvas ---------- */
  function network() {
    if (reduced) return;
    var cv = document.createElement('canvas');
    cv.className = 'aiwa-bg';
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;z-index:-1;pointer-events:none;';
    document.body.appendChild(cv);
    var cx = cv.getContext('2d');
    var W = 0, H = 0, dpr = 1, nodes = [], pulses = [], mouse = { x: -999, y: -999 };
    var LINK = 150;

    function dark() {
      var t = document.documentElement.getAttribute('data-theme');
      if (t === 'dark') return true;
      if (t === 'light') return false;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var want = Math.max(18, Math.min(70, Math.round(W * H / 22000)));
      while (nodes.length < want) nodes.push(make());
      nodes.length = want;
    }
    function make() {
      return { x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22, r: 1.2 + Math.random() * 1.8, hot: Math.random() < .18 };
    }
    function spawnPulse() {
      if (pulses.length > 6 || nodes.length < 2) return;
      var a = nodes[Math.floor(Math.random() * nodes.length)];
      var near = nodes.filter(function (b) { return b !== a && Math.hypot(a.x - b.x, a.y - b.y) < LINK; });
      if (!near.length) return;
      pulses.push({ a: a, b: near[Math.floor(Math.random() * near.length)], t: 0 });
    }

    var last = 0, running = true;
    function frame(ts) {
      if (!running) return;
      requestAnimationFrame(frame);
      if (ts - last < 33) return;                  // about 30 fps
      last = ts;
      var d = dark();
      var line = d ? '120,170,230' : '27,79,216';
      var dot = d ? '160,200,240' : '40,70,140';
      var warm = d ? '255,157,107' : '180,65,14';
      var base = d ? .16 : .10;
      cx.clearRect(0, 0, W, H);
      var i, j, a, b, dist;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < -20) a.x = W + 20; else if (a.x > W + 20) a.x = -20;
        if (a.y < -20) a.y = H + 20; else if (a.y > H + 20) a.y = -20;
      }
      cx.lineWidth = 1;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j];
          dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < LINK) {
            cx.strokeStyle = 'rgba(' + line + ',' + (base * (1 - dist / LINK)).toFixed(3) + ')';
            cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke();
          }
        }
        dist = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (dist < 180) {
          cx.strokeStyle = 'rgba(' + warm + ',' + (0.22 * (1 - dist / 180)).toFixed(3) + ')';
          cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(mouse.x, mouse.y); cx.stroke();
        }
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        cx.fillStyle = a.hot ? 'rgba(' + warm + ',' + (base * 2.6).toFixed(3) + ')' : 'rgba(' + dot + ',' + (base * 2.2).toFixed(3) + ')';
        cx.beginPath(); cx.arc(a.x, a.y, a.r, 0, 6.283); cx.fill();
      }
      if (Math.random() < .06) spawnPulse();
      pulses = pulses.filter(function (p) {
        p.t += .025;
        if (p.t >= 1) { p.b.glow = 1; return false; }
        var x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
        cx.fillStyle = 'rgba(' + warm + ',' + (base * 4).toFixed(3) + ')';
        cx.beginPath(); cx.arc(x, y, 2.2, 0, 6.283); cx.fill();
        return true;
      });
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        if (a.glow > 0) {
          cx.strokeStyle = 'rgba(' + warm + ',' + (a.glow * base * 3).toFixed(3) + ')';
          cx.beginPath(); cx.arc(a.x, a.y, 4 + (1 - a.glow) * 10, 0, 6.283); cx.stroke();
          a.glow -= .05;
        }
      }
    }
    size();
    window.addEventListener('resize', function () { clearTimeout(size._t); size._t = setTimeout(size, 150); });
    window.addEventListener('mousemove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.addEventListener('mouseleave', function () { mouse.x = mouse.y = -999; });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) running = false;
      else if (!running) { running = true; requestAnimationFrame(frame); }
    });
    requestAnimationFrame(frame);
  }

  function start() { network(); reveal(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
