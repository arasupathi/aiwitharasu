/* 3D figures for lessons, drawn on a canvas with a tiny built-in 3D projector (no libraries).
   In a lesson, write:
     <figure class="anim3d" data-anim3d="NAME" aria-label="..."><figcaption>...</figcaption></figure>
   Readers can drag (or swipe) to turn the scene. It turns slowly on its own until touched, runs
   only while on screen, and shows a still frame to readers who ask for reduced motion (they can
   still drag it). Each scene is a function returning { aspect, period, still, yaw, pitch, draw(c, t, P) }. */
(function () {
  'use strict';
  var S = {};
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function ease(x) { x = clamp(x, 0, 1); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function rng(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  // colours come from the site's CSS variables, so figures follow light and dark mode
  var colCache = null, colAt = 0;
  function colours() {
    var now = Date.now();
    if (colCache && now - colAt < 500) return colCache;
    var cs = getComputedStyle(document.documentElement);
    function v(n, d) { return (cs.getPropertyValue(n) || '').trim() || d; }
    colCache = {
      acc: v('--accent', '#E8742C'), blu: v('--a-blu', '#2F7DD1'), grn: v('--a-grn', '#1F9D6E'), pur: v('--a-pur', '#7C5CD6'),
      ink: v('--ink', '#101828'), text: v('--text', '#3A4250'), muted: v('--muted', '#6B7280'), line: v('--line', '#E3E6EC'),
      surf: v('--surface', '#FFFFFF'), gnd: v('--ground', '#F5F6F8')
    };
    var sh = hex(colCache.surf); colCache.dark = !!sh && (sh[0] + sh[1] + sh[2]) < 300;
    colAt = now;
    return colCache;
  }
  // mix two #rrggbb colours (falls back to the first colour for anything else)
  function hex(c) { var m = /^#?([0-9a-f]{6})$/i.exec(c); if (!m) return null; var n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function mix(a, b, u) {
    var x = hex(a), y = hex(b); if (!x || !y) return a;
    return 'rgb(' + Math.round(lerp(x[0], y[0], u)) + ',' + Math.round(lerp(x[1], y[1], u)) + ',' + Math.round(lerp(x[2], y[2], u)) + ')';
  }
  function rgba(c, a) { var x = hex(c); return x ? 'rgba(' + x[0] + ',' + x[1] + ',' + x[2] + ',' + a + ')' : c; }

  /* ---------- Loss surface with gradient descent rolling down ---------- */
  S['loss-surface'] = function () {
    // loss(w1, w2): a stretched bowl, so plain gradient descent zig-zags a little
    function L(x, y) { return 0.18 * x * x + 0.55 * y * y; }
    function G(x, y) { return [0.36 * x, 1.1 * y]; }
    var N = 22, R = 3, H = 0.2;
    var path = [[-2.8, 2.3]], lr = 1.15;
    for (var i = 0; i < 14; i++) { var p = path[path.length - 1], g = G(p[0], p[1]); path.push([p[0] - lr * g[0], p[1] - lr * g[1]]); }
    var STEP = 0.42, T0 = 1.2;
    return {
      aspect: 0.62, period: T0 + STEP * path.length + 3, still: T0 + STEP * path.length + 1, yaw: -0.65, pitch: 0.72,
      draw: function (c, t, P) {
        var C = P.col, quads = [];
        for (var a = 0; a < N; a++) for (var b = 0; b < N; b++) {
          var x0 = -R + 2 * R * a / N, x1 = -R + 2 * R * (a + 1) / N, y0 = -R + 2 * R * b / N, y1 = -R + 2 * R * (b + 1) / N;
          var pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(function (q) { return P.proj(q[0], L(q[0], q[1]) * H, q[1]); });
          var z = (pts[0][2] + pts[1][2] + pts[2][2] + pts[3][2]) / 4, h = L((x0 + x1) / 2, (y0 + y1) / 2);
          quads.push({ z: z, pts: pts, h: h });
        }
        quads.sort(function (p, q) { return q.z - p.z; });
        var hiCol = C.acc, loCol = C.blu;
        quads.forEach(function (q) {
          var u = clamp(q.h / 6, 0, 1);
          c.beginPath(); c.moveTo(q.pts[0][0], q.pts[0][1]);
          for (var k = 1; k < 4; k++) c.lineTo(q.pts[k][0], q.pts[k][1]);
          c.closePath();
          c.fillStyle = mix(loCol, hiCol, u);
          c.globalAlpha = C.dark ? 0.55 : 0.42; c.fill(); c.globalAlpha = 1;
          c.strokeStyle = rgba(C.surf, C.dark ? 0.18 : 0.55); c.lineWidth = 0.6; c.stroke();
        });
        // the descent path, revealed step by step
        var k = Math.floor(clamp((t - T0) / STEP, 0, path.length - 1)), f = clamp((t - T0) / STEP - k, 0, 1);
        c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath();
        for (var j = 0; j <= k; j++) {
          var q = P.proj(path[j][0], L(path[j][0], path[j][1]) * H + 0.04, path[j][1]);
          if (j === 0) c.moveTo(q[0], q[1]); else c.lineTo(q[0], q[1]);
        }
        var cur = path[k], nxt = path[Math.min(k + 1, path.length - 1)];
        var bx = lerp(cur[0], nxt[0], ease(f)), by = lerp(cur[1], nxt[1], ease(f));
        var bp = P.proj(bx, L(bx, by) * H + 0.04, by); c.lineTo(bp[0], bp[1]); c.stroke();
        for (j = 0; j <= k; j++) { var d = P.proj(path[j][0], L(path[j][0], path[j][1]) * H + 0.04, path[j][1]); P.dot(d[0], d[1], 2.6, C.ink); }
        P.ball(bp[0], bp[1], 7.5, C.acc);
        var m = P.proj(0, 0, 0); P.dot(m[0], m[1], 4, C.grn);
        P.label('weight 1', P.proj(R + 0.4, 0, 0), C.muted); P.label('weight 2', P.proj(0, 0, R + 0.5), C.muted);
        P.label('lowest loss', [m[0] + 40, m[1] + 22], C.grn);
        P.hud(['Gradient descent: step ' + Math.min(k + (f > 0.5 ? 1 : 0), path.length - 1) + ' of ' + (path.length - 1),
          'loss = ' + L(bx, by).toFixed(3) + '   (the ball rolls downhill on the loss)']);
      }
    };
  };

  /* ---------- A neural network in 3D, signals flowing layer to layer ---------- */
  S['network-3d'] = function () {
    var layers = [[2, 2], [3, 3], [3, 3], [2, 1]], names = ['Inputs', 'Hidden layer 1', 'Hidden layer 2', 'Output'];
    var Lx = [-3, -1, 1, 3], nodes = [];
    var r = rng(11);
    layers.forEach(function (sz, li) {
      var arr = [];
      for (var a = 0; a < sz[0]; a++) for (var b = 0; b < sz[1]; b++)
        arr.push({ x: Lx[li], y: (a - (sz[0] - 1) / 2) * 1.05, z: (b - (sz[1] - 1) / 2) * 1.05, act: [r(), r(), r()] });
      nodes.push(arr);
    });
    var edges = [];
    for (var li = 0; li < nodes.length - 1; li++) nodes[li].forEach(function (p) { nodes[li + 1].forEach(function (q) { edges.push({ a: p, b: q, li: li, w: r() * 2 - 1 }); }); });
    var STAGE = 1.3, ROUND = STAGE * 4 + 0.8;
    return {
      aspect: 0.58, period: ROUND * 3, still: STAGE * 3.4, yaw: -0.5, pitch: 0.32,
      draw: function (c, t, P) {
        var C = P.col, round = Math.floor(t / ROUND), tt = t % ROUND, front = tt / STAGE;
        var items = [];
        edges.forEach(function (e) {
          var pa = P.proj(e.a.x, e.a.y, e.a.z), pb = P.proj(e.b.x, e.b.y, e.b.z);
          items.push({ z: (pa[2] + pb[2]) / 2 + 0.01, fn: function () {
            var live = front > e.li && front < e.li + 1.6;
            c.strokeStyle = e.w > 0 ? C.blu : C.acc; c.globalAlpha = live ? 0.55 : 0.12; c.lineWidth = live ? 1.4 : 0.8;
            c.beginPath(); c.moveTo(pa[0], pa[1]); c.lineTo(pb[0], pb[1]); c.stroke(); c.globalAlpha = 1;
            var u = front - e.li;
            if (u > 0 && u < 1) P.dot(lerp(pa[0], pb[0], u), lerp(pa[1], pb[1], u), 2.2, e.w > 0 ? C.blu : C.acc);
          } });
        });
        nodes.forEach(function (arr, li) {
          arr.forEach(function (n) {
            var p = P.proj(n.x, n.y, n.z), lit = clamp(front - li + 0.2, 0, 1) * (front < li + 2.2 || li === nodes.length - 1 ? 1 : 0.6);
            var a = n.act[round % 3];
            items.push({ z: p[2], fn: function () { P.ball(p[0], p[1], 9 * p[3], mix(C.dark ? '#3A4256' : '#C9CED8', li === nodes.length - 1 ? C.grn : C.acc, lit * (0.25 + 0.75 * a))); } });
          });
        });
        items.sort(function (p, q) { return q.z - p.z; });
        items.forEach(function (it) { it.fn(); });
        names.forEach(function (nm, li) { P.label(nm, P.proj(Lx[li], -1.9, 0), C.muted); });
        var stage = Math.min(3, Math.floor(front));
        P.hud(['Forward pass: ' + ['inputs arrive', 'layer 1 combines them', 'layer 2 combines those', 'the output is the prediction'][stage],
          'blue line = positive weight, orange = negative']);
      }
    };
  };

  /* ---------- Word embeddings: similar meanings end up close together ---------- */
  S['embeddings-3d'] = function () {
    var groups = [
      { col: 'blu', name: 'animals', at: [-2.2, 1.0, -1.0], w: ['dog', 'cat', 'horse', 'lion', 'tiger', 'puppy'] },
      { col: 'grn', name: 'fruit', at: [1.9, 1.5, 1.5], w: ['mango', 'banana', 'apple', 'grape', 'guava'] },
      { col: 'acc', name: 'vehicles', at: [1.5, -1.5, -1.5], w: ['car', 'bus', 'truck', 'train', 'bike'] },
      { col: 'pur', name: 'feelings', at: [-1.6, -1.2, 1.8], w: ['happy', 'glad', 'sad', 'angry', 'calm'] }
    ];
    var r = rng(5), pts = [];
    groups.forEach(function (g) {
      g.w.forEach(function (w) {
        pts.push({ w: w, col: g.col, from: [r() * 6 - 3, r() * 5 - 2.5, r() * 6 - 3],
          to: [g.at[0] * 1.15 + (r() - 0.5) * 1.9, g.at[1] * 1.15 + (r() - 0.5) * 1.5, g.at[2] * 1.15 + (r() - 0.5) * 1.9] });
      });
    });
    var q = pts.filter(function (p) { return p.w === 'puppy'; })[0];
    var dog = pts.filter(function (p) { return p.w === 'dog'; })[0], cat = pts.filter(function (p) { return p.w === 'cat'; })[0];
    // place puppy between dog and cat, a little nearer dog, as a trained model would
    q.to = [dog.to[0] * 0.65 + cat.to[0] * 0.35 + 0.08, dog.to[1] * 0.65 + cat.to[1] * 0.35 + 0.22, dog.to[2] * 0.65 + cat.to[2] * 0.35];
    var near = pts.filter(function (p) { return p !== q; }).map(function (p) {
      return { p: p, d: Math.hypot(p.to[0] - q.to[0], p.to[1] - q.to[1], p.to[2] - q.to[2]) };
    }).sort(function (a, b) { return a.d - b.d; }).slice(0, 3);
    return {
      aspect: 0.62, period: 14, still: 10, yaw: 0.5, pitch: 0.28,
      draw: function (c, t, P) {
        var C = P.col, u = ease(seg(t, 0.8, 4.5)), showQ = seg(t, 5.5, 6.2), showN = seg(t, 6.8, 7.6);
        // faint axes
        [[[-3.2, 0, 0], [3.2, 0, 0]], [[0, -2.6, 0], [0, 2.6, 0]], [[0, 0, -3.2], [0, 0, 3.2]]].forEach(function (ax) {
          var a = P.proj.apply(null, ax[0]), b = P.proj.apply(null, ax[1]);
          c.strokeStyle = C.line; c.lineWidth = 1; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
        });
        var items = [];
        pts.forEach(function (p) {
          if (p === q && showQ === 0) return;
          var x = lerp(p.from[0], p.to[0], u), y = lerp(p.from[1], p.to[1], u), z = lerp(p.from[2], p.to[2], u);
          var s = P.proj(x, y, z);
          items.push({ z: s[2], fn: function () {
            var isQ = p === q;
            c.globalAlpha = isQ ? showQ : 1;
            P.ball(s[0], s[1], (isQ ? 7.5 : 6) * s[3], isQ ? C.ink : C[p.col]);
            c.fillStyle = isQ ? C.ink : C.text; c.font = (isQ ? '600 ' : '500 ') + Math.round(12 * s[3]) + 'px system-ui, sans-serif';
            c.textAlign = 'left'; c.fillText(p.w, s[0] + 9, s[1] + 4); c.globalAlpha = 1;
          } });
        });
        items.sort(function (a, b) { return b.z - a.z; });
        if (showN > 0) {
          var sq = P.proj.apply(null, q.to);
          near.forEach(function (n) {
            var s = P.proj.apply(null, n.p.to);
            c.strokeStyle = C.ink; c.globalAlpha = 0.6 * showN; c.setLineDash([4, 4]); c.lineWidth = 1.3;
            c.beginPath(); c.moveTo(sq[0], sq[1]); c.lineTo(s[0], s[1]); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
          });
        }
        items.forEach(function (it) { it.fn(); });
        if (u > 0.95) groups.forEach(function (g) { var s = P.proj(g.at[0] * 1.15, g.at[1] * 1.15 + 1.25, g.at[2] * 1.15); P.label(g.name, s, C[g.col], true); });
        P.hud(t < 5 ? ['Training moves each word to a position (a vector)', 'words used in similar ways drift together']
          : ['New word "puppy" lands next to its neighbours:', near.map(function (n) { return n.p.w; }).join(', ') + ' (the 3 closest)']);
      }
    };
  };

  /* ---------- runner ---------- */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('figure.anim3d[data-anim3d]').forEach(function (fig) {
    var make = S[fig.getAttribute('data-anim3d')];
    if (!make) return;
    var sc;
    try { sc = make(); } catch (e) { if (window.console) console.error('anim3d', e); return; }
    var cv = document.createElement('canvas');
    cv.className = 'anim3d-canvas'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', fig.getAttribute('aria-label') || '');
    fig.insertBefore(cv, fig.firstChild);
    var hint = document.createElement('span'); hint.className = 'anim3d-hint'; hint.textContent = 'Drag to turn';
    fig.insertBefore(hint, cv.nextSibling);
    var c = cv.getContext('2d'), W = 0, Hh = 0, dpr = 1;
    var yaw = sc.yaw || 0, pitch = sc.pitch || 0.4, dragging = false, touched = false, lastX = 0, lastY = 0;
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth || 600; Hh = Math.round(W * sc.aspect);
      cv.style.height = Hh + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
    }
    size();
    var P = {
      col: null,
      proj: function (x, y, z) {
        var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
        var x1 = x * cy - z * sy, z1 = x * sy + z * cy;
        var y2 = y * cp + z1 * sp, z2 = z1 * cp - y * sp;   // tilt the camera so it looks down on the scene
        var d = 11, sc2 = Math.min(W, Hh * 1.45) / 8.4, k = d / (d + z2);
        return [W / 2 + x1 * sc2 * k, Hh * 0.54 - y2 * sc2 * k, z2, k];
      },
      dot: function (x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); },
      ball: function (x, y, r, col) {
        var g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
        g.addColorStop(0, mix(hex(col) ? col : '#888888', '#FFFFFF', 0.55)); g.addColorStop(1, col);
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
      },
      label: function (s, p, col, bold) {
        c.fillStyle = col; c.font = (bold ? '700 ' : '500 ') + '12px system-ui, sans-serif'; c.textAlign = 'center'; c.fillText(s, p[0], p[1]);
      },
      hud: function (lines) {
        c.textAlign = 'left';
        lines.forEach(function (s, i) {
          c.fillStyle = i === 0 ? P.col.ink : P.col.muted; c.font = (i === 0 ? '600 13px' : '400 12px') + ' system-ui, sans-serif';
          c.fillText(s, 12, 20 + i * 17);
        });
      }
    };
    var acc = 0, on = false, last = null;
    function render() {
      P.col = colours();
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, Hh);
      sc.draw(c, reduce ? sc.still : acc % sc.period, P);
    }
    function frame(ts) {
      if (!on) { last = null; return; }
      var dt = last == null ? 0 : Math.min(0.1, (ts - last) / 1000); last = ts;
      acc += dt;
      if (!touched && !dragging) yaw += dt * 0.12;
      render();
      if (!reduce) requestAnimationFrame(frame);
    }
    // drag / swipe to turn
    cv.style.touchAction = 'pan-y';
    cv.addEventListener('pointerdown', function (e) { dragging = true; touched = true; lastX = e.clientX; lastY = e.clientY; cv.setPointerCapture(e.pointerId); hint.hidden = true; });
    cv.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      yaw += (e.clientX - lastX) * 0.01; pitch = clamp(pitch + (e.clientY - lastY) * 0.006, -0.2, 1.25);
      lastX = e.clientX; lastY = e.clientY;
      if (reduce || !on) render();
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { dragging = false; }); });
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'anim-replay'; btn.textContent = '↺ Replay';
    btn.addEventListener('click', function () { acc = 0; render(); });
    fig.appendChild(btn);
    window.addEventListener('resize', function () { size(); render(); });
    render();
    if (reduce) return;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { var was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(frame); });
      }, { threshold: 0.2 }).observe(fig);
    } else { on = true; requestAnimationFrame(frame); }
  });
})();
