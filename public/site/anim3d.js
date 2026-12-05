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


  /* ---------- Maths 2: vectors as arrows, and adding them ---------- */
  S['vectors-3d'] = function () {
    var a = [2.4, 0.8, 0.6], b = [0.4, 1.6, 1.8];
    return {
      aspect: 0.6, period: 10, still: 8, yaw: -0.6, pitch: 0.38,
      draw: function (c, t, P) {
        var C = P.col; P.axes(3.2);
        // floor grid
        for (var i = -1; i <= 3; i++) { P.line([i, 0, -1], [i, 0, 3], C.line, 0.8); P.line([-1, 0, i], [3, 0, i], C.line, 0.8); }
        var u = ease(seg(t, 2.5, 4.5)), shown = seg(t, 5, 6);
        P.arrow([0, 0, 0], a, C.blu, 3); P.label('a = (2.4, 0.8, 0.6)', P.proj(a[0] + 0.2, a[1] + 0.35, a[2]), C.blu, true);
        var off = [a[0] * u, a[1] * u, a[2] * u];
        P.arrow(off, [off[0] + b[0], off[1] + b[1], off[2] + b[2]], C.acc, 3);
        var bl = P.proj(off[0] + b[0] / 2 - 0.5, off[1] + b[1] / 2 + 0.3, off[2] + b[2] / 2); P.label(u > 0.95 ? 'b, moved to the tip of a' : 'b = (0.4, 1.6, 1.8)', bl, C.acc, true);
        if (shown > 0) {
          c.globalAlpha = shown; P.arrow([0, 0, 0], [a[0] + b[0], a[1] + b[1], a[2] + b[2]], C.grn, 3.5);
          P.label('a + b = (2.8, 2.4, 2.4)', P.proj(a[0] + b[0] + 0.1, a[1] + b[1] + 0.35, a[2] + b[2]), C.grn, true); c.globalAlpha = 1;
        }
        P.hud(t < 2.5 ? ['Two vectors: arrows from the origin in 3D', 'each has 3 components, one per axis'] : t < 5 ? ['To add them, walk along a, then along b'] : ['The sum is the arrow from the start to the end', 'component by component: (2.4+0.4, 0.8+1.6, 0.6+1.8)']);
      }
    };
  };

  /* ---------- Maths 3: a matrix transforms space ---------- */
  S['matrix-cube'] = function () {
    var Ms = [
      { name: 'stretch: [[2,0,0],[0,1,0],[0,0,0.5]]', m: [[2, 0, 0], [0, 1, 0], [0, 0, 0.5]], why: 'x doubled, z halved' },
      { name: 'shear: [[1,0.8,0],[0,1,0],[0,0,1]]', m: [[1, 0.8, 0], [0, 1, 0], [0, 0, 1]], why: 'x slides over by 0.8 × height' },
      { name: 'rotate 60° about the vertical axis', m: [[0.5, 0, 0.866], [0, 1, 0], [-0.866, 0, 0.5]], why: 'lengths and angles stay the same' }
    ];
    var corners = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
    var faces = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 3, 7, 4]];
    var v = [1, 1, 0.5], ST = 4;
    function apply(m, p) { return [m[0][0] * p[0] + m[0][1] * p[1] + m[0][2] * p[2], m[1][0] * p[0] + m[1][1] * p[1] + m[1][2] * p[2], m[2][0] * p[0] + m[2][1] * p[1] + m[2][2] * p[2]]; }
    return {
      aspect: 0.6, period: ST * 3, still: 2.5, yaw: -0.7, pitch: 0.42,
      draw: function (c, t, P) {
        var C = P.col, k = Math.floor(t / ST) % 3, u = ease(seg(t % ST, 0.6, 2.2)), M = Ms[k].m;
        var I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], A = I.map(function (r, i) { return r.map(function (x, j) { return lerp(x, M[i][j], u); }); });
        P.axes(2.6);
        var sc = 1.6, pts = corners.map(function (p) { var q = apply(A, p); return [q[0] * sc, q[1] * sc, q[2] * sc]; });
        var orig = corners.map(function (p) { return [p[0] * sc, p[1] * sc, p[2] * sc]; });
        faces.forEach(function (f) { P.poly(f.map(function (i) { return orig[i]; }), null, C.line); });
        faces.map(function (f) { return { f: f, z: P.depth(f.map(function (i) { return pts[i]; })) }; }).sort(function (a, b) { return b.z - a.z; })
          .forEach(function (o) { P.poly(o.f.map(function (i) { return pts[i]; }), C.blu, C.blu, C.dark ? 0.25 : 0.18); });
        var tv = apply(A, v); P.arrow([0, 0, 0], [tv[0] * sc, tv[1] * sc, tv[2] * sc], C.acc, 3);
        P.hud(['Matrix: ' + Ms[k].name, 'the unit cube (grey) becomes the blue shape: ' + Ms[k].why]);
      }
    };
  };

  /* ---------- Maths 5: PCA finds the long direction, then flattens ---------- */
  S['pca-3d'] = function () {
    var r = rng(21), pts = [];
    function g() { var u = r() || 1e-6, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * v); }
    // axes of the cloud (orthonormal), and spreads along them
    function norm(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    var e3 = norm([0.023, 0.743, -0.669]);                  // the thin direction: chosen so the plane faces the starting camera
    var t0 = [1, 0.15, -0.1], dp = t0[0] * e3[0] + t0[1] * e3[1] + t0[2] * e3[2];
    var e1 = norm([t0[0] - dp * e3[0], t0[1] - dp * e3[1], t0[2] - dp * e3[2]]), e2 = cross(e3, e1);
    var sd = [1.5, 0.6, 0.18];
    for (var i = 0; i < 90; i++) { var a = g() * sd[0], b = g() * sd[1], d = g() * sd[2]; pts.push({ a: a, b: b, d: d }); }
    return {
      aspect: 0.6, period: 12, still: 9, yaw: 0.2, pitch: 0.5, spin: 0.25,
      draw: function (c, t, P) {
        var C = P.col, showAx = seg(t, 2, 3), flat = ease(seg(t, 5, 7.5)), plane = seg(t, 4.2, 5);
        if (plane > 0) {
          var q = [[-3.5, -1.4], [3.5, -1.4], [3.5, 1.4], [-3.5, 1.4]].map(function (p) { return [e1[0] * p[0] + e2[0] * p[1], e1[1] * p[0] + e2[1] * p[1], e1[2] * p[0] + e2[2] * p[1]]; });
          P.poly(q, C.grn, C.grn, (C.dark ? 0.16 : 0.12) * plane);
        }
        var items = pts.map(function (p) {
          var d = p.d * (1 - flat), x = e1[0] * p.a + e2[0] * p.b + e3[0] * d, y = e1[1] * p.a + e2[1] * p.b + e3[1] * d, z = e1[2] * p.a + e2[2] * p.b + e3[2] * d;
          var s = P.proj(x, y, z); return { s: s, z: s[2] };
        }).sort(function (a, b) { return b.z - a.z; });
        items.forEach(function (it) { P.dot(it.s[0], it.s[1], 3.2 * it.s[3], C.blu); });
        if (showAx > 0) {
          c.globalAlpha = showAx;
          [[e1, sd[0] * 2, C.acc, 'PC1 (most spread)'], [e2, sd[1] * 2, C.grn, 'PC2'], [e3, Math.max(0.5, sd[2] * 3), C.pur, 'PC3 (tiny)']].forEach(function (ax) {
            var tip = [ax[0][0] * ax[1], ax[0][1] * ax[1], ax[0][2] * ax[1]];
            P.arrow([0, 0, 0], tip, ax[2], 3); P.label(ax[3], P.proj(tip[0] * 1.15, tip[1] * 1.15 + 0.15, tip[2] * 1.15), ax[2], true);
          });
          c.globalAlpha = 1;
        }
        P.hud(t < 2 ? ['90 points with 3 features each: a long, thin, tilted cloud'] : t < 5 ? ['PCA finds the directions of greatest spread', 'they are the eigenvectors of the covariance matrix'] : ['Drop PC3 (almost no spread): every point moves onto the green plane', '3 numbers per point become 2, with little information lost']);
      }
    };
  };

  /* ---------- Maths 7: the gradient points uphill ---------- */
  S['gradient-arrows'] = function () {
    function f(x, y) { return 0.14 * x * x + 0.3 * y * y; }
    function gr(x, y) { return [0.28 * x, 0.6 * y]; }
    var N = 16, R = 3, H = 0.35;
    return {
      aspect: 0.62, period: 10, still: 7, yaw: -0.6, pitch: 0.7,
      draw: function (c, t, P) {
        var C = P.col, quads = [];
        for (var a = 0; a < N; a++) for (var b = 0; b < N; b++) {
          var x0 = -R + 2 * R * a / N, x1 = -R + 2 * R * (a + 1) / N, y0 = -R + 2 * R * b / N, y1 = -R + 2 * R * (b + 1) / N;
          var q = [[x0, f(x0, y0) * H, y0], [x1, f(x1, y0) * H, y0], [x1, f(x1, y1) * H, y1], [x0, f(x0, y1) * H, y1]];
          quads.push({ q: q, z: P.depth(q), h: f((x0 + x1) / 2, (y0 + y1) / 2) });
        }
        quads.sort(function (p, q) { return q.z - p.z; }).forEach(function (o) { P.poly(o.q, mix(C.blu, C.acc, clamp(o.h / 3.5, 0, 1)), rgba(C.surf, 0.35), C.dark ? 0.5 : 0.38); });
        var show = seg(t, 1, 2);
        if (show > 0) {
          c.globalAlpha = show;
          for (var i = -2; i <= 2; i += 1) for (var j = -2; j <= 2; j += 1) {
            if (!i && !j) continue;
            var g = gr(i, j), L = 0.9, n = Math.hypot(g[0], g[1]), dx = g[0] / n * L * Math.min(1, n * 1.6), dy = g[1] / n * L * Math.min(1, n * 1.6);
            P.arrow([i, f(i, j) * H + 0.03, j], [i + dx, f(i + dx, j + dy) * H + 0.03, j + dy], C.ink, 1.6);
          }
          c.globalAlpha = 1;
        }
        var w = seg(t, 4, 5.5);
        if (w > 0) {
          var px = 2, py = -1.6, g2 = gr(px, py), n2 = Math.hypot(g2[0], g2[1]), d = 1.3;
          var base = [px, f(px, py) * H + 0.05, py];
          P.ball(P.proj.apply(null, base)[0], P.proj.apply(null, base)[1], 7, C.ink);
          c.globalAlpha = w;
          P.arrow(base, [px + g2[0] / n2 * d, f(px + g2[0] / n2 * d, py + g2[1] / n2 * d) * H + 0.05, py + g2[1] / n2 * d], C.acc, 4);
          P.arrow(base, [px - g2[0] / n2 * d, f(px - g2[0] / n2 * d, py - g2[1] / n2 * d) * H + 0.05, py - g2[1] / n2 * d], C.grn, 4);
          c.globalAlpha = 1;
        }
        P.hud(t < 4 ? ['f(x, y): a surface. Black arrows = the gradient ∇f at each point', 'each one points the steepest way UP; longer = steeper'] : ['At the black ball: orange = +∇f (steepest climb)', 'green = −∇f (steepest descent): the direction training steps in']);
      }
    };
  };

  /* ---------- 4.3: linear regression with two features is a plane ---------- */
  S['regression-plane'] = function () {
    var r = rng(9), pts = [];
    for (var i = 0; i < 26; i++) { var x = r() * 4 - 2, z = r() * 4 - 2; pts.push([x, 0.55 * x - 0.35 * z + 0.4 + (r() - 0.5) * 0.7, z]); }
    // least squares for y = a x + b z + c
    var Sx = 0, Sz = 0, Sy = 0, Sxx = 0, Szz = 0, Sxz = 0, Sxy = 0, Szy = 0, n = pts.length;
    pts.forEach(function (p) { Sx += p[0]; Sz += p[2]; Sy += p[1]; Sxx += p[0] * p[0]; Szz += p[2] * p[2]; Sxz += p[0] * p[2]; Sxy += p[0] * p[1]; Szy += p[2] * p[1]; });
    // solve 3x3 normal equations by Cramer's rule
    var A = [[Sxx, Sxz, Sx], [Sxz, Szz, Sz], [Sx, Sz, n]], B = [Sxy, Szy, Sy];
    function det(m) { return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]); }
    var D = det(A), sol = [0, 1, 2].map(function (k) { var M = A.map(function (row, i) { var rr = row.slice(); rr[k] = B[i]; return rr; }); return det(M) / D; });
    return {
      aspect: 0.6, period: 11, still: 8.5, yaw: -0.45, pitch: 0.62,
      draw: function (c, t, P) {
        var C = P.col, u = ease(seg(t, 1.2, 6)), a = lerp(0, sol[0], u), b = lerp(0, sol[1], u), cc = lerp(-0.6, sol[2], u);
        function y(x, z) { return a * x + b * z + cc; }
        P.axes(2.8, ['size', 'price', 'age']);
        var corners = [[-2.2, -2.2], [2.2, -2.2], [2.2, 2.2], [-2.2, 2.2]].map(function (q) { return [q[0], y(q[0], q[1]), q[1]]; });
        var items = [{ z: P.depth(corners), fn: function () { P.poly(corners, C.acc, C.acc, C.dark ? 0.22 : 0.16); for (var g = -2; g <= 2; g++) { P.line([g, y(g, -2.2), -2.2], [g, y(g, 2.2), 2.2], rgba(C.acc, 0.35), 0.8); P.line([-2.2, y(-2.2, g), g], [2.2, y(2.2, g), g], rgba(C.acc, 0.35), 0.8); } } }];
        var mse = 0;
        pts.forEach(function (p) {
          var yp = y(p[0], p[2]); mse += (p[1] - yp) * (p[1] - yp);
          var s = P.proj(p[0], p[1], p[2]);
          items.push({ z: s[2] - 0.01, fn: function () { P.line(p, [p[0], yp, p[2]], C.acc, 1.4); P.ball(s[0], s[1], 5.5 * s[3], C.blu); } });
        });
        items.sort(function (q, w) { return w.z - q.z; }).forEach(function (it) { it.fn(); });
        P.hud(['Two features (size, age) → price: the "line" becomes a flat plane', 'tilting into place. Mean squared error = ' + (mse / n).toFixed(3) + (u >= 1 ? '  (smallest possible)' : '')]);
      }
    };
  };

  /* ---------- 4.4: logistic regression's probability surface ---------- */
  S['sigmoid-surface'] = function () {
    var r = rng(4), pts = [];
    for (var i = 0; i < 30; i++) { var x = r() * 5 - 2.5, z = r() * 5 - 2.5, s = 1.4 * x + 1.0 * z + (r() - 0.5) * 1.6; pts.push([x, s > 0 ? 1 : 0, z]); }
    function p(x, z) { return 1 / (1 + Math.exp(-(1.6 * x + 1.1 * z))); }
    var N = 20, R = 2.6, H = 2.2;
    return {
      aspect: 0.6, period: 10, still: 7, yaw: -0.9, pitch: 0.35,
      draw: function (c, t, P) {
        var C = P.col, grow = ease(seg(t, 0.8, 3.5)), items = [];
        for (var a = 0; a < N; a++) for (var b = 0; b < N; b++) {
          var x0 = -R + 2 * R * a / N, x1 = -R + 2 * R * (a + 1) / N, z0 = -R + 2 * R * b / N, z1 = -R + 2 * R * (b + 1) / N;
          var q = [[x0, p(x0, z0) * H * grow, z0], [x1, p(x1, z0) * H * grow, z0], [x1, p(x1, z1) * H * grow, z1], [x0, p(x0, z1) * H * grow, z1]];
          (function (q, v) { items.push({ z: P.depth(q), fn: function () { P.poly(q, mix(C.acc, C.grn, v), rgba(C.surf, 0.3), C.dark ? 0.5 : 0.4); } }); })(q, p((x0 + x1) / 2, (z0 + z1) / 2));
        }
        pts.forEach(function (d) {
          var s = P.proj(d[0], d[1] * H, d[2]);
          items.push({ z: s[2] - 0.02, fn: function () { P.ball(s[0], s[1], 5.5 * s[3], d[1] ? C.grn : C.acc); } });
        });
        items.sort(function (q, w) { return w.z - q.z; }).forEach(function (it) { it.fn(); });
        var show = seg(t, 4.2, 5);
        if (show > 0) { c.globalAlpha = show; var zA = -R, zB = R; P.line([-(1.1 * zA) / 1.6, 0.5 * H * grow, zA], [-(1.1 * zB) / 1.6, 0.5 * H * grow, zB], C.ink, 2.5, [6, 4]); c.globalAlpha = 1; }
        P.axes(2.9, ['feature 1', 'P(yes)', 'feature 2']);
        P.hud(t < 4.2 ? ['Height = the probability of "yes" for each pair of feature values', 'green points (yes) sit at height 1, orange (no) at 0'] : ['The dashed line is where the surface crosses 0.5:', 'seen from above, that is the straight decision boundary']);
      }
    };
  };

  /* ---------- 4.4: lifting to 3D makes rings separable ---------- */
  S['kernel-lift'] = function () {
    var r = rng(12), pts = [];
    for (var i = 0; i < 36; i++) { var a = r() * 6.2832, d = r() * 0.9; pts.push([Math.cos(a) * d, Math.sin(a) * d, 1]); }
    for (i = 0; i < 46; i++) { var a2 = r() * 6.2832, d2 = 1.7 + r() * 0.8; pts.push([Math.cos(a2) * d2, Math.sin(a2) * d2, 0]); }
    return {
      aspect: 0.6, period: 11, still: 8, yaw: -0.5, pitch: 0.32,
      draw: function (c, t, P) {
        var C = P.col, u = ease(seg(t, 2.2, 5)), plane = seg(t, 5.6, 6.6), K = 0.3;
        P.poly([[-2.8, 0, -2.8], [2.8, 0, -2.8], [2.8, 0, 2.8], [-2.8, 0, 2.8]], null, C.line);
        if (plane > 0) P.poly([[-2.8, 1.75 * K, -2.8], [2.8, 1.75 * K, -2.8], [2.8, 1.75 * K, 2.8], [-2.8, 1.75 * K, 2.8]], C.ink, C.ink, 0.12 * plane);
        pts.map(function (p) { var h = (p[0] * p[0] + p[1] * p[1]) * K * u; var s = P.proj(p[0], h, p[1]); return { s: s, p: p }; })
          .sort(function (a, b) { return b.s[2] - a.s[2]; })
          .forEach(function (o) { P.ball(o.s[0], o.s[1], 5 * o.s[3], o.p[2] ? C.grn : C.acc); });
        P.hud(t < 2.2 ? ['Green inside, orange in a ring around it:', 'no straight line on this flat floor can separate them'] : t < 5.6 ? ['Add a new feature: height = x² + y² (distance from the centre)'] : ['Now a flat plane separates them perfectly.', 'Seen from above, that plane is a circle: a curved boundary']);
      }
    };
  };

  /* ---------- 5.8: a CNN as shrinking, deepening blocks ---------- */
  S['cnn-volume'] = function () {
    var L = [
      { n: 'input image\n32×32×3', w: 0.2, h: 2.2, d: 2.2, col: 'blu' },
      { n: 'conv, 16 filters\n32×32×16', w: 0.6, h: 2.2, d: 2.2, col: 'acc' },
      { n: 'max pool\n16×16×16', w: 0.6, h: 1.2, d: 1.2, col: 'pur' },
      { n: 'conv, 32 filters\n16×16×32', w: 1.0, h: 1.2, d: 1.2, col: 'acc' },
      { n: 'max pool\n8×8×32', w: 1.0, h: 0.7, d: 0.7, col: 'pur' },
      { n: 'dense\n128', w: 0.25, h: 0.25, d: 1.9, col: 'grn' },
      { n: 'output\n10 digits', w: 0.25, h: 0.25, d: 0.9, col: 'grn' }
    ];
    var x = -4.2; L.forEach(function (l) { l.x = x; x += l.w + 0.75; });
    var total = x - 0.75 + 4.2; L.forEach(function (l) { l.x -= (total - 8.4) / 2; });
    function box(l) {
      var x0 = l.x, x1 = l.x + l.w, y0 = -l.h / 2, y1 = l.h / 2, z0 = -l.d / 2, z1 = l.d / 2;
      var v = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
      return [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]].map(function (f) { return f.map(function (i) { return v[i]; }); });
    }
    return {
      aspect: 0.56, period: 10, still: 9, yaw: -0.32, pitch: 0.16, spin: 0.4,
      draw: function (c, t, P) {
        var C = P.col, k = Math.min(L.length - 1, Math.floor(seg(t, 0.5, 8) * L.length)), faces = [];
        L.forEach(function (l, i) { box(l).forEach(function (f) { faces.push({ f: f, z: P.depth(f), col: C[l.col], on: i <= k }); }); });
        faces.sort(function (a, b) { return b.z - a.z; }).forEach(function (o) { P.poly(o.f, o.col, o.col, o.on ? (C.dark ? 0.42 : 0.32) : 0.07); });
        // the sliding filter on the input
        var l0 = L[0], u = (t * 0.6) % 1, fy = lerp(0.75, -0.75, Math.floor(u * 4) / 3), fz = lerp(-0.75, 0.75, (u * 4) % 1);
        if (k <= 1) P.poly([[l0.x - 0.02, fy - 0.35, fz - 0.35], [l0.x - 0.02, fy + 0.35, fz - 0.35], [l0.x - 0.02, fy + 0.35, fz + 0.35], [l0.x - 0.02, fy - 0.35, fz + 0.35]], C.ink, C.ink, 0.5);
        L.forEach(function (l, i) {
          var p = P.proj(l.x + l.w / 2, -1.35 - (i % 2) * 0.4, 0), lines = l.n.split('\n');
          c.globalAlpha = i <= k ? 1 : 0.45; P.label(lines[0], p, C.ink, true); P.label(lines[1], [p[0], p[1] + 14], C.muted); c.globalAlpha = 1;
        });
        P.hud(['Each block is a stack of feature maps: width × height × number of filters', 'going right, maps get smaller but there are more of them']);
      }
    };
  };

  /* ---------- 6.7 RAG: searching an index of vectors ---------- */
  S['vector-search-3d'] = function () {
    var topics = [
      { col: 'blu', at: [-1.8, 0.9, -1.2], name: 'returns', docs: ['refund policy', 'return window: 30 days', 'damaged item returns', 'exchange rules'] },
      { col: 'grn', at: [1.8, 1.0, -0.9], name: 'delivery', docs: ['shipping times', 'delivery charges', 'track my order', 'international shipping'] },
      { col: 'acc', at: [1.2, -1.2, 1.6], name: 'payments', docs: ['UPI and cards', 'EMI options', 'failed payment help'] },
      { col: 'pur', at: [-1.5, -1.1, 1.5], name: 'account', docs: ['reset password', 'change email', 'delete account'] }
    ];
    var r = rng(17), docs = [];
    topics.forEach(function (tp) { tp.docs.forEach(function (d) { docs.push({ w: d, col: tp.col, p: [tp.at[0] * 1.25 + (r() - 0.5) * 2.0, tp.at[1] * 1.25 + (r() - 0.5) * 1.5, tp.at[2] * 1.25 + (r() - 0.5) * 2.0] }); }); });
    var refund = docs[0], win = docs[1];
    var q = { w: 'Q: "Can I get my money back?"', p: [refund.p[0] * 0.75 + win.p[0] * 0.25 + 0.15, refund.p[1] * 0.75 + win.p[1] * 0.25 + 0.25, refund.p[2] * 0.75 + win.p[2] * 0.25] };
    var near = docs.map(function (d) { return { d: d, k: Math.hypot(d.p[0] - q.p[0], d.p[1] - q.p[1], d.p[2] - q.p[2]) }; }).sort(function (a, b) { return a.k - b.k; }).slice(0, 3);
    return {
      aspect: 0.6, period: 12, still: 9, yaw: 0.4, pitch: 0.3,
      draw: function (c, t, P) {
        var C = P.col, showQ = seg(t, 2.5, 3.2), showN = seg(t, 4, 5), items = [];
        docs.forEach(function (d) {
          var s = P.proj(d.p[0], d.p[1], d.p[2]), hit = showN > 0 && near.some(function (n) { return n.d === d; });
          items.push({ z: s[2], fn: function () {
            c.globalAlpha = showN > 0 && !hit ? 0.45 : 1;
            P.ball(s[0], s[1], (hit ? 7 : 5.5) * s[3], C[d.col]);
            c.fillStyle = hit ? C.ink : C.text; c.font = (hit ? '600 ' : '400 ') + '12px system-ui, sans-serif'; c.textAlign = 'left'; c.fillText(d.w, s[0] + 8, s[1] + 4);
            c.globalAlpha = 1;
          } });
        });
        items.sort(function (a, b) { return b.z - a.z; });
        var sq = P.proj(q.p[0], q.p[1], q.p[2]);
        if (showN > 0) near.forEach(function (n) { c.globalAlpha = showN; P.line(q.p, n.d.p, C.ink, 1.4, [4, 4]); c.globalAlpha = 1; });
        items.forEach(function (it) { it.fn(); });
        if (showQ > 0) { c.globalAlpha = showQ; P.ball(sq[0], sq[1], 8, C.ink); c.fillStyle = C.ink; c.font = '700 13px system-ui, sans-serif'; c.textAlign = 'left'; c.fillText(q.w, sq[0] + 10, sq[1] - 8); c.globalAlpha = 1; }
        P.hud(t < 2.5 ? ['Every chunk of your documents is stored as an embedding vector', 'chunks about the same topic sit close together'] : t < 4 ? ['The question is turned into a vector the same way…'] : ['…and the 3 nearest chunks are retrieved and given to the model:', near.map(function (n) { return n.d.w; }).join(' · ')]);
      }
    };
  };

  /* shared: draw depth-sorted items */
  function paint(items) { items.sort(function (a, b) { return b.z - a.z; }).forEach(function (it) { it.fn(); }); }
  function cellQuad(x, y, z, sx, sz) { return [[x, y, z], [x + sx, y, z], [x + sx, y, z + sz], [x, y, z + sz]]; }

  /* ---------- 6.11: LoRA, a frozen matrix plus two thin trainable ones ---------- */
  S['lora-3d'] = function () {
    var r = rng(5), n = 8, k = 2, W = [], B = [], A = [], i, j;
    for (i = 0; i < n; i++) { W.push([]); for (j = 0; j < n; j++) W[i].push(r()); }
    for (i = 0; i < n; i++) { B.push([]); for (j = 0; j < k; j++) B[i].push(r() * 2 - 1); }
    for (i = 0; i < k; i++) { A.push([]); for (j = 0; j < n; j++) A[i].push(r() * 2 - 1); }
    function ba(i, j) { return (B[i][0] * A[0][j] + B[i][1] * A[1][j]) / 1.4; }
    var s = 0.3;
    return {
      aspect: 0.6, period: 12, still: 10, yaw: -0.2, pitch: 0.7, spin: 0.25,
      draw: function (c, t, P) {
        var C = P.col, items = [], sh = seg(t, 2, 3), train = seg(t, 3, 5.5), prod = ease(seg(t, 5.8, 7)), land = ease(seg(t, 7.4, 9));
        function grid(x0, z0, rows, cols, y, colf, alpha) {
          for (var a = 0; a < rows; a++) for (var b = 0; b < cols; b++) (function (a, b) {
            var q = cellQuad(x0 + b * s, y, z0 + a * s, s * 0.92, s * 0.92);
            items.push({ z: P.depth(q) - y * 0.01, fn: function () { P.poly(q, colf(a, b), rgba(C.surf, 0.5), alpha); } });
          })(a, b);
        }
        var wx = -3.3, wz = -0.9, bx = -0.45, ax = 0.6, az = wz - 1.0;
        grid(wx, wz, n, n, 0, function (a, b) { return mix(C.line, C.muted, W[a][b]); }, 1);
        if (sh > 0) {
          var pulse = 0.5 + 0.5 * Math.sin(t * 5) * (train > 0 && train < 1 ? 1 : 0);
          grid(bx, wz, n, k, 0, function (a, b) { return mix(C.blu, C.acc, clamp((B[a][b] * (0.6 + 0.4 * pulse) + 1) / 2, 0, 1)); }, sh);
          grid(ax, az, k, n, 0, function (a, b) { return mix(C.blu, C.acc, clamp((A[a][b] * (0.6 + 0.4 * pulse) + 1) / 2, 0, 1)); }, sh);
        }
        if (prod > 0) {
          var px = lerp(ax, wx, land), py = lerp(0.0, 0.7, Math.sin(Math.min(1, prod) * 1.5708)) * (1 - land * 0.55);
          grid(px, wz, n, n, py, function (a, b) { return mix(C.blu, C.acc, clamp((ba(a, b) + 1) / 2, 0, 1)); }, 0.85 * prod);
        }
        paint(items);
        var lw = P.proj(wx + n * s / 2, 0, wz + n * s + 0.45); P.label('W: frozen, never changes', [lw[0], lw[1]], C.muted, true);
        if (sh > 0) {
          c.globalAlpha = sh;
          var lb = P.proj(bx + k * s / 2, 0, wz + n * s + 0.45); P.label('B (trained)', [lb[0], lb[1]], C.ink, true);
          var la = P.proj(ax + n * s / 2, 0, az - 0.3); P.label('A (trained)', [la[0], la[1]], C.ink, true);
          c.globalAlpha = 1;
        }
        if (prod > 0 && land < 0.5) { var lp = P.proj(ax + n * s / 2, 0.9, wz + n * s / 2); c.globalAlpha = prod; P.label('B × A', [lp[0], lp[1] - 20], C.ink, true); c.globalAlpha = 1; }
        P.hud(t < 2 ? ['The pre-trained weight matrix W (64 numbers here, millions in a real model)', 'full fine-tuning would change every one of them'] :
          t < 5.8 ? ['LoRA trains two thin matrices instead: B (8 × 2) and A (2 × 8)', 'that is 32 numbers, and W stays frozen'] :
          t < 7.4 ? ['Multiply them: B × A has the same shape as W'] : ['Add it on top: new weights = W + B × A', 'the adapter can be merged in, swapped or removed']);
      }
    };
  };

  /* ---------- 6.12: quantisation turns a smooth surface into a staircase ---------- */
  S['quantise-3d'] = function () {
    var N = 18, R = 2.5, H = 1.5;
    function f(x, z) { return 0.5 + 0.28 * Math.sin(x * 1.1) * Math.cos(z * 0.9) + 0.2 * Math.sin((x + z) * 0.6); }
    function q(h, n) { return Math.round(h * (n - 1)) / (n - 1); }
    return {
      aspect: 0.6, period: 12, still: 6, yaw: -0.7, pitch: 0.6,
      draw: function (c, t, P) {
        var C = P.col, u1 = ease(seg(t, 2.6, 3.8)), u2 = ease(seg(t, 6.6, 7.8)), items = [];
        for (var a = 0; a < N; a++) for (var b = 0; b < N; b++) {
          var x0 = -R + 2 * R * a / N, x1 = -R + 2 * R * (a + 1) / N, z0 = -R + 2 * R * b / N, z1 = -R + 2 * R * (b + 1) / N;
          var hc = clamp(f((x0 + x1) / 2, (z0 + z1) / 2), 0, 1), target = lerp(q(hc, 16), q(hc, 4), u2);
          var quad = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(function (v) { return [v[0], lerp(clamp(f(v[0], v[1]), 0, 1), target, u1) * H, v[1]]; });
          (function (quad, v) { items.push({ z: P.depth(quad), fn: function () { P.poly(quad, mix(C.blu, C.acc, v), rgba(C.surf, C.dark ? 0.25 : 0.6), C.dark ? 0.75 : 0.7); } }); })(quad, lerp(hc, target, u1));
        }
        paint(items);
        P.hud(t < 2.6 ? ['The original weights: any height is allowed (32-bit numbers)'] :
          t < 6.6 ? ['4 bits: only 16 allowed heights. Each weight snaps to the nearest one', 'a small error everywhere, and the shape is still clear'] :
          ['2 bits: only 4 allowed heights', 'the surface is now a rough staircase: too much detail is lost']);
      }
    };
  };

  /* ---------- 6.13: a cluster index searches only the nearest clusters ---------- */
  S['ivf-3d'] = function () {
    var r = rng(23), cols = ['blu', 'grn', 'acc', 'pur', 'blu', 'grn'];
    var cen = [[-2.0, 1.1, -1.4], [-0.4, 0.7, 0.9], [2.0, 1.2, -1.0], [1.7, -1.0, 1.5], [-1.9, -1.1, 1.4], [0.3, -1.3, -1.7]], pts = [];
    cen.forEach(function (cc, ci) { for (var i = 0; i < 22; i++) pts.push({ ci: ci, p: [cc[0] + (r() - 0.5) * 1.5, cc[1] + (r() - 0.5) * 1.3, cc[2] + (r() - 0.5) * 1.5] }); });
    var qp = [-1.1, 1.0, -0.2];
    var order = cen.map(function (cc, i) { return { i: i, d: Math.hypot(cc[0] - qp[0], cc[1] - qp[1], cc[2] - qp[2]) }; }).sort(function (a, b) { return a.d - b.d; });
    var open = [order[0].i, order[1].i];
    var near = pts.filter(function (p) { return open.indexOf(p.ci) >= 0; }).map(function (p) { return { p: p, d: Math.hypot(p.p[0] - qp[0], p.p[1] - qp[1], p.p[2] - qp[2]) }; }).sort(function (a, b) { return a.d - b.d; }).slice(0, 4).map(function (o) { return o.p; });
    return {
      aspect: 0.6, period: 13, still: 10, yaw: 0.35, pitch: 0.3,
      draw: function (c, t, P) {
        var C = P.col, showQ = seg(t, 2.4, 3), toC = seg(t, 3.2, 4.2), pick = seg(t, 5, 6), res = seg(t, 7.2, 8), items = [];
        pts.forEach(function (o) {
          var s = P.proj(o.p[0], o.p[1], o.p[2]), isOpen = open.indexOf(o.ci) >= 0, hit = near.indexOf(o) >= 0;
          items.push({ z: s[2], fn: function () {
            c.globalAlpha = isOpen ? 1 : lerp(1, 0.16, pick);
            P.ball(s[0], s[1], (hit && res > 0 ? 6.5 : 4.2) * s[3], C[cols[o.ci]]);
            if (hit && res > 0) { c.strokeStyle = C.ink; c.lineWidth = 1.6; c.beginPath(); c.arc(s[0], s[1], 8.5 * s[3], 0, 6.2832); c.stroke(); }
            c.globalAlpha = 1;
          } });
        });
        cen.forEach(function (cc, ci) {
          var s = P.proj(cc[0], cc[1], cc[2]), isOpen = open.indexOf(ci) >= 0;
          items.push({ z: s[2] - 0.05, fn: function () {
            c.globalAlpha = isOpen ? 1 : lerp(1, 0.3, pick);
            c.fillStyle = C.surf; c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); c.rect(s[0] - 6, s[1] - 6, 12, 12); c.fill(); c.stroke();
            c.globalAlpha = 1;
          } });
        });
        if (toC > 0) cen.forEach(function (cc, ci) {
          var isOpen = open.indexOf(ci) >= 0;
          c.globalAlpha = toC * (isOpen ? 1 : lerp(0.7, 0.12, pick));
          P.line(qp, [lerp(qp[0], cc[0], toC), lerp(qp[1], cc[1], toC), lerp(qp[2], cc[2], toC)], C.ink, isOpen && pick > 0 ? 2.2 : 1.1, isOpen && pick > 0 ? null : [4, 4]);
          c.globalAlpha = 1;
        });
        paint(items);
        if (showQ > 0) { var sq = P.proj(qp[0], qp[1], qp[2]); c.globalAlpha = showQ; P.ball(sq[0], sq[1], 8, C.ink); P.label('query', [sq[0], sq[1] - 13], C.ink, true); c.globalAlpha = 1; }
        P.hud(t < 2.4 ? ['Build: 132 stored vectors grouped into 6 clusters', 'the white squares are the cluster centres'] :
          t < 5 ? ['Search, step 1: compare the query with the 6 centres only'] :
          t < 7.2 ? ['Step 2: open the 2 nearest clusters (nprobe = 2)', 'the faded points are never looked at'] :
          ['Step 3: search inside those clusters: 44 of 132 points checked', 'the ringed points are the nearest neighbours found']);
      }
    };
  };

  /* ---------- 6.17: an image is cut into patches, and patches become tokens ---------- */
  S['patches-3d'] = function () {
    var G = 4, tiles = [], pic = [['blu', 'blu', 'acc', 'blu'], ['blu', 'blu', 'blu', 'blu'], ['grn', 'pur', 'pur', 'grn'], ['grn', 'grn', 'grn', 'grn']];
    for (var a = 0; a < G; a++) for (var b = 0; b < G; b++) tiles.push({ col: pic[a][b], row: a, colm: b, i: a * G + b });
    var S0 = 0.62, S1 = 0.3, n = G * G, words = ['What', 'is', 'this', '?'];
    return {
      aspect: 0.6, period: 13, still: 10.5, yaw: -0.3, pitch: 0.22, spin: 0.3,
      draw: function (c, t, P) {
        var C = P.col, items = [], total = n + words.length, step = 0.36, x0 = -(total - 1) * step / 2;
        tiles.forEach(function (tl) {
          var u = ease(seg(t, 2.6 + tl.i * 0.22, 3.8 + tl.i * 0.22));
          var gap = 1 + 0.18 * ease(seg(t, 1.2, 2.2));
          var sx = (tl.colm - (G - 1) / 2) * S0 * gap, sy = 1.1 + ((G - 1) / 2 - tl.row) * S0 * gap;
          var tx = x0 + tl.i * step, ty = -1.6, tz = 0.9;
          var x = lerp(sx, tx, u), y = lerp(sy, ty, u) + Math.sin(u * 3.1416) * 0.5, z = lerp(-0.6, tz, u), s = lerp(S0, S1, u) / 2;
          var quad = [[x - s, y - s, z], [x + s, y - s, z], [x + s, y + s, z], [x - s, y + s, z]];
          items.push({ z: P.depth(quad), fn: function () { P.poly(quad, mix(C[tl.col], C.surf, (tl.row + tl.colm) % 2 ? 0.12 : 0), C.ink, 1); } });
        });
        var showT = seg(t, 7.4, 8.4);
        if (showT > 0) words.forEach(function (w, i) {
          var x = x0 + (n + i) * step, y = -1.6, z = 0.9, s = S1 / 2, quad = [[x - s, y - s, z], [x + s, y - s, z], [x + s, y + s, z], [x - s, y + s, z]];
          items.push({ z: P.depth(quad), fn: function () {
            c.globalAlpha = showT; P.poly(quad, C.surf, C.ink, 1);
            var p = P.proj(x, y - 0.42 - (i % 2) * 0.26, z); P.label(w, [p[0], p[1]], C.text); c.globalAlpha = 1;
          } });
        });
        paint(items);
        if (t > 4) { var pl = P.proj(x0 + (n - 1) * step / 2, -1.15, 0.9); c.globalAlpha = seg(t, 4, 5); P.label('image tokens', [pl[0], pl[1]], C.muted, true); c.globalAlpha = 1; }
        if (showT > 0) { var tl2 = P.proj(x0 + (n + 1.5) * step, -1.15, 0.9); c.globalAlpha = showT; P.label('text tokens', [tl2[0], tl2[1]], C.muted, true); c.globalAlpha = 1; }
        P.hud(t < 1.2 ? ['An image: a grid of pixels'] : t < 2.6 ? ['Cut it into patches (here 4 × 4 = 16 patches)'] :
          t < 7.4 ? ['Each patch is flattened and projected into one token', 'the patches line up as a sequence, row by row'] :
          ['The question\'s text tokens join the same sequence', 'the model reads image and text together with attention']);
      }
    };
  };

  /* ---------- 5.10: three optimisers on the same narrow valley ---------- */
  S['optimisers-3d'] = function () {
    var K = 12;
    function L(x, z) { return 0.5 * (x * x + K * z * z); }
    function sim(kind, n) {
      var w = [-2.7, 0.85], v = [0, 0], m = [0, 0], s = [0, 0], out = [[w[0], w[1]]];
      for (var t = 1; t <= n; t++) {
        var g = [w[0], K * w[1]];
        if (kind === 0) { w = [w[0] - 0.15 * g[0], w[1] - 0.15 * g[1]]; }
        else if (kind === 1) { v = [0.8 * v[0] + g[0], 0.8 * v[1] + g[1]]; w = [w[0] - 0.05 * v[0], w[1] - 0.05 * v[1]]; }
        else {
          for (var i = 0; i < 2; i++) { m[i] = 0.9 * m[i] + 0.1 * g[i]; s[i] = 0.999 * s[i] + 0.001 * g[i] * g[i]; }
          w = [w[0] - 0.22 * (m[0] / (1 - Math.pow(0.9, t))) / (Math.sqrt(s[0] / (1 - Math.pow(0.999, t))) + 1e-8),
               w[1] - 0.22 * (m[1] / (1 - Math.pow(0.9, t))) / (Math.sqrt(s[1] / (1 - Math.pow(0.999, t))) + 1e-8)];
        }
        out.push([w[0], w[1]]);
      }
      return out;
    }
    var STEPS = 40, paths = [sim(0, STEPS), sim(1, STEPS), sim(2, STEPS)], cols = ['acc', 'blu', 'grn'], names = ['SGD', 'momentum', 'Adam'];
    var N = 20, RX = 3, RZ = 1.0, H = 0.17, STEP = 0.2, T0 = 1.2;
    return {
      aspect: 0.6, period: T0 + STEP * STEPS + 3, still: T0 + STEP * 14, yaw: -0.55, pitch: 0.7, spin: 0.4,
      draw: function (c, t, P) {
        var C = P.col, items = [];
        for (var a = 0; a < N; a++) for (var b = 0; b < N; b++) {
          var x0 = -RX + 2 * RX * a / N, x1 = -RX + 2 * RX * (a + 1) / N, z0 = -RZ + 2 * RZ * b / N, z1 = -RZ + 2 * RZ * (b + 1) / N;
          var q = [[x0, L(x0, z0) * H, z0], [x1, L(x1, z0) * H, z0], [x1, L(x1, z1) * H, z1], [x0, L(x0, z1) * H, z1]];
          (function (q, h) { items.push({ z: P.depth(q), fn: function () { P.poly(q, mix(C.blu, C.pur, clamp(h / 9, 0, 1)), rgba(C.surf, C.dark ? 0.18 : 0.5), C.dark ? 0.4 : 0.3); } }); })(q, L((x0 + x1) / 2, (z0 + z1) / 2));
        }
        paint(items);
        var u = clamp((t - T0) / STEP, 0, STEPS), k = Math.floor(u), f = u - k, lines = [];
        paths.forEach(function (path, pi) {
          var col = C[cols[pi]];
          c.strokeStyle = col; c.lineWidth = 2; c.beginPath();
          for (var j = 0; j <= k; j++) { var s = P.proj(path[j][0], L(path[j][0], path[j][1]) * H + 0.05, path[j][1]); if (j === 0) c.moveTo(s[0], s[1]); else c.lineTo(s[0], s[1]); }
          var cur = path[k], nx = path[Math.min(k + 1, STEPS)], bx = lerp(cur[0], nx[0], f), bz = lerp(cur[1], nx[1], f);
          var bp = P.proj(bx, L(bx, bz) * H + 0.05, bz); c.lineTo(bp[0], bp[1]); c.stroke();
          P.ball(bp[0], bp[1], 6.5, col);
          lines.push(names[pi] + ' ' + L(bx, bz).toFixed(3));
        });
        var m = P.proj(0, 0.02, 0); P.dot(m[0], m[1], 3.5, C.ink);
        c.font = '600 12px system-ui, sans-serif'; c.textAlign = 'left';
        names.forEach(function (nm, i) { c.fillStyle = C[cols[i]]; c.fillRect(12, 46 + i * 17, 10, 10); c.fillStyle = C.text; c.fillText(lines[i].replace(nm + ' ', nm + ': loss '), 28, 55 + i * 17); });
        P.hud(['Step ' + Math.min(k, STEPS) + ' of ' + STEPS + ': the same start, the same valley, three update rules', 'the black dot is the lowest point']);
      }
    };
  };

  /* ---------- 4.13: grid search and random search on a score surface ---------- */
  S['tuning-3d'] = function () {
    function f(x, z) { return 0.2 + 0.75 * Math.exp(-(Math.pow(x - 0.55, 2) / 0.9 + Math.pow(z + 0.35, 2) / 0.12)); }
    var N = 20, R = 2.4, H = 2.0, grid = [], rnd = [], r = rng(31), gv = [-1.8, -0.6, 0.6, 1.8], i, j;
    for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) grid.push([gv[i], gv[j]]);
    for (i = 0; i < 16; i++) rnd.push([(r() * 2 - 1) * 2.2, (r() * 2 - 1) * 2.2]);
    function best(a) { return a.reduce(function (m, p) { return f(p[0], p[1]) > f(m[0], m[1]) ? p : m; }); }
    var bg = best(grid), br = best(rnd);
    return {
      aspect: 0.6, period: 13, still: 10, yaw: -0.6, pitch: 0.6,
      draw: function (c, t, P) {
        var C = P.col, items = [], showG = seg(t, 1.5, 4.5), showR = seg(t, 6.5, 9.5), hideG = seg(t, 5.8, 6.4);
        for (var a = 0; a < N; a++) for (var b = 0; b < N; b++) {
          var x0 = -R + 2 * R * a / N, x1 = -R + 2 * R * (a + 1) / N, z0 = -R + 2 * R * b / N, z1 = -R + 2 * R * (b + 1) / N;
          var q = [[x0, f(x0, z0) * H, z0], [x1, f(x1, z0) * H, z0], [x1, f(x1, z1) * H, z1], [x0, f(x0, z1) * H, z1]];
          (function (q, v) { items.push({ z: P.depth(q), fn: function () { P.poly(q, mix(C.blu, C.acc, clamp((v - 0.2) / 0.75, 0, 1)), rgba(C.surf, C.dark ? 0.2 : 0.55), C.dark ? 0.5 : 0.42); } }); })(q, f((x0 + x1) / 2, (z0 + z1) / 2));
        }
        function pts(arr, show, col, bst, alpha) {
          arr.forEach(function (p, idx) {
            if (show * arr.length < idx + 0.5) return;
            var top = [p[0], f(p[0], p[1]) * H + 0.06, p[1]], s = P.proj(top[0], top[1], top[2]);
            items.push({ z: s[2] - 0.3, fn: function () {
              c.globalAlpha = alpha; P.line([p[0], 0, p[1]], top, col, 1); P.ball(s[0], s[1], p === bst && show >= 1 ? 8 : 5, col);
              if (p === bst && show >= 1) { c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); c.arc(s[0], s[1], 11, 0, 6.2832); c.stroke(); }
              c.globalAlpha = 1;
            } });
          });
        }
        if (hideG < 1) pts(grid, showG, C.ink, bg, 1 - hideG);
        if (showR > 0) pts(rnd, showR, C.grn, br, 1);
        paint(items);
        P.label('setting 1 (log scale)', P.proj(0, 0, R + 0.55), C.muted); P.label('setting 2 (log scale)', P.proj(R + 0.9, 0, 0), C.muted);
        P.hud(t < 1.5 ? ['Height = validation score for each pair of settings', 'the ridge is narrow: one setting matters much more than the other'] :
          t < 5.8 ? ['Grid search: 16 trials, but only 4 different values of each setting', showG >= 1 ? 'best score found: ' + f(bg[0], bg[1]).toFixed(2) : ''] :
          ['Random search: 16 trials, and 16 different values of each setting', showR >= 1 ? 'best score found: ' + f(br[0], br[1]).toFixed(2) + '  (grid: ' + f(bg[0], bg[1]).toFixed(2) + ')' : '']);
      }
    };
  };

  /* ---------- 4.15: projecting a flat 3D cloud onto its best plane ---------- */
  S['projection-3d'] = function () {
    var r = rng(9), pts = [], nrm = [0.28, 0.93, 0.24], nl = Math.hypot(nrm[0], nrm[1], nrm[2]);
    nrm = [nrm[0] / nl, nrm[1] / nl, nrm[2] / nl];
    var u1 = [1, -nrm[0] / nrm[1], 0], l1 = Math.hypot(u1[0], u1[1], u1[2]); u1 = [u1[0] / l1, u1[1] / l1, 0];
    var u2 = [nrm[1] * u1[2] - nrm[2] * u1[1], nrm[2] * u1[0] - nrm[0] * u1[2], nrm[0] * u1[1] - nrm[1] * u1[0]];
    function g() { return (r() + r() + r() + r() - 2) * 1.2; }
    for (var i = 0; i < 70; i++) { var a = g() * 1.9, b = g() * 1.3, h = g() * 0.28; pts.push({ on: [a * u1[0] + b * u2[0], a * u1[1] + b * u2[1], a * u1[2] + b * u2[2]], h: h, col: a > 0 ? 'blu' : 'acc' }); }
    var E = 2.6, corners = [[-E, -E * 0.75], [E, -E * 0.75], [E, E * 0.75], [-E, E * 0.75]].map(function (q) { return [q[0] * u1[0] + q[1] * u2[0], q[0] * u1[1] + q[1] * u2[1], q[0] * u1[2] + q[1] * u2[2]]; });
    return {
      aspect: 0.6, period: 12, still: 6, yaw: 0.5, pitch: 0.5, spin: 0.2,
      draw: function (c, t, P) {
        var C = P.col, plane = seg(t, 2, 3), drop = seg(t, 3.6, 4.6), flat = ease(seg(t, 6, 8)), items = [];
        if (plane > 0) P.poly(corners, C.pur, C.pur, 0.14 * plane);
        pts.forEach(function (p) {
          var k = p.h * (1 - flat), pos = [p.on[0] + nrm[0] * k, p.on[1] + nrm[1] * k, p.on[2] + nrm[2] * k], s = P.proj(pos[0], pos[1], pos[2]);
          items.push({ z: s[2], fn: function () {
            if (drop > 0 && flat < 1) { c.globalAlpha = drop * 0.8; P.line(pos, p.on, C.ink, 1.1); c.globalAlpha = 1; }
            P.ball(s[0], s[1], 4.8 * s[3], C[p.col]);
          } });
        });
        paint(items);
        P.hud(t < 2 ? ['70 points in 3 dimensions. The cloud is wide and long, but thin'] :
          t < 3.6 ? ['PCA finds the plane through the cloud that keeps the most spread'] :
          t < 6 ? ['Each point is a short distance from that plane', 'those short lines are all the information that will be lost'] :
          ['Projected: every point is now described by 2 numbers instead of 3', 'the pattern (blue on one side, orange on the other) is kept']);
      }
    };
  };

  /* ---------- 5.13: an autoencoder squeezes data through a bottleneck ---------- */
  S['autoencoder-3d'] = function () {
    var sizes = [[3, 3], [2, 2], [2, 1], [2, 2], [3, 3]], names = ['input', 'encoder', 'code', 'decoder', 'output'], Lx = [-3.2, -1.6, 0, 1.6, 3.2], nodes = [], r = rng(3);
    sizes.forEach(function (sz, li) { var arr = []; for (var a = 0; a < sz[0]; a++) for (var b = 0; b < sz[1]; b++) arr.push({ x: Lx[li], y: (a - (sz[0] - 1) / 2) * 0.95, z: (b - (sz[1] - 1) / 2) * 0.95, v: r() }); nodes.push(arr); });
    nodes[4].forEach(function (nd, i) { nd.v = clamp(nodes[0][i].v + (r() - 0.5) * 0.18, 0, 1); });
    var edges = [];
    for (var li = 0; li < 4; li++) nodes[li].forEach(function (p) { nodes[li + 1].forEach(function (q) { edges.push({ a: p, b: q, li: li }); }); });
    var STAGE = 1.5;
    return {
      aspect: 0.56, period: STAGE * 5 + 3.5, still: STAGE * 5 + 1, yaw: -0.45, pitch: 0.3,
      draw: function (c, t, P) {
        var C = P.col, front = t / STAGE, items = [];
        edges.forEach(function (e) {
          var pa = P.proj(e.a.x, e.a.y, e.a.z), pb = P.proj(e.b.x, e.b.y, e.b.z);
          items.push({ z: (pa[2] + pb[2]) / 2 + 0.02, fn: function () {
            var live = front > e.li && front < e.li + 1.3;
            c.strokeStyle = e.li < 2 ? C.blu : C.grn; c.globalAlpha = live ? 0.6 : 0.14; c.lineWidth = live ? 1.4 : 0.8;
            c.beginPath(); c.moveTo(pa[0], pa[1]); c.lineTo(pb[0], pb[1]); c.stroke(); c.globalAlpha = 1;
            var u = front - e.li; if (u > 0 && u < 1) P.dot(lerp(pa[0], pb[0], u), lerp(pa[1], pb[1], u), 2.1, e.li < 2 ? C.blu : C.grn);
          } });
        });
        nodes.forEach(function (arr, li) {
          arr.forEach(function (nd) {
            var s = P.proj(nd.x, nd.y, nd.z), lit = front >= li;
            items.push({ z: s[2], fn: function () {
              var col = li === 2 ? C.acc : mix(C.blu, C.acc, nd.v);
              c.globalAlpha = lit ? 1 : 0.3; P.ball(s[0], s[1], (li === 2 ? 11 : 8) * s[3], lit ? col : C.muted); c.globalAlpha = 1;
            } });
          });
        });
        paint(items);
        names.forEach(function (nm, li) { var p = P.proj(Lx[li], -(sizes[li][0] - 1) / 2 * 0.95 - 0.75, 0); P.label(nm + (li === 0 || li === 4 ? ' (9)' : li === 2 ? ' (2)' : ' (4)'), [p[0], p[1]], li === 2 ? C.acc : C.muted, li === 2); });
        P.hud(front < 2 ? ['Encoder: 9 input numbers are squeezed down, layer by layer'] :
          front < 3 ? ['The code: only 2 numbers get through the bottleneck'] :
          front < 5 ? ['Decoder: the input is rebuilt from those 2 numbers'] :
          ['Output: close to the input, but not identical', 'training makes the difference (the reconstruction error) as small as possible']);
      }
    };
  };

  /* ---------- Maths 13: entropy of three outcomes, as a dome over a triangle ---------- */
  S['entropy-3d'] = function () {
    var A = [-2.4, 0, 1.4], B = [2.4, 0, 1.4], Cc = [0, 0, -2.75], N = 16, H = 1.35;
    function ent(a, b, cc) { var s = 0; [a, b, cc].forEach(function (p) { if (p > 1e-9) s -= p * Math.log(p) / Math.LN2; }); return s; }
    function at(a, b, cc, lift) { return [a * A[0] + b * B[0] + cc * Cc[0], lift ? ent(a, b, cc) * H : 0, a * A[2] + b * B[2] + cc * Cc[2]]; }
    var tris = [];
    for (var i = 0; i < N; i++) for (var j = 0; j < N - i; j++) {
      var p = function (i, j) { return [i / N, j / N, (N - i - j) / N]; };
      tris.push([p(i, j), p(i + 1, j), p(i, j + 1)]);
      if (i + j < N - 1) tris.push([p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]);
    }
    return {
      aspect: 0.6, period: 14, still: 9, yaw: 0.3, pitch: 0.5,
      draw: function (c, t, P) {
        var C = P.col, grow = ease(seg(t, 1.5, 4)), items = [];
        P.poly([A, B, Cc], null, C.muted);
        tris.forEach(function (tr) {
          var q = tr.map(function (v) { var w = at(v[0], v[1], v[2], true); return [w[0], w[1] * grow, w[2]]; });
          var m = ent((tr[0][0] + tr[1][0] + tr[2][0]) / 3, (tr[0][1] + tr[1][1] + tr[2][1]) / 3, (tr[0][2] + tr[1][2] + tr[2][2]) / 3) / 1.585;
          items.push({ z: P.depth(q), fn: function () { P.poly(q, mix(C.blu, C.acc, m), rgba(C.surf, C.dark ? 0.2 : 0.5), C.dark ? 0.6 : 0.5); } });
        });
        paint(items);
        var u = t < 5 ? 0 : t < 9 ? ease(seg(t, 5, 9)) : 1 - ease(seg(t, 10.5, 13.5));
        var pa = lerp(0.98, 1 / 3, u), pb = lerp(0.01, 1 / 3, u), pc = 1 - pa - pb, w = at(pa, pb, pc, true), s = P.proj(w[0], w[1] * grow + 0.06, w[2]);
        if (t > 4.2) { P.line(at(pa, pb, pc, false), [w[0], w[1] * grow, w[2]], C.ink, 1.2, [3, 3]); P.ball(s[0], s[1], 7, C.ink); }
        var la = P.proj(A[0] - 0.3, 0, A[2] + 0.35), lb = P.proj(B[0] + 0.3, 0, B[2] + 0.35), lc = P.proj(Cc[0], 0, Cc[2] - 0.4);
        P.label('always A', [la[0], la[1]], C.muted, true); P.label('always B', [lb[0], lb[1]], C.muted, true); P.label('always C', [lc[0], lc[1]], C.muted, true);
        P.hud(t < 4.2 ? ['Every point of the triangle is one way to share probability between A, B and C', 'height = entropy of that distribution'] :
          ['P(A) = ' + pa.toFixed(2) + '   P(B) = ' + pb.toFixed(2) + '   P(C) = ' + pc.toFixed(2) + '   entropy = ' + ent(pa, pb, pc).toFixed(2) + ' bits',
           u < 0.05 ? 'near a corner: almost certain, so entropy is near 0' : u > 0.95 ? 'the centre: all three equally likely, entropy is at its maximum, log₂ 3 ≈ 1.58 bits' : 'moving towards the centre: more uncertainty, more entropy']);
      }
    };
  };

  /* ---------- 7.4: diffusion, a noise hill sharpening into the peaks of the data ---------- */
  S['diffusion-3d'] = function () {
    var peaks = [[-1.7, -0.9], [1.6, -0.6], [0.1, 1.6]], r = rng(41), pts = [], N = 22, R = 2.9, H = 1.9;
    function g() { return (r() + r() + r() + r() - 2) * 1.75; }
    for (var i = 0; i < 110; i++) pts.push({ k: i % 3, e: [g(), g()] });
    function dens(x, z, a, v, S) { var s = 0; for (var k = 0; k < 3; k++) { var dx = x - a * peaks[k][0], dz = z - a * peaks[k][1]; s += Math.exp(-(dx * dx + dz * dz) / (2 * v)); } return S * s; }
    return {
      aspect: 0.6, period: 14, still: 11, yaw: -0.5, pitch: 0.62,
      draw: function (c, t, P) {
        var C = P.col, u = ease(seg(t, 1.8, 9.5)), a = u, v = lerp(1.0, 0.09, u), S = lerp(0.3, 1.0, u), sd = Math.sqrt(v), items = [];
        for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) {
          var x0 = -R + 2 * R * i / N, x1 = -R + 2 * R * (i + 1) / N, z0 = -R + 2 * R * j / N, z1 = -R + 2 * R * (j + 1) / N;
          var q = [[x0, dens(x0, z0, a, v, S) * H, z0], [x1, dens(x1, z0, a, v, S) * H, z0], [x1, dens(x1, z1, a, v, S) * H, z1], [x0, dens(x0, z1, a, v, S) * H, z1]];
          (function (q, h) { items.push({ z: P.depth(q), fn: function () { P.poly(q, mix(C.blu, C.acc, clamp(h, 0, 1)), rgba(C.surf, C.dark ? 0.2 : 0.55), C.dark ? 0.55 : 0.45); } }); })(q, dens((x0 + x1) / 2, (z0 + z1) / 2, a, v, S));
        }
        pts.forEach(function (p) {
          var x = a * peaks[p.k][0] + sd * p.e[0], z = a * peaks[p.k][1] + sd * p.e[1];
          if (Math.abs(x) > R || Math.abs(z) > R) return;
          var s = P.proj(x, dens(x, z, a, v, S) * H + 0.05, z);
          items.push({ z: s[2] - 0.25, fn: function () { P.ball(s[0], s[1], 3.6 * s[3], C.ink); } });
        });
        paint(items);
        var stepNo = Math.round(lerp(1000, 0, u));
        P.hud(t < 1.8 ? ['Start: pure noise. One broad hill, and the samples are scattered over it', 'step 1000 of the reverse process'] :
          u < 1 ? ['Each step removes a little noise: step ' + stepNo, 'the landscape sharpens, and every sample moves uphill with it'] :
          ['Step 0: the samples have gathered on the three peaks of the data', 'nothing was copied: each one started as random noise']);
      }
    };
  };

  /* ---------- 8.2: value spreading backwards from the goal in a grid world ---------- */
  S['qvalues-3d'] = function () {
    var ROWS = 4, COLS = 5, GOAL = [0, 4], PIT = [1, 3], WALLS = ['1,1', '2,1'], START = [3, 0], G = 0.95, ACT = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    function is(p, q) { return p[0] === q[0] && p[1] === q[1]; }
    function mv(rw, cl, a) { var nr = rw + ACT[a][0], nc = cl + ACT[a][1]; if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || WALLS.indexOf(nr + ',' + nc) >= 0) return [rw, cl]; return [nr, nc]; }
    function qv(V, rw, cl, a) { var n = mv(rw, cl, a); if (is(n, GOAL)) return 10; if (is(n, PIT)) return -10; return -1 + G * V[n[0]][n[1]]; }
    var snaps = [], V = [], i, j;
    for (i = 0; i < ROWS; i++) { V.push([]); for (j = 0; j < COLS; j++) V[i].push(0); }
    snaps.push(V.map(function (x) { return x.slice(); }));
    for (var k = 0; k < 10; k++) {
      var W = V.map(function (x) { return x.slice(); });
      for (i = 0; i < ROWS; i++) for (j = 0; j < COLS; j++) {
        if (is([i, j], GOAL) || is([i, j], PIT) || WALLS.indexOf(i + ',' + j) >= 0) continue;
        W[i][j] = Math.max(qv(V, i, j, 0), qv(V, i, j, 1), qv(V, i, j, 2), qv(V, i, j, 3));
      }
      V = W; snaps.push(V.map(function (x) { return x.slice(); }));
    }
    var path = [START], cur = START;
    for (k = 0; k < 12 && !is(cur, GOAL); k++) { var best = 0, bv = -1e9; for (var a = 0; a < 4; a++) { var val = qv(V, cur[0], cur[1], a); if (val > bv) { bv = val; best = a; } } cur = mv(cur[0], cur[1], best); path.push(cur); }
    var s = 1.05, SW = 0.9;
    function cx(cl) { return (cl - (COLS - 1) / 2) * s; } function cz(rw) { return (rw - (ROWS - 1) / 2) * s; }
    return {
      aspect: 0.6, period: 1.5 + snaps.length * SW + 5, still: 1.5 + snaps.length * SW + 2, yaw: 2.55, pitch: 0.68, spin: 0.3,
      draw: function (c, t, P) {
        var C = P.col, f = clamp((t - 1.5) / SW, 0, snaps.length - 1), k0 = Math.floor(f), k1 = Math.min(k0 + 1, snaps.length - 1), fr = ease(f - k0), items = [];
        function box(x, z, h, col, alpha) {
          var w = s * 0.44, tp = [[x - w, h, z - w], [x + w, h, z - w], [x + w, h, z + w], [x - w, h, z + w]], bt = tp.map(function (v) { return [v[0], 0, v[2]]; });
          if (h > 0.02) for (var e = 0; e < 4; e++) (function (q) { items.push({ z: P.depth(q), fn: function () { P.poly(q, mix(col, C.ink, 0.25), rgba(C.surf, 0.5), alpha); } }); })([bt[e], bt[(e + 1) % 4], tp[(e + 1) % 4], tp[e]]);
          items.push({ z: P.depth(tp) - 0.02, fn: function () { P.poly(tp, col, rgba(C.surf, 0.6), alpha); } });
        }
        for (var i = 0; i < ROWS; i++) for (var j = 0; j < COLS; j++) {
          var x = cx(j), z = cz(i);
          if (WALLS.indexOf(i + ',' + j) >= 0) box(x, z, 0.5, C.muted, 1);
          else if (is([i, j], GOAL)) box(x, z, 1.25, C.grn, 1);
          else if (is([i, j], PIT)) box(x, z, 0.03, C.acc, 1);
          else { var v = lerp(snaps[k0][i][j], snaps[k1][i][j], fr), h = Math.pow(Math.max(0, v) / 10, 1.8) * 1.25; box(x, z, h, v > 0 ? mix(C.blu, C.grn, clamp(v / 10, 0, 1)) : C.line, 1); }
        }
        paint(items);
        var done = t > 1.5 + (snaps.length - 1) * SW + 0.4;
        if (done) for (var p = 0; p < path.length - 1; p++) {
          var A = path[p], B = path[p + 1], ha = Math.pow(Math.max(0, V[A[0]][A[1]]) / 10, 1.8) * 1.25, hb = is(B, GOAL) ? 1.25 : Math.pow(Math.max(0, V[B[0]][B[1]]) / 10, 1.8) * 1.25;
          P.arrow([cx(A[1]), ha + 0.08, cz(A[0])], [cx(B[1]), hb + 0.08, cz(B[0])], C.ink, 2.5);
        }
        var ls = P.proj(cx(START[1]), 0, cz(START[0]) + 0.85), lg = P.proj(cx(GOAL[1]), 1.5, cz(GOAL[0])), lp = P.proj(cx(PIT[1]), 0.3, cz(PIT[0]));
        P.label('start', [ls[0], ls[1]], C.ink, true); P.label('goal +10', [lg[0], lg[1]], C.grn, true); P.label('pit', [lp[0], lp[1]], C.acc, true);
        P.hud(t < 1.5 ? ['A grid world. Bar height will show the value of each square', 'at first the agent knows nothing: every value is zero'] :
          !done ? ['Sweep ' + k1 + ': each square takes its value from its best neighbour', 'value appears beside the goal and spreads backwards, one step per sweep'] :
          ['The values now rise all the way from the start to the goal', 'follow the arrows: always step to the more valuable square']);
      }
    };
  };

  /* ---------- 9.3: drift, the data moves while the decision boundary stays ---------- */
  S['drift-3d'] = function () {
    var M = 5, r = rng(77), months = [];
    function g() { return (r() + r() + r() + r() - 2) * 1.7; }
    for (var m = 0; m < M; m++) {
      var pts = [], wrong = 0, sh = 0.34 * m, rot = 0.16 * m;
      for (var i = 0; i < 34; i++) {
        var cls = i % 2, bx = (cls ? 0.85 : -0.85) + g() * 0.42, by = 0.25 + g() * 0.55;
        var x = bx * Math.cos(rot) - (by - 0.25) * Math.sin(rot) + sh * (cls ? 0.35 : 1), y = 0.25 + bx * Math.sin(rot) + (by - 0.25) * Math.cos(rot);
        var bad = (x > 0) !== (cls === 1); if (bad) wrong++;
        pts.push({ x: clamp(x, -1.9, 1.9), y: clamp(y, -0.9, 1.35), cls: cls, bad: bad });
      }
      months.push({ pts: pts, acc: 1 - wrong / 34, z: (m - (M - 1) / 2) * -1.15 });
    }
    return {
      aspect: 0.6, period: 2 + M * 1.4 + 4, still: 2 + M * 1.4 + 1, yaw: 0.62, pitch: 0.2, spin: 0.25,
      draw: function (c, t, P) {
        var C = P.col, items = [], shown = clamp((t - 1) / 1.4, 0, M), last = Math.min(M - 1, Math.floor(shown));
        months.forEach(function (mo, m) {
          var al = clamp(shown - m, 0, 1); if (al <= 0) return;
          var z = mo.z, fr = [[-2, -1, z], [2, -1, z], [2, 1.45, z], [-2, 1.45, z]];
          items.push({ z: P.depth(fr) + 0.05, fn: function () {
            c.globalAlpha = al; P.poly(fr, C.surf, C.line, C.dark ? 0.35 : 0.6);
            c.globalAlpha = al; P.line([0, -1, z], [0, 1.45, z], C.ink, 2, [5, 4]);
            var lb = P.proj(-2, 1.62 + (m % 2) * 0.3, z); c.fillStyle = C.muted; c.font = '600 11px system-ui, sans-serif'; c.textAlign = 'left';
            c.fillText('month ' + (m + 1) + ': ' + Math.round(mo.acc * 100) + '% correct', lb[0], lb[1]); c.globalAlpha = 1;
          } });
          mo.pts.forEach(function (p) {
            var s = P.proj(p.x, p.y, z);
            items.push({ z: s[2] - 0.02, fn: function () {
              c.globalAlpha = al; P.ball(s[0], s[1], 4.3 * s[3], p.cls ? C.acc : C.blu);
              if (p.bad) { c.strokeStyle = C.ink; c.lineWidth = 1.6; c.beginPath(); c.arc(s[0], s[1], 6.2 * s[3], 0, 6.2832); c.stroke(); }
              c.globalAlpha = 1;
            } });
          });
        });
        paint(items);
        P.hud(t < 1 ? ['A model learns one decision boundary from month 1 data (the dashed line)'] :
          shown < M ? ['Month ' + (last + 1) + ': ' + Math.round(months[last].acc * 100) + '% of points on the correct side', 'the boundary never moves, but the data keeps sliding and turning'] :
          ['Five months later: accuracy fell from ' + Math.round(months[0].acc * 100) + '% to ' + Math.round(months[M - 1].acc * 100) + '%', 'ringed points are on the wrong side. Nothing crashed: the model just stopped being right']);
      }
    };
  };

  /* shared: a box standing on the floor, added to a depth-sorted item list */
  function boxItems(items, P, C, x, z, w, h, col, alpha) {
    var tp = [[x - w, h, z - w], [x + w, h, z - w], [x + w, h, z + w], [x - w, h, z + w]], bt = tp.map(function (v) { return [v[0], 0, v[2]]; });
    if (h > 0.02) for (var e = 0; e < 4; e++) (function (q) { items.push({ z: P.depth(q), fn: function () { P.poly(q, mix(col, C.ink, 0.28), rgba(C.surf, 0.5), alpha); } }); })([bt[e], bt[(e + 1) % 4], tp[(e + 1) % 4], tp[e]]);
    items.push({ z: P.depth(tp) - 0.02, fn: function () { P.poly(tp, col, rgba(C.surf, 0.6), alpha); } });
  }
  function surfaceItems(items, P, C, f, N, R, H, colf, alpha) {
    for (var a = 0; a < N; a++) for (var b = 0; b < N; b++) {
      var x0 = -R + 2 * R * a / N, x1 = -R + 2 * R * (a + 1) / N, z0 = -R + 2 * R * b / N, z1 = -R + 2 * R * (b + 1) / N;
      var q = [[x0, f(x0, z0) * H, z0], [x1, f(x1, z0) * H, z0], [x1, f(x1, z1) * H, z1], [x0, f(x0, z1) * H, z1]];
      (function (q, v) { items.push({ z: P.depth(q), fn: function () { P.poly(q, colf(v), rgba(C.surf, C.dark ? 0.2 : 0.55), alpha); } }); })(q, f((x0 + x1) / 2, (z0 + z1) / 2));
    }
  }

  /* ---------- Maths 1: a function of two inputs is a surface ---------- */
  S['function-surface-3d'] = function () {
    var fs = [
      { n: 'f(x, y) = x + y', f: function (x, y) { return x + y; }, note: 'a flat, tilted sheet: each input adds the same amount everywhere' },
      { n: 'f(x, y) = x × y', f: function (x, y) { return x * y; }, note: 'a twisted sheet: the effect of x depends on y' },
      { n: 'f(x, y) = x² + y²', f: function (x, y) { return x * x + y * y - 3; }, note: 'a bowl: lowest in the middle, rising in every direction' }
    ], SEG = 4.5, px = 1.5, py = 1.0;
    return {
      aspect: 0.6, period: SEG * 3, still: 1.5, yaw: -0.65, pitch: 0.55,
      draw: function (c, t, P) {
        var C = P.col, k = Math.floor(t / SEG) % 3, u = ease(seg(t % SEG, SEG - 1.2, SEG)), A = fs[k].f, B = fs[(k + 1) % 3].f, items = [];
        function f(x, y) { return lerp(A(x, y), B(x, y), u) * 0.28; }
        surfaceItems(items, P, C, f, 18, 2.4, 1, function (v) { return mix(C.blu, C.acc, clamp(v / 1.6 + 0.5, 0, 1)); }, C.dark ? 0.6 : 0.5);
        paint(items);
        var top = [px, f(px, py), py], s = P.proj(top[0], top[1], top[2]);
        P.line([px, -1.9, py], top, C.ink, 1.4, [4, 3]); P.ball(s[0], s[1], 6.5, C.ink);
        P.label('x', P.proj(2.8, 0, 0), C.muted, true); P.label('y', P.proj(0, 0, 2.8), C.muted, true);
        P.hud([fs[k].n + '      at x = 1.5, y = 1: f = ' + A(px, py).toFixed(2).replace(/\.00$/, '') + (k === 2 ? '  (drawn 3 lower to fit)' : ''), 'two inputs give one output, the height. ' + fs[k].note]);
      }
    };
  };

  /* ---------- Maths 4: angle, cosine and the shadow of one vector on another ---------- */
  S['angle-projection-3d'] = function () {
    var b = [3.2, 0, 0.5], bl = Math.hypot(b[0], b[1], b[2]), bh = [b[0] / bl, b[1] / bl, b[2] / bl], n = [-0.12, 0.86, 0.5], nl, La = 2.6;
    var d = n[0] * bh[0] + n[1] * bh[1] + n[2] * bh[2]; n = [n[0] - d * bh[0], n[1] - d * bh[1], n[2] - d * bh[2]]; nl = Math.hypot(n[0], n[1], n[2]); n = [n[0] / nl, n[1] / nl, n[2] / nl];
    return {
      aspect: 0.58, period: 16, still: 3, yaw: -0.35, pitch: 0.32, spin: 0.3,
      draw: function (c, t, P) {
        var C = P.col, th = (82.5 + 67.5 * Math.sin((t / 16) * 6.2832 - 1.2)) * Math.PI / 180;
        var a = [La * (Math.cos(th) * bh[0] + Math.sin(th) * n[0]), La * (Math.cos(th) * bh[1] + Math.sin(th) * n[1]), La * (Math.cos(th) * bh[2] + Math.sin(th) * n[2])];
        var sh = La * Math.cos(th), p = [sh * bh[0], sh * bh[1], sh * bh[2]];
        P.poly([[-3.4, -0.02, -2.2], [3.6, -0.02, -2.2], [3.6, -0.02, 2.2], [-3.4, -0.02, 2.2]], null, C.line);
        P.line([-bh[0] * 3, -bh[1] * 3, -bh[2] * 3], [bh[0] * 3.6, bh[1] * 3.6, bh[2] * 3.6], C.line, 1, [3, 4]);
        P.line(a, p, C.muted, 1.4, [5, 4]);
        P.line([0, 0, 0], p, C.grn, 6);
        P.arrow([0, 0, 0], b, C.blu, 3); P.arrow([0, 0, 0], a, C.acc, 3);
        c.strokeStyle = C.ink; c.lineWidth = 1.2; c.beginPath();
        for (var i = 0; i <= 16; i++) { var w = th * i / 16, q = P.proj(0.7 * (Math.cos(w) * bh[0] + Math.sin(w) * n[0]), 0.7 * (Math.cos(w) * bh[1] + Math.sin(w) * n[1]), 0.7 * (Math.cos(w) * bh[2] + Math.sin(w) * n[2])); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }
        c.stroke();
        var la = P.proj(a[0] * 1.08, a[1] * 1.08 + 0.15, a[2] * 1.08), lb = P.proj(b[0] * 1.07, b[1], b[2] * 1.07), lp = P.proj(p[0] / 2, -0.32, p[2] / 2);
        P.label('a', [la[0], la[1]], C.acc, true); P.label('b', [lb[0] + 6, lb[1] + 4], C.blu, true); P.label('shadow of a on b', [lp[0], lp[1] + 6], C.grn, true);
        var deg = th * 180 / Math.PI;
        P.hud(['angle = ' + deg.toFixed(0) + '°    cos = ' + Math.cos(th).toFixed(2) + '    shadow length = |a| × cos = ' + sh.toFixed(2),
          deg < 80 ? 'small angle: the vectors point the same way, cos is near 1, and the shadow is long' : deg < 100 ? 'near 90°: the vectors are unrelated, cos is near 0, and the shadow vanishes' : 'past 90°: they point opposite ways, cos is negative, and the shadow falls behind']);
      }
    };
  };

  /* ---------- Maths 8: two dice, 36 equally likely outcomes ---------- */
  S['dice-joint-3d'] = function () {
    var s = 0.72;
    return {
      aspect: 0.6, period: 2 + 11 * 1.3 + 1, still: 2 + 5 * 1.3 + 0.6, yaw: -0.6, pitch: 0.7, spin: 0.35,
      draw: function (c, t, P) {
        var C = P.col, items = [], grow = ease(seg(t, 0.3, 1.5)), sum = t < 2 ? 0 : 2 + Math.min(10, Math.floor((t - 2) / 1.3)), cnt = 0;
        for (var i = 1; i <= 6; i++) for (var j = 1; j <= 6; j++) {
          var hit = i + j === sum; if (hit) cnt++;
          boxItems(items, P, C, (i - 3.5) * s, (j - 3.5) * s, s * 0.42, (hit ? 1.25 : 0.42) * grow, hit ? C.acc : C.blu, hit || !sum ? 1 : 0.55);
        }
        paint(items);
        for (i = 1; i <= 6; i++) {
          var a = P.proj((i - 3.5) * s, 0, 3.4 * s), b = P.proj(-3.5 * s - 0.3, 0, (i - 3.5) * s);
          P.label(String(i), [a[0], a[1] + 12], C.muted, true); P.label(String(i), [b[0] - 6, b[1] + 4], C.muted, true);
        }
        var l1 = P.proj(0, 0, 4.4 * s), l2 = P.proj(-4.6 * s, 0, 0);
        P.label('first die', [l1[0], l1[1] + 14], C.muted); P.label('second die', [l2[0] - 22, l2[1]], C.muted);
        P.hud(!sum ? ['Two dice: 6 × 6 = 36 outcomes, each equally likely (1/36)', 'every bar has the same height'] :
          ['Sum = ' + sum + ': ' + cnt + ' of the 36 outcomes, so P = ' + cnt + '/36 = ' + (cnt / 36).toFixed(3), sum === 7 ? '7 is the most likely sum: it has the longest diagonal' : 'the outcomes with this sum lie along one diagonal']);
      }
    };
  };

  /* ---------- Maths 9: the two-variable normal distribution and correlation ---------- */
  S['gaussian-3d'] = function () {
    var r = rng(8), pts = [];
    function g() { return (r() + r() + r() + r() + r() + r() - 3) * 1.41; }
    for (var i = 0; i < 90; i++) pts.push([g(), g()]);
    return {
      aspect: 0.6, period: 15, still: 7.5, yaw: -0.7, pitch: 0.62,
      draw: function (c, t, P) {
        var C = P.col, rho = t < 3 ? 0 : t < 5 ? lerp(0, 0.85, ease(seg(t, 3, 5))) : t < 9 ? 0.85 : t < 11.5 ? lerp(0.85, -0.85, ease(seg(t, 9, 11.5))) : -0.85, k = Math.sqrt(1 - rho * rho), items = [];
        function f(x, z) { return Math.exp(-(x * x - 2 * rho * x * z + z * z) / (2 * k * k * 1.15)); }
        surfaceItems(items, P, C, f, 22, 2.8, 1.5, function (v) { return mix(C.blu, C.acc, clamp(v, 0, 1)); }, C.dark ? 0.55 : 0.45);
        pts.forEach(function (p) {
          var x = p[0] * 1.07, z = (rho * p[0] + k * p[1]) * 1.07; if (Math.abs(x) > 2.8 || Math.abs(z) > 2.8) return;
          var s = P.proj(x, 0.01, z); items.push({ z: s[2] + 0.4, fn: function () { P.dot(s[0], s[1], 2.4 * s[3], C.ink); } });
        });
        paint(items);
        P.label('x', P.proj(3.2, 0, 0), C.muted, true); P.label('y', P.proj(0, 0, 3.2), C.muted, true);
        P.hud(['correlation ρ = ' + rho.toFixed(2) + '    height = how likely each pair (x, y) is; dots = 90 samples',
          Math.abs(rho) < 0.1 ? 'no correlation: a round hill. Knowing x tells you nothing about y' : rho > 0 ? 'positive correlation: the hill stretches along a rising line. Large x tends to come with large y' : 'negative correlation: the ridge runs the other way. Large x tends to come with small y']);
      }
    };
  };

  /* ---------- Maths 10: two valleys, where you end depends on where you start ---------- */
  S['two-valleys-3d'] = function () {
    function f(x, z) { return 0.12 * Math.pow(x * x - 3, 2) + 0.25 * z * z + 0.2 * x; }
    function sim(x, z) { var out = [[x, z]]; for (var i = 0; i < 70; i++) { x -= 0.07 * (0.48 * x * (x * x - 3) + 0.2); z -= 0.07 * 0.5 * z; out.push([x, z]); } return out; }
    var paths = [sim(-0.22, 2.1), sim(0.22, 2.1)], cols = ['grn', 'acc'], STEP = 0.11, T0 = 1.5, H = 0.55;
    return {
      aspect: 0.6, period: T0 + 70 * STEP + 4, still: T0 + 70 * STEP + 1, yaw: 0.25, pitch: 0.62, spin: 0.3,
      draw: function (c, t, P) {
        var C = P.col, items = [], u = clamp((t - T0) / STEP, 0, 70), k = Math.floor(u), fr = u - k;
        surfaceItems(items, P, C, function (x, z) { return Math.min(f(x, z), 3.4); }, 22, 2.5, H, function (v) { return mix(C.blu, C.pur, clamp(v / 3, 0, 1)); }, C.dark ? 0.5 : 0.4);
        paint(items);
        paths.forEach(function (path, pi) {
          c.strokeStyle = C[cols[pi]]; c.lineWidth = 2.2; c.beginPath();
          for (var j = 0; j <= k; j++) { var q = P.proj(path[j][0], f(path[j][0], path[j][1]) * H + 0.05, path[j][1]); if (j) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }
          var a = path[k], b = path[Math.min(k + 1, 70)], x = lerp(a[0], b[0], fr), z = lerp(a[1], b[1], fr), s = P.proj(x, f(x, z) * H + 0.05, z);
          c.lineTo(s[0], s[1]); c.stroke(); P.ball(s[0], s[1], 7, C[cols[pi]]);
        });
        var gl = P.proj(-1.78, f(-1.78, 0) * H - 0.45, 0.3), ll = P.proj(1.68, f(1.68, 0) * H - 0.45, 0.3);
        P.label('deepest valley (global minimum)', [gl[0], gl[1] + 14], C.grn, true); P.label('shallower valley (local minimum)', [ll[0], ll[1] + 14], C.acc, true);
        P.hud(t < T0 ? ['A loss with two valleys. Two balls start almost side by side, either side of a ridge'] :
          ['Both follow the gradient downhill, and end in different valleys', 'gradient descent only sees the local slope: it cannot know a deeper valley exists']);
      }
    };
  };

  /* ---------- Maths 12: sample means crowd together as the sample grows ---------- */
  S['sampling-3d'] = function () {
    var r = rng(21), ns = [4, 16, 64], rows = [], B = 30, R = 3.3;
    function expo() { return -Math.log(1 - r() * 0.9999); }
    ns.forEach(function (n) {
      var h = [], i, sd = 0, m = 0, vals = [];
      for (i = 0; i < B; i++) h.push(0);
      for (i = 0; i < 600; i++) { var s = 0; for (var j = 0; j < n; j++) s += expo(); s /= n; vals.push(s); m += s; var b = Math.floor(((s - 1) * 2.3 + R) / (2 * R) * B); if (b >= 0 && b < B) h[b]++; }
      m /= 600; vals.forEach(function (v) { sd += (v - m) * (v - m); }); sd = Math.sqrt(sd / 600);
      var mx = Math.max.apply(null, h); rows.push({ n: n, h: h.map(function (v) { return v / mx; }), sd: sd });
    });
    return {
      aspect: 0.6, period: 14, still: 10, yaw: -0.42, pitch: 0.3, spin: 0.3,
      draw: function (c, t, P) {
        var C = P.col, items = [], cols = [C.acc, C.pur, C.blu];
        rows.forEach(function (row, ri) {
          var z = (1 - ri) * 2.0, grow = ease(seg(t, 1 + ri * 2.6, 3 + ri * 2.6)), w = 2 * R / B;
          P.line([-R, 0, z], [R, 0, z], C.line, 1);
          row.h.forEach(function (v, b) {
            if (!v || !grow) return;
            var x0 = -R + b * w, q = [[x0, 0, z], [x0 + w * 0.92, 0, z], [x0 + w * 0.92, v * 2.3 * grow, z], [x0, v * 2.3 * grow, z]];
            items.push({ z: P.depth(q), fn: function () { P.poly(q, cols[ri], rgba(C.surf, 0.6), 0.9); } });
          });
          var lp = P.proj(-R - 0.25, 0.25, z);
          items.push({ z: -99, fn: function () { c.globalAlpha = grow ? 1 : 0.35; c.fillStyle = cols[ri]; c.font = '700 12px system-ui, sans-serif'; c.textAlign = 'right'; c.fillText('samples of ' + row.n, lp[0], lp[1]); c.fillStyle = C.muted; c.font = '500 11px system-ui, sans-serif'; if (grow >= 1) c.fillText('spread ' + row.sd.toFixed(2), lp[0], lp[1] + 14); c.globalAlpha = 1; } });
        });
        paint(items);
        P.line([0, 0, 2.7], [0, 0, -2.7], C.ink, 1.3, [5, 4]);
        var tm = P.proj(0, 0, 3.0); P.label('true mean', [tm[0], tm[1] + 14], C.ink, true);
        P.hud(t < 9 ? ['Each bar chart: the means of 600 samples drawn from the same population', 'bigger samples give means that sit closer to the true mean'] :
          ['Samples of 4, 16 and 64: each time the sample is 4 times larger, the spread halves', 'that is the standard error rule: spread = s ÷ √n']);
      }
    };
  };

  /* ---------- Maths 7: a partial derivative is the slope of a slice ---------- */
  S['slice-3d'] = function () {
    function f(x, z) { return 0.16 * x * x + 0.1 * z * z + 0.22 * Math.sin(1.3 * x) * Math.cos(0.8 * z) + 0.25; }
    function fx(x, z) { return 0.32 * x + 0.22 * 1.3 * Math.cos(1.3 * x) * Math.cos(0.8 * z); }
    var R = 2.5, H = 1.1;
    return {
      aspect: 0.6, period: 16, still: 6, yaw: -0.55, pitch: 0.5, spin: 0.25,
      draw: function (c, t, P) {
        var C = P.col, items = [], z0 = 1.6 * Math.sin(t / 16 * 6.2832), x0 = 1.1 + 0.9 * Math.sin(t / 16 * 6.2832 * 2 + 1), show = seg(t, 0.8, 1.8);
        surfaceItems(items, P, C, f, 20, R, H, function (v) { return mix(C.blu, C.pur, clamp(v / 1.8, 0, 1)); }, C.dark ? 0.42 : 0.32);
        paint(items);
        c.globalAlpha = show;
        P.poly([[-R, 0, z0], [R, 0, z0], [R, 1.9, z0], [-R, 1.9, z0]], C.acc, C.acc, 0.1);
        c.strokeStyle = C.acc; c.lineWidth = 3; c.beginPath();
        for (var i = 0; i <= 40; i++) { var x = -R + 2 * R * i / 40, q = P.proj(x, f(x, z0) * H + 0.02, z0); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }
        c.stroke();
        var m = fx(x0, z0), y0 = f(x0, z0) * H, d = 0.9;
        P.line([x0 - d, y0 - m * H * d + 0.02, z0], [x0 + d, y0 + m * H * d + 0.02, z0], C.ink, 2.4);
        var s = P.proj(x0, y0 + 0.02, z0); P.ball(s[0], s[1], 6.5, C.ink);
        c.globalAlpha = 1;
        P.label('x', P.proj(R + 0.4, 0, 0), C.muted, true); P.label('y', P.proj(0, 0, R + 0.4), C.muted, true);
        P.hud(['Hold y fixed at ' + z0.toFixed(2) + ': the orange cut through the surface is an ordinary curve',
          'its slope at the black point is the partial derivative ∂f/∂x = ' + m.toFixed(2) + '   (black line = tangent)']);
      }
    };
  };

  /* ---------- Maths 6: slope zero can be a bottom, a top or a saddle ---------- */
  S['flat-points-3d'] = function () {
    var fs = [
      { n: 'A valley bottom (minimum)', f: function (x, y) { return 0.32 * (x * x + y * y); }, note: 'every direction leads up' },
      { n: 'A hilltop (maximum)', f: function (x, y) { return 2.0 - 0.32 * (x * x + y * y); }, note: 'every direction leads down' },
      { n: 'A saddle', f: function (x, y) { return 1.0 + 0.32 * (x * x - y * y); }, note: 'up one way, down the other: neither top nor bottom' }
    ], SEG = 4.5;
    return {
      aspect: 0.6, period: SEG * 3, still: 1.5, yaw: -0.6, pitch: 0.5,
      draw: function (c, t, P) {
        var C = P.col, k = Math.floor(t / SEG) % 3, u = ease(seg(t % SEG, SEG - 1.2, SEG)), A = fs[k].f, B = fs[(k + 1) % 3].f, items = [];
        function f(x, y) { return lerp(A(x, y), B(x, y), u); }
        surfaceItems(items, P, C, f, 18, 2.2, 0.8, function (v) { return mix(C.blu, C.acc, clamp(v / 2, 0, 1)); }, C.dark ? 0.6 : 0.5);
        var h = f(0, 0) * 0.8 + 0.015, pl = [[-0.9, h, -0.9], [0.9, h, -0.9], [0.9, h, 0.9], [-0.9, h, 0.9]];
        items.push({ z: P.depth(pl) - 0.6, fn: function () { P.poly(pl, C.ink, C.ink, 0.16); var s = P.proj(0, h, 0); P.ball(s[0], s[1], 6, C.ink); } });
        paint(items);
        P.hud([fs[k].n + ': the slope is zero at the black point', 'grey square = the flat tangent plane.  ' + fs[k].note]);
      }
    };
  };

  /* ---------- 7.3: a GAN, fakes drifting onto the real data while the critic's surface flattens ---------- */
  S['gan-3d'] = function () {
    var A = [-1.5, -0.9], B = [1.4, 1.1], S0 = [0.9, -2.0], r = rng(21), real = [], fake = [], i;
    function g() { return (r() + r() + r() + r() - 2) * 0.87; }
    for (i = 0; i < 40; i++) { var m = i % 2 ? A : B; real.push([m[0] + g() * 0.9, m[1] + g() * 0.9]); }
    for (i = 0; i < 40; i++) { var m2 = i % 2 ? A : B; fake.push({ s: [S0[0] + g() * 0.6, S0[1] + g() * 0.6], e: [m2[0] + g() * 0.9, m2[1] + g() * 0.9], d: r() * 0.2 }); }
    function bump(x, z, cx, cz, s) { return Math.exp(-((x - cx) * (x - cx) + (z - cz) * (z - cz)) / (2 * s * s)); }
    var H = 1.3;
    return {
      aspect: 0.6, period: 15, still: 6.5, yaw: -0.5, pitch: 0.66,
      draw: function (c, t, P) {
        var C = P.col, u = ease(seg(t, 2.5, 10.5)), items = [];
        var fa = [lerp(S0[0], A[0], u), lerp(S0[1], A[1], u)], fb = [lerp(S0[0], B[0], u), lerp(S0[1], B[1], u)], fs = lerp(0.32, 0.47, u), k = 0.2209 / (fs * fs);
        // the discriminator's best possible score at each place: real density / (real + fake density)
        function D(x, z) { var pr = bump(x, z, A[0], A[1], 0.47) + bump(x, z, B[0], B[1], 0.47), pf = (bump(x, z, fa[0], fa[1], fs) + bump(x, z, fb[0], fb[1], fs)) * k; return (pr + 0.02) / (pr + pf + 0.04); }
        surfaceItems(items, P, C, D, 20, 3, H, function (v) { return mix(C.acc, C.blu, clamp(v, 0, 1)); }, C.dark ? 0.5 : 0.4);
        real.forEach(function (p) { var s = P.proj(p[0], D(p[0], p[1]) * H + 0.06, p[1]); items.push({ z: s[2] - 0.3, fn: function () { P.ball(s[0], s[1], 4.2 * s[3], C.blu); } }); });
        fake.forEach(function (f) {
          var w = ease(clamp(u * 1.2 - f.d, 0, 1)), x = lerp(f.s[0], f.e[0], w), z = lerp(f.s[1], f.e[1], w), s = P.proj(x, D(x, z) * H + 0.06, z);
          items.push({ z: s[2] - 0.3, fn: function () { P.ball(s[0], s[1], 4.2 * s[3], C.acc); } });
        });
        paint(items);
        P.hud(t < 2.5 ? ['Blue: real data.  Orange: the generator\'s first fakes', 'surface height = the discriminator\'s score. High means "this looks real"'] :
          u < 0.98 ? ['The generator follows the discriminator\'s slope uphill', 'so the fakes drift towards the places scored as real'] :
          ['The fakes now sit on the real data, and the surface is flat at 0.5', 'the discriminator can no longer tell them apart: it can only guess']);
      }
    };
  };

  /* ---------- 7.2: a VAE's latent space, gaps closing so that every point decodes to something ---------- */
  S['latent-3d'] = function () {
    var r = rng(5), cls = [{ a: 1.57, col: 'blu', n: 'digit 0' }, { a: 3.67, col: 'grn', n: 'digit 1' }, { a: 5.76, col: 'pur', n: 'digit 7' }], pts = [], H = 1.25;
    function g() { return (r() + r() + r() + r() - 2) * 1.73; }
    cls.forEach(function (k, ci) { for (var i = 0; i < 16; i++) pts.push({ ci: ci, o: [g(), g()] }); });
    var probe = [0.15, -0.35];
    return {
      aspect: 0.6, period: 16, still: 12, yaw: 0.35, pitch: 0.66,
      draw: function (c, t, P) {
        var C = P.col, u = ease(seg(t, 3.5, 7.5)), R = lerp(2.25, 0.95, u), sg = lerp(0.24, 0.62, u), items = [];
        var cen = cls.map(function (k) { return [Math.cos(k.a) * R, Math.sin(k.a) * R]; });
        function f(x, z) { var v = 0; cen.forEach(function (m) { v += Math.exp(-((x - m[0]) * (x - m[0]) + (z - m[1]) * (z - m[1])) / (2 * sg * sg)); }); return Math.min(1, v) * lerp(1, 0.8, u); }
        surfaceItems(items, P, C, f, 22, 3, H, function (v) { return mix(C.line, C.acc, clamp(v * 1.15, 0, 1)); }, C.dark ? 0.55 : 0.5);
        pts.forEach(function (p) {
          var x = cen[p.ci][0] + p.o[0] * sg * 0.75, z = cen[p.ci][1] + p.o[1] * sg * 0.75, s = P.proj(x, f(x, z) * H + 0.05, z);
          items.push({ z: s[2] - 0.3, fn: function () { P.ball(s[0], s[1], 3.8 * s[3], C[cls[p.ci].col]); } });
        });
        paint(items);
        cls.forEach(function (k, ci) { var p = P.proj(cen[ci][0], f(cen[ci][0], cen[ci][1]) * H + 0.45, cen[ci][1]); P.label(k.n, [p[0], p[1]], C[k.col], true); });
        if (t < 9) {
          var hp = f(probe[0], probe[1]), s0 = P.proj(probe[0], hp * H + 0.08, probe[1]);
          c.strokeStyle = C.ink; c.lineWidth = 2.5; c.beginPath(); c.moveTo(s0[0] - 6, s0[1] - 6); c.lineTo(s0[0] + 6, s0[1] + 6); c.moveTo(s0[0] + 6, s0[1] - 6); c.lineTo(s0[0] - 6, s0[1] + 6); c.stroke();
          P.label(hp < 0.25 ? 'a random point: nothing here' : 'the same point: now it decodes', [s0[0], s0[1] + 24], C.ink, true);
        } else {
          var w = ease(seg(t, 9.5, 14)), x = lerp(cen[0][0], cen[1][0], w), z = lerp(cen[0][1], cen[1][1], w), s1 = P.proj(x, f(x, z) * H + 0.1, z);
          P.line([cen[0][0], f(cen[0][0], cen[0][1]) * H + 0.1, cen[0][1]], [cen[1][0], f(cen[1][0], cen[1][1]) * H + 0.1, cen[1][1]], C.ink, 1.2, [4, 4]);
          P.ball(s1[0], s1[1], 7, C.ink);
          P.label(w < 0.2 ? 'decodes to a 0' : w > 0.8 ? 'decodes to a 1' : 'decodes to a blend', [s1[0], s1[1] - 14], C.ink, true);
        }
        P.hud(t < 3.5 ? ['A plain autoencoder: the codes sit in separate islands', 'between the islands the decoder has seen nothing, so a random point is useless'] :
          t < 9 ? ['The VAE: each code becomes a small cloud, and all are pulled to the centre', 'the gaps close. Now any point near the centre decodes to something sensible'] :
          ['A smooth space: walk from one code to another', 'every point on the way decodes to an in-between image']);
      }
    };
  };

  /* ---------- 6.4: attention, one word looking at the others, two heads ---------- */
  S['attention-3d'] = function () {
    var tok = ['The', 'cat', 'sat', 'because', 'it', 'was', 'tired'], n = tok.length, Q = [4, 6, 2];
    // illustrative weights (each row sums to 1): head 1 looks for what the word refers to, head 2 looks at the previous word
    var H1 = { 4: [0.03, 0.62, 0.05, 0.04, 0.12, 0.04, 0.10], 6: [0.02, 0.45, 0.03, 0.03, 0.30, 0.05, 0.12], 2: [0.05, 0.60, 0.20, 0.03, 0.04, 0.03, 0.05] };
    function h2(q) { var w = []; for (var j = 0; j < n; j++) w.push(j === q - 1 ? 0.7 : j === q ? 0.15 : 0.03); return w; }
    var heads = [{ z: -0.95, col: 'acc', w: function (q) { return H1[q]; } }, { z: 0.95, col: 'blu', w: h2 }], SL = 3.4;
    function xs(j) { return (j - (n - 1) / 2) * 1.12; }
    var Y0 = -0.75;
    return {
      aspect: 0.58, period: SL * 3 + 0.01, still: 1.6, yaw: -0.3, pitch: 0.5, sway: 0.2,
      draw: function (c, t, P) {
        var C = P.col, k = Math.min(2, Math.floor(t / SL)), q = Q[k], q0 = Q[(k + 2) % 3], f = t < SL ? 1 : ease(seg(t - k * SL, 0, 0.7)), items = [], arcs = [];
        heads.forEach(function (hd) {
          var wa = hd.w(q0), wb = hd.w(q);
          for (var j = 0; j < n; j++) {
            var w = lerp(wa[j], wb[j], f);
            (function (x, z, h, col, al) { var w2 = 0.22, tp = [[x - w2, Y0 + h, z - w2], [x + w2, Y0 + h, z - w2], [x + w2, Y0 + h, z + w2], [x - w2, Y0 + h, z + w2]], bt = tp.map(function (v) { return [v[0], Y0, v[2]]; });
              for (var e = 0; e < 4; e++) (function (q) { items.push({ z: P.depth(q), fn: function () { P.poly(q, mix(col, C.ink, 0.28), rgba(C.surf, 0.5), al); } }); })([bt[e], bt[(e + 1) % 4], tp[(e + 1) % 4], tp[e]]);
              items.push({ z: P.depth(tp) - 0.02, fn: function () { P.poly(tp, col, rgba(C.surf, 0.6), al); } });
            })(xs(j), hd.z, 0.03 + w * 2.1, C[hd.col], 0.3 + 0.7 * clamp(w * 2.2, 0, 1));
            arcs.push({ hd: hd, j: j, w: w });
          }
        });
        paint(items);
        arcs.forEach(function (a) {
          if (a.w < 0.04 || a.j === q) return;
          var x0 = xs(q), x1 = xs(a.j), hgt = 0.7 + 0.22 * Math.abs(x1 - x0);
          c.strokeStyle = C[a.hd.col]; c.globalAlpha = 0.25 + 0.75 * clamp(a.w * 1.6, 0, 1) * f; c.lineWidth = 0.6 + a.w * 7; c.beginPath();
          for (var s = 0; s <= 16; s++) { var v = s / 16, p = P.proj(lerp(x0, x1, v), Y0 + 0.05 + 4 * hgt * v * (1 - v) + (0.03 + a.w * 2.1) * v, a.hd.z); if (s === 0) c.moveTo(p[0], p[1]); else c.lineTo(p[0], p[1]); }
          c.stroke(); c.globalAlpha = 1;
        });
        heads.forEach(function (hd, hi) {
          for (var j = 0; j < n; j++) {
            var p = P.proj(xs(j), Y0, hd.z + 0.55); c.font = (j === q ? '700 ' : '500 ') + (P.W < 420 ? '9.5px' : '12px') + ' system-ui, sans-serif'; c.textAlign = 'center'; c.fillStyle = j === q ? C.ink : C.text; c.fillText(tok[j], p[0], p[1] + 4);
          }
          var m = P.proj(xs(q), Y0 + 0.05, hd.z); P.ball(m[0], m[1], 5.5 * m[3], C.ink);
          var l = P.proj(xs(0) - 0.95, Y0 + 0.1, hd.z); P.label(hi === 0 ? 'head 1' : 'head 2', [Math.max(24, l[0]), l[1]], C[hd.col], true);
        });
        P.hud(['The word "' + tok[q] + '" is looking.  Bar height = how much attention it pays to each word',
          'head 1 (orange) finds what the word refers to;  head 2 (blue) looks at the word before it']);
      }
    };
  };

  /* ---------- 4.12: gradient boosting, a surface built from small steps ---------- */
  S['boosting-3d'] = function () {
    var G = 14, R = 2.6, cell = 2 * R / G, T = [], F = [], snaps = [], errs = [], i, j, LR = 0.5, H = 0.62;
    function ctr(i) { return -R + (i + 0.5) * cell; }
    var sum = 0;
    for (i = 0; i < G; i++) { T.push([]); for (j = 0; j < G; j++) { var v = 0.9 * Math.sin(1.3 * ctr(i)) + 0.6 * Math.cos(1.1 * ctr(j)) + 1.7; T[i].push(v); sum += v; } }
    for (i = 0; i < G; i++) { F.push([]); for (j = 0; j < G; j++) F[i].push(sum / (G * G)); }
    function snap() { var e = 0; snaps.push(F.map(function (x) { return x.slice(); })); for (var a = 0; a < G; a++) for (var b = 0; b < G; b++) e += (T[a][b] - F[a][b]) * (T[a][b] - F[a][b]); errs.push(Math.sqrt(e / (G * G))); }
    snap();
    for (var k = 0; k < 16; k++) {
      // one depth-1 tree: the single cut (on x or on z) that best explains what is still wrong
      var best = null;
      for (var ax = 0; ax < 2; ax++) for (var th = 1; th < G; th++) {
        var sl = 0, sr = 0, nl = 0, nr = 0;
        for (i = 0; i < G; i++) for (j = 0; j < G; j++) { var res = T[i][j] - F[i][j]; if ((ax ? j : i) < th) { sl += res; nl++; } else { sr += res; nr++; } }
        var gain = sl * sl / nl + sr * sr / nr;
        if (!best || gain > best.gain) best = { gain: gain, ax: ax, th: th, l: sl / nl, r: sr / nr };
      }
      for (i = 0; i < G; i++) for (j = 0; j < G; j++) F[i][j] += LR * ((best.ax ? j : i) < best.th ? best.l : best.r);
      snap();
    }
    var SW = 0.75, T0 = 1.8;
    return {
      aspect: 0.6, period: T0 + snaps.length * SW + 3.5, still: T0 + snaps.length * SW + 1, yaw: -0.62, pitch: 0.62,
      draw: function (c, t, P) {
        var C = P.col, f = clamp((t - T0) / SW, 0, snaps.length - 1), k0 = Math.floor(f), k1 = Math.min(k0 + 1, snaps.length - 1), fr = ease(f - k0), items = [];
        for (var i = 0; i < G; i++) for (var j = 0; j < G; j++) {
          var h = lerp(snaps[k0][i][j], snaps[k1][i][j], fr);
          boxItems(items, P, C, ctr(i), ctr(j), cell * 0.47, h * H, mix(C.blu, C.acc, clamp((h - 0.4) / 2.6, 0, 1)), 0.92);
        }
        paint(items);
        for (i = 0; i < G; i++) for (j = 0; j < G; j++) { var s = P.proj(ctr(i), T[i][j] * H + 0.03, ctr(j)); P.dot(s[0], s[1], 1.9 * s[3], C.ink); }
        var kk = fr > 0.5 ? k1 : k0;
        P.hud(t < T0 ? ['Start: predict the average everywhere.  Error ' + errs[0].toFixed(2), 'the dots are the true values the model is trying to reach'] :
          ['After ' + kk + ' small tree' + (kk === 1 ? '' : 's') + ':  error ' + errs[kk].toFixed(2), 'each tree makes one cut and adds a step where the model was too low or too high']);
      }
    };
  };

  /* ---------- 4.14: imbalanced data, sliding the decision threshold ---------- */
  S['threshold-3d'] = function () {
    function erf(x) { var s = x < 0 ? -1 : 1; x = Math.abs(x); var u = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * u - 1.453152027) * u) + 1.421413741) * u - 0.284496736) * u + 0.254829592) * u * Math.exp(-x * x)); }
    function cdf(x, m, s) { return 0.5 * (1 + erf((x - m) / (s * 1.41421356))); }
    var NN = 900, NP = 100, MN = -0.9, SN = 0.75, MP = 0.9, SP = 0.8, B = 26, X0 = -3.25, BW = 0.25, neg = [], pos = [], i, top = 0;
    for (i = 0; i < B; i++) { var a = X0 + i * BW; neg.push(NN * (cdf(a + BW, MN, SN) - cdf(a, MN, SN))); pos.push(NP * (cdf(a + BW, MP, SP) - cdf(a, MP, SP))); top = Math.max(top, neg[i]); }
    return {
      aspect: 0.58, period: 15, still: 9, yaw: -0.3, pitch: 0.42, sway: 0.18,
      draw: function (c, t, P) {
        var C = P.col, thr = t < 3 ? 1.5 : lerp(1.5, -0.25, ease(seg(t, 3, 11))), items = [], K = 2.0 / top;
        for (var i = 0; i < B; i++) {
          var x = X0 + (i + 0.5) * BW, yes = x > thr;
          if (neg[i] > 0.4) boxItems(items, P, C, x, 0.5, BW * 0.46, neg[i] * K, yes ? C.text : C.blu, 0.95);
          if (pos[i] > 0.4) boxItems(items, P, C, x, -0.5, BW * 0.46, pos[i] * K * 4, yes ? C.acc : mix(C.acc, C.surf, 0.6), 0.95);
        }
        var wall = [[thr, 0, -1.5], [thr, 2.2, -1.5], [thr, 2.2, 1.5], [thr, 0, 1.5]];
        items.push({ z: P.depth(wall), fn: function () { P.poly(wall, C.ink, C.ink, 0.13); } });
        paint(items);
        var tp = NP * (1 - cdf(thr, MP, SP)), fp = NN * (1 - cdf(thr, MN, SN)), rec = tp / NP, pre = tp / (tp + fp), acc = (tp + NN - fp) / (NN + NP);
        var w = P.proj(thr, 2.38, 0); P.label('threshold', [w[0], w[1]], C.ink, true);
        var y = P.proj(thr + 0.95, 2.0, 0); P.label('predict "yes" →', [y[0], y[1]], C.muted);
        var ln = P.proj(-2.3, neg[4] * K + 1.2, 0.5); P.label('900 negatives', [ln[0], ln[1]], C.blu, true);
        var lp = P.proj(2.6, 1.0, -0.5); P.label('100 positives', [lp[0], lp[1]], C.acc, true);
        P.hud(['recall ' + Math.round(rec * 100) + '%   precision ' + Math.round(pre * 100) + '%   accuracy ' + Math.round(acc * 100) + '%',
          t < 3 ? 'high threshold: few false alarms, but most positives are missed (pale bars)' :
          'lower threshold: more positives caught, more false alarms (grey)']);
      }
    };
  };

  /* ---------- 5.11: a signal passing through 30 layers with three choices of starting weights ---------- */
  S['signal-3d'] = function () {
    // spread of the activations after each of 30 ReLU layers, from the lesson's own code (256 neurons per layer)
    var D = [
      [0.281, 0.0959, 0.0343, 0.0115, 0.0041, 0.00158, 0.000508, 0.000164, 6.01e-05, 2.04e-05, 6.84e-06, 2.3e-06, 8.26e-07, 2.88e-07, 8.81e-08, 3.04e-08, 1.08e-08, 3.7e-09, 1.27e-09, 4.53e-10, 1.46e-10, 5.01e-11, 1.58e-11, 5.49e-12, 1.91e-12, 7.17e-13, 2.85e-13, 9.38e-14, 2.96e-14, 1.02e-14],
      [0.821, 0.805, 0.812, 0.813, 0.837, 0.792, 0.76, 0.715, 0.718, 0.677, 0.736, 0.8, 0.869, 1.01, 1, 0.969, 0.956, 0.975, 0.924, 0.915, 1.03, 1.07, 0.963, 0.921, 0.931, 0.856, 0.782, 0.807, 0.847, 0.904],
      [1.4, 2.44, 4.01, 7, 11.7, 19.7, 33.3, 54.3, 89.2, 146, 257, 453, 780, 1290, 2090, 3420, 5510, 8600, 13300, 24800, 43500, 66300, 105000, 156000, 276000, 451000, 732000, 1230000, 2120000, 3710000]
    ];
    var rows = [{ z: -1.15, col: 'blu', n: 'weights too small', e: '0.00000000000001' }, { z: 0, col: 'grn', n: 'He initialisation', e: '0.9' }, { z: 1.15, col: 'acc', n: 'weights too large', e: '3.7 million' }], L = 30, ST = 0.26, T0 = 1.5;
    function hh(v) { return clamp((Math.log(v) / Math.LN10 + 15) / 22, 0.004, 1) * 2.3; }
    function xs(l) { return -3.3 + l * (4.6 / (L - 1)); }
    return {
      aspect: 0.58, period: T0 + L * ST + 4, still: T0 + L * ST + 1, yaw: -0.42, pitch: 0.5, sway: 0.18,
      draw: function (c, t, P) {
        var C = P.col, front = clamp((t - T0) / ST, 0, L), items = [], one = hh(1);
        rows.forEach(function (rw, ri) {
          for (var l = 0; l < L; l++) { var g = clamp(front - l, 0, 1); if (g <= 0) break; boxItems(items, P, C, xs(l), rw.z, 0.075, hh(D[ri][l]) * ease(g), C[rw.col], 0.95); }
        });
        paint(items);
        rows.forEach(function (rw, ri) {
          P.line([xs(0) - 0.15, one, rw.z], [xs(L - 1) + 0.15, one, rw.z], C.muted, 1, [3, 4]);
          var done = front >= L, e = P.proj(xs(L - 1) + 0.5, done ? Math.max(0.1, hh(D[ri][L - 1]) - 0.1) : 0.1, rw.z); c.font = '700 12px system-ui, sans-serif'; c.textAlign = 'left'; c.fillStyle = C[rw.col]; var lab = (P.W < 420 ? rw.n.replace('weights ', '').replace(' initialisation', '') : rw.n) + (done ? ': ' + (P.W < 420 && ri === 0 ? '1e-14' : rw.e) : ''); if (P.W < 420) c.font = '700 10px system-ui, sans-serif'; c.fillText(lab, Math.min(e[0], P.W - 6 - c.measureText(lab).width), e[1] + 4);
        });
        var d = P.proj(xs(0) - 0.2, one + 0.12, -1.15); P.label('spread = 1', [Math.max(32, d[0] - 26), d[1] + 4], C.muted);
        var ly = Math.min(L, Math.max(1, Math.ceil(front)));
        P.hud(t < T0 ? ['The same data goes into three 30-layer networks', 'bar height = spread of the activations after each layer (log scale)'] :
          front < L ? ['Layer ' + ly + ' of 30', 'a little too small and the signal fades; a little too large and it explodes'] :
          ['After 30 layers: the spread of the signal', 'only the weights scaled to the layer size keep it near 1']);
      }
    };
  };

  /* ---------- 8.3: a policy learned by REINFORCE on the seven-square corridor ---------- */
  S['policy-3d'] = function () {
    var r = rng(11), th = [0, 0, 0, 0, 0, 0, 0], snaps = [], paths = [], base = 0, EP = 200, EVERY = 5;
    function pr(s) { return 1 / (1 + Math.exp(-th[s])); }
    function episode() {
      var s = 3, tr = [], path = [3];
      for (var k = 0; k < 40 && s > 0 && s < 6; k++) { var a = r() < pr(s) ? 1 : 0, ns = s + (a ? 1 : -1), rew = ns === 6 ? 1 : ns === 0 ? -1 : -0.02; tr.push([s, a, rew]); s = ns; path.push(s); }
      return { tr: tr, path: path };
    }
    for (var e = 0; e <= EP; e++) {
      var ep = episode();
      if (e % EVERY === 0) { snaps.push(th.map(function (v, s) { return 1 / (1 + Math.exp(-v)); })); paths.push(ep.path); }
      var G = 0, ret = [];
      for (var k = ep.tr.length - 1; k >= 0; k--) { G += ep.tr[k][2]; ret[k] = G; }
      ep.tr.forEach(function (x, k2) { th[x[0]] += 0.25 * (ret[k2] - base) * (x[1] - pr(x[0])); });
      base += 0.1 * (ret[0] - base);
    }
    var SW = 0.38, T0 = 1.8;
    function xs(s) { return (s - 3) * 1.0; }
    return {
      aspect: 0.56, period: T0 + snaps.length * SW + 3.5, still: T0 + snaps.length * SW + 1, yaw: -0.25, pitch: 0.55, sway: 0.18,
      draw: function (c, t, P) {
        var C = P.col, f = clamp((t - T0) / SW, 0, snaps.length - 1), k0 = Math.floor(f), k1 = Math.min(k0 + 1, snaps.length - 1), fr = f - k0, items = [];
        for (var s = 0; s < 7; s++) {
          var tile = [[xs(s) - 0.46, 0, -0.85], [xs(s) + 0.46, 0, -0.85], [xs(s) + 0.46, 0, 0.85], [xs(s) - 0.46, 0, 0.85]];
          (function (q, col) { items.push({ z: P.depth(q) + 0.5, fn: function () { P.poly(q, col, C.line, 0.9); } }); })(tile, s === 0 ? mix(C.acc, C.surf, 0.55) : s === 6 ? mix(C.grn, C.surf, 0.55) : C.surf);
          if (s > 0 && s < 6) {
            var p = lerp(snaps[k0][s], snaps[k1][s], fr);
            boxItems(items, P, C, xs(s) - 0.2, 0.38, 0.17, 0.02 + (1 - p) * 1.7, C.pur, 0.95);
            boxItems(items, P, C, xs(s) + 0.2, 0.38, 0.17, 0.02 + p * 1.7, C.grn, 0.95);
          }
        }
        paint(items);
        var path = paths[k0], u = clamp(fr * (path.length - 1), 0, path.length - 1), a = Math.floor(u), b = Math.min(a + 1, path.length - 1), ax = lerp(xs(path[a]), xs(path[b]), u - a), ag = P.proj(ax, 0.22, -0.4);
        if (t >= T0) P.ball(ag[0], ag[1], 8 * ag[3], C.ink);
        var l0 = P.proj(xs(0), 0.05, -0.2), l6 = P.proj(xs(6), 0.05, -0.2); P.label('−1', [l0[0], l0[1] + 4], C.ink, true); P.label('+1', [l6[0], l6[1] + 4], C.ink, true);
        var st = P.proj(xs(3), 0, -1.2); P.label('start', [st[0], st[1] + 4], C.muted, true);
        var epn = k0 * EVERY, mid = lerp(snaps[k0][3], snaps[k1][3], fr);
        P.hud(t < T0 ? ['A corridor. In each square the policy holds two chances: step left (purple) or right (green)', 'at first both are 50%'] :
          ['Episode ' + epn + ':  chance of stepping right from the start square = ' + Math.round(mid * 100) + '%',
            f < snaps.length - 1 ? 'after each episode, actions that were followed by a high return become more likely' : 'the policy now heads right from every square']);
      }
    };
  };

  /* ---------- 9.2: serving, one request at a time against batches ---------- */
  S['serving-3d'] = function () {
    var N = 60, GAP = 10, lanes = [{ z: 1.0, cap: 1, col: 'acc', n: 'one at a time' }, { z: -1.0, cap: 8, col: 'grn', n: 'batches of up to 8' }];
    lanes.forEach(function (ln) {
      // model time: 20 ms plus 2 ms per item in the batch (the lesson's numbers)
      var a = [], s = [], f = [], bi = [], free = 0, i = 0, j;
      for (j = 0; j < N; j++) a.push(j * GAP);
      while (i < N) { var st = Math.max(free, a[i]), k = 0; while (i + k < N && k < ln.cap && a[i + k] <= st) k++; var en = st + 20 + 2 * k; for (j = 0; j < k; j++) { s[i + j] = st; f[i + j] = en; bi[i + j] = j; } free = en; i += k; }
      ln.a = a; ln.s = s; ln.f = f; ln.bi = bi;
    });
    var Y0 = -0.9, MS = 50, T0 = 1.5, END = (N * GAP + 60) / MS;
    return {
      aspect: 0.56, period: T0 + END + 3, still: T0 + 7, yaw: -0.2, pitch: 0.5, sway: 0.15,
      draw: function (c, t, P) {
        var C = P.col, tau = Math.max(0, t - T0) * MS, items = [], stats = [];
        lanes.forEach(function (ln) {
          (function (z) { var q = [[0.5, Y0, z - 0.55], [1.6, Y0, z - 0.55], [1.6, Y0, z + 0.55], [0.5, Y0, z + 0.55]]; items.push({ z: P.depth(q) + 0.6, fn: function () { P.poly(q, mix(C.line, C.ink, 0.12), C.muted, 1); } }); })(ln.z);
          var done = 0, wait = 0;
          for (var i = 0; i < N; i++) {
            var x, y = 0.22, al = 1;
            if (tau < ln.a[i] - 14) continue;
            if (tau >= ln.f[i] + 14) { done++; continue; }
            if (tau >= ln.f[i]) { done++; x = lerp(1.8, 3.5, (tau - ln.f[i]) / 14); al = 1 - (tau - ln.f[i]) / 14; }
            else if (tau >= ln.s[i]) { x = 0.82 + 0.46 * Math.floor(ln.bi[i] / 4); y = 0.22 + 0.36 * (ln.bi[i] % 4); }
            else {
              var slot = 0; for (var j = 0; j < i; j++) if (ln.s[j] > tau) slot++;
              var qx = Math.max(-3.4, 0.05 - 0.36 * slot);
              if (tau < ln.a[i]) x = lerp(-3.7, qx, (tau - (ln.a[i] - 14)) / 14); else { x = qx; wait++; }
            }
            (function (x, y, al) { var s = P.proj(x, Y0 + y, ln.z); items.push({ z: s[2] - 0.2, fn: function () { c.globalAlpha = clamp(al, 0, 1); P.ball(s[0], s[1], 7 * s[3], C[ln.col]); c.globalAlpha = 1; } }); })(x, y, al);
          }
          stats.push(done + ' done, ' + wait + ' waiting');
        });
        paint(items);
        lanes.forEach(function (ln) { var m = P.proj(1.05, Y0, ln.z - 0.72); P.label('model', [m[0], m[1] + 4], C.muted); });
        P.hud(['100 requests arrive each second (shown in slow motion).  Time: ' + Math.round(Math.min(tau, N * GAP + 60)) + ' ms',
          'orange, one at a time: ' + stats[0] + '.   green, in batches: ' + stats[1]]);
      }
    };
  };

  /* ---------- 2.28: a NumPy array, its two axes and indexing ---------- */
  S['ndarray-3d'] = function () {
    var A = [[2, 5, 1], [7, 3, 8]], s0 = [9, 8, 9], s1 = [8, 18], D = 1.12;
    function cx(j) { return (j - 1) * D - 0.4; } function cz(i) { return (0.5 - i) * D + 0.3; }
    function num(c, P, C, s, x, y, z, col) { var p = P.proj(x, y, z); c.font = '700 15px system-ui, sans-serif'; c.textAlign = 'center'; c.fillStyle = col || C.ink; c.fillText(s, p[0], p[1] + 5); }
    return {
      aspect: 0.58, period: 17, still: 5.5, yaw: -0.35, pitch: 0.78, sway: 0.18,
      draw: function (c, t, P) {
        var C = P.col, items = [], labs = [], ph = t < 3 ? 0 : t < 7 ? 1 : t < 11 ? 2 : t < 14 ? 3 : 4;
        var u0 = ease(seg(t, 3.3, 5)), u1 = ease(seg(t, 7.3, 9));
        for (var i = 0; i < 2; i++) for (var j = 0; j < 3; j++) {
          var hot = (ph === 3 && i === 1 && j === 2) || (ph === 4 && j === 0), h = hot ? 0.75 : 0.14;
          boxItems(items, P, C, cx(j), cz(i), 0.5, h, hot ? C.acc : mix(C.blu, C.surf, 0.55), 1);
          labs.push([String(A[i][j]), cx(j), h + 0.02, cz(i)]);
          if (ph === 1 && u0 < 1) boxItems(items, P, C, cx(j), lerp(cz(i), cz(1) - D * 1.25, u0), 0.42, 0.14, C.grn, 0.45);
          if (ph === 2 && u1 < 1) boxItems(items, P, C, lerp(cx(j), cx(2) + D * 1.25, u1), cz(i), 0.42, 0.14, C.pur, 0.45);
        }
        if (ph === 1 && u0 >= 1) for (j = 0; j < 3; j++) { boxItems(items, P, C, cx(j), cz(1) - D * 1.25, 0.5, 0.14, C.grn, 1); labs.push([String(s0[j]), cx(j), 0.16, cz(1) - D * 1.25]); }
        if (ph === 2 && u1 >= 1) for (i = 0; i < 2; i++) { boxItems(items, P, C, cx(2) + D * 1.25, cz(i), 0.5, 0.14, C.pur, 1); labs.push([String(s1[i]), cx(2) + D * 1.25, 0.16, cz(i)]); }
        paint(items);
        labs.forEach(function (l) { num(c, P, C, l[0], l[1], l[2], l[3]); });
        var ax0 = cx(0) - 0.95, az1 = cz(0) + 0.95;
        P.arrow([ax0, 0, cz(0) + 0.4], [ax0, 0, cz(1) - 0.45], ph === 1 ? C.grn : C.muted, ph === 1 ? 3 : 2);
        P.arrow([cx(0) - 0.4, 0, az1], [cx(2) + 0.45, 0, az1], ph === 2 ? C.pur : C.muted, ph === 2 ? 3 : 2);
        var a0 = P.proj(ax0 - 0.5, 0, cz(0.5)), a1 = P.proj(cx(1), 0, az1 + 0.3);
        P.label('axis 0', [a0[0], a0[1]], ph === 1 ? C.grn : C.muted, true); P.label('axis 1', [a1[0], a1[1]], ph === 2 ? C.pur : C.muted, true);
        P.hud(ph === 0 ? ['stock.shape is (2, 3): 2 rows and 3 columns', 'axis 0 runs down the rows, axis 1 runs across the columns'] :
          ph === 1 ? ['stock.sum(axis=0)  gives  [9 8 9]', 'axis 0 is collapsed: the rows are added together, leaving one total per column'] :
          ph === 2 ? ['stock.sum(axis=1)  gives  [ 8 18]', 'axis 1 is collapsed: the columns are added together, leaving one total per row'] :
          ph === 3 ? ['stock[1, 2]  gives  8', 'row 1, column 2. Counting starts at 0'] :
          ['stock[:, 0]  gives  [2 7]', 'every row, column 0']);
      }
    };
  };

  /* ---------- 2.9: two names for one list, and what a copy changes ---------- */
  S['names-3d'] = function () {
    var NX = -2.7, LX = -0.3, DX = 0.66;
    function plate(items, P, C, z, col) { boxItems(items, P, C, NX, z, 0.3, 0.14, col, 1); }
    function txt(c, P, s, x, y, z, col, font) { var p = P.proj(x, y, z); c.font = font || '700 14px system-ui, sans-serif'; c.textAlign = 'center'; c.fillStyle = col; c.fillText(s, p[0], p[1] + 5); }
    return {
      aspect: 0.56, period: 18, still: 8, yaw: -0.22, pitch: 0.62, sway: 0.15,
      draw: function (c, t, P) {
        var C = P.col, items = [], labs = [], ph = t < 3 ? 0 : t < 6 ? 1 : t < 9.5 ? 2 : t < 12.5 ? 3 : 4;
        var L1 = [1, 2, 3], L2 = [1, 2, 3, 4], z1 = -0.55, z2 = 1.35;
        if (ph >= 2) L1.push(4); if (ph >= 4) L2.push(99);
        var pop1 = ph === 2 ? ease(seg(t, 6.3, 7.1)) : 1, pop2 = ph === 4 ? ease(seg(t, 12.8, 13.6)) : 1, in2 = ph === 3 ? ease(seg(t, 9.8, 10.8)) : 1;
        L1.forEach(function (v, k) { var g = k === 3 ? pop1 : 1; boxItems(items, P, C, LX + k * DX, z1, 0.28, 0.55 * g, k === 3 ? C.acc : C.blu, 1); if (g > 0.6) labs.push([String(v), LX + k * DX, 0.57, z1]); });
        if (ph >= 3) L2.forEach(function (v, k) { var g = k === 4 ? pop2 : in2; boxItems(items, P, C, LX + k * DX, z2, 0.28, 0.55 * g, k === 4 ? C.acc : C.grn, 1); if (g > 0.6) labs.push([String(v), LX + k * DX, 0.57, z2]); });
        plate(items, P, C, -1.0, C.pur); if (ph >= 1) plate(items, P, C, 0.0, C.pur); if (ph >= 3) plate(items, P, C, 1.35, C.pur);
        paint(items);
        labs.forEach(function (l) { txt(c, P, l[0], l[1], l[2], l[3], '#FFFFFF'); });
        txt(c, P, 'a', NX, 0.16, -1.0, '#FFFFFF');
        P.arrow([NX + 0.4, 0.15, -1.0], [LX - 0.4, 0.3, z1 - 0.1], C.ink, 2.2);
        if (ph >= 1) { txt(c, P, 'b', NX, 0.16, 0.0, '#FFFFFF'); c.globalAlpha = ph === 1 ? ease(seg(t, 3.2, 4)) : 1; P.arrow([NX + 0.4, 0.15, 0.0], [LX - 0.4, 0.3, z1 + 0.1], C.ink, 2.2); c.globalAlpha = 1; }
        if (ph >= 3) { txt(c, P, 'c', NX, 0.16, 1.35, '#FFFFFF'); c.globalAlpha = in2; P.arrow([NX + 0.4, 0.15, 1.35], [LX - 0.4, 0.3, z2], C.ink, 2.2); c.globalAlpha = 1; }
        var n = P.proj(NX, 0, -1.75), o = P.proj(LX + DX * 1.5, 0, -1.45); P.label('names', [n[0], n[1]], C.muted, true); P.label('list objects in memory', [o[0], o[1]], C.muted, true);
        P.hud(ph === 0 ? ['a = [1, 2, 3]', 'Python makes one list object and attaches the name a to it'] :
          ph === 1 ? ['b = a', 'no new list is made: b is a second name for the same list'] :
          ph === 2 ? ['b.append(4)', 'the one list changes, so print(a) shows [1, 2, 3, 4] too'] :
          ph === 3 ? ['c = a.copy()', 'now a second, separate list exists, with the same contents'] :
          ['c.append(99)', 'only the copy changes: a and b are still [1, 2, 3, 4]']);
      }
    };
  };

  /* ---------- 6.20: a search through the layers of an HNSW index ---------- */
  S['hnsw-3d'] = function () {
    var r = rng(254), N = 64, pts = [], i, j, LY = [0, 1.2, 2.4], R = 2.2;
    for (i = 0; i < N; i++) pts.push([(r() * 2 - 1) * R, (r() * 2 - 1) * R]);
    // layer membership: everything is in layer 0, the first 18 are also in layer 1, the first 5 also in layer 2
    var count = [N, 18, 5], near = [5, 4, 3], links = [[], [], []], Q = [1.4, -1.2];
    function d2(a, b) { return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]); }
    for (var L = 0; L < 3; L++) for (i = 0; i < count[L]; i++) {
      var o = []; for (j = 0; j < count[L]; j++) if (j !== i) o.push(j);
      o.sort(function (a, b) { return d2(pts[i], pts[a]) - d2(pts[i], pts[b]); }); links[L][i] = o.slice(0, near[L]);
    }
    for (L = 0; L < 3; L++) for (i = 0; i < count[L]; i++) links[L][i].forEach(function (k) { if (links[L][k].indexOf(i) < 0) links[L][k].push(i); });
    // the real greedy walk: start at the top-layer vector farthest from the query, always step to the linked vector nearest the query
    var cur = 0, best = -1; for (i = 0; i < count[2]; i++) if (d2(pts[i], Q) > best) { best = d2(pts[i], Q); cur = i; }
    var path = [{ n: cur, L: 2 }];
    for (L = 2; L >= 0; L--) {
      if (L < 2) path.push({ n: cur, L: L });
      for (;;) { var nx = cur; links[L][cur].forEach(function (k) { if (d2(pts[k], Q) < d2(pts[nx], Q)) nx = k; }); if (nx === cur) break; cur = nx; path.push({ n: cur, L: L }); }
    }
    var hops = path.length - 1, ST = 0.85, T0 = 2;
    function pos(p) { return [pts[p.n][0], LY[p.L], pts[p.n][1]]; }
    return {
      aspect: 0.66, period: T0 + hops * ST + 4, still: T0 + hops * ST + 1, yaw: -0.5, pitch: 0.42, sway: 0.25,
      draw: function (c, t, P) {
        var C = P.col, f = clamp((t - T0) / ST, 0, hops), k = Math.min(hops - 1, Math.floor(f)), fr = ease(f - k), cols = [C.blu, C.grn, C.acc], Y0 = -1.15;
        function pr(v) { return P.proj(v[0], v[1] + Y0, v[2]); }
        for (var L = 0; L < 3; L++) {
          var q = [[-R - 0.3, LY[L] + Y0, -R - 0.3], [R + 0.3, LY[L] + Y0, -R - 0.3], [R + 0.3, LY[L] + Y0, R + 0.3], [-R - 0.3, LY[L] + Y0, R + 0.3]];
          P.poly(q, cols[L], cols[L], C.dark ? 0.1 : 0.07);
          c.strokeStyle = rgba(cols[L], L === 0 ? 0.3 : 0.55); c.lineWidth = 1;
          for (var i = 0; i < count[L]; i++) links[L][i].forEach(function (j) { if (j > i) { var a = pr([pts[i][0], LY[L], pts[i][1]]), b = pr([pts[j][0], LY[L], pts[j][1]]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } });
          for (i = 0; i < count[L]; i++) { var s = pr([pts[i][0], LY[L], pts[i][1]]); P.dot(s[0], s[1], (L === 0 ? 2.6 : 3.4) * s[3], cols[L]); }
          var lb = pr([-R - 0.3, LY[L], R + 0.3]); c.font = '700 12px system-ui, sans-serif'; c.textAlign = 'right'; c.fillStyle = cols[L];
          c.fillText(L === 2 ? 'top layer: ' + count[2] + ' vectors' : L === 1 ? 'middle: ' + count[1] : 'bottom: all ' + N, lb[0] - 6, lb[1] + 4);
        }
        var q0 = pr([Q[0], 0, Q[1]]), q2 = pr([Q[0], LY[2], Q[1]]);
        c.strokeStyle = C.pur; c.setLineDash([3, 4]); c.lineWidth = 1.2; c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q2[0], q2[1]); c.stroke(); c.setLineDash([]);
        for (L = 0; L < 3; L++) { var qs = pr([Q[0], LY[L], Q[1]]); c.strokeStyle = C.pur; c.lineWidth = 2.4; c.beginPath(); c.moveTo(qs[0] - 5, qs[1] - 5); c.lineTo(qs[0] + 5, qs[1] + 5); c.moveTo(qs[0] + 5, qs[1] - 5); c.lineTo(qs[0] - 5, qs[1] + 5); c.stroke(); }
        P.label('query', [q2[0], q2[1] - 12], C.pur, true);
        if (t >= T0 - 1) {
          c.strokeStyle = C.ink; c.lineWidth = 2.6; c.beginPath();
          for (i = 0; i <= k; i++) { var a = pr(pos(path[i])); if (i === 0) c.moveTo(a[0], a[1]); else c.lineTo(a[0], a[1]); }
          var A = pos(path[k]), B = pos(path[k + 1]), M = [lerp(A[0], B[0], fr), lerp(A[1], B[1], fr), lerp(A[2], B[2], fr)], m = pr(M);
          if (t >= T0) c.lineTo(m[0], m[1]); c.stroke();
          P.ball(m[0], m[1], 7 * m[3], C.ink);
        }
        var cl = path[Math.min(hops, Math.round(f))].L, done = f >= hops;
        P.hud(t < T0 ? ['Three layers over the same vectors. The higher the layer, the fewer vectors and the longer the links', 'the search enters at the top'] :
          done ? ['Arrived: ' + hops + ' steps, not ' + N + ' comparisons with every vector', 'the last hops were short ones among the query\'s near neighbours'] :
          [cl === 2 ? 'Top layer: a few long hops towards the query' : cl === 1 ? 'Middle layer: drop down and keep going from the same vector' : 'Bottom layer: short hops among near neighbours',
            'at every step, move to the linked vector that is closest to the query']);
      }
    };
  };

  /* ---------- 6.21: why filtering after the search returns too few results ---------- */
  S['filter-3d'] = function () {
    var r = rng(3), N = 280, pts = [], i, Q = [0.3, 1.2, 0.2];
    function g() { return (r() + r() + r() - 1.5) * 1.5; }
    for (i = 0; i < N; i++) pts.push({ p: [g() * 1.45, 1.2 + g() * 0.75, g() * 1.45], mine: r() < 0.12 });
    function dist(a) { return Math.sqrt((a[0] - Q[0]) * (a[0] - Q[0]) + (a[1] - Q[1]) * (a[1] - Q[1]) + (a[2] - Q[2]) * (a[2] - Q[2])); }
    var order = pts.map(function (p, i) { return i; }).sort(function (a, b) { return dist(pts[a].p) - dist(pts[b].p); });
    var top10 = order.slice(0, 10), rad = dist(pts[order[9]].p), kept = top10.filter(function (i) { return pts[i].mine; }).length;
    var mine10 = order.filter(function (i) { return pts[i].mine; }).slice(0, 10), inTop = {}, inMine = {};
    top10.forEach(function (i) { inTop[i] = 1; }); mine10.forEach(function (i) { inMine[i] = 1; });
    return {
      aspect: 0.62, period: 17, still: 12.5, yaw: 0.4, pitch: 0.3,
      draw: function (c, t, P) {
        var C = P.col, ph = t < 2.5 ? 0 : t < 6.5 ? 1 : t < 10 ? 2 : 3, items = [], Y0 = -1.2;
        var grow = ease(seg(t, 2.6, 4.6)), fade = ph === 2 ? ease(seg(t, 6.6, 8)) : ph === 3 ? 1 : 0, glow = ph === 3 ? ease(seg(t, 10.3, 11.6)) : 0;
        pts.forEach(function (o, i) {
          var s = P.proj(o.p[0], o.p[1] + Y0, o.p[2]), hit = ph >= 1 && ph < 3 && inTop[i] && grow > dist(o.p) / rad - 0.02;
          var col = o.mine ? C.acc : C.muted, al = o.mine ? 1 : 0.5, rr = o.mine ? 3.6 : 2.8;
          if (ph === 3) { if (!o.mine) al = 0.14; else if (inMine[i]) rr = 3.6 + 3 * glow; }
          else if (hit) { rr = 5.5; if (!o.mine) al = 1 - 0.9 * fade; }
          items.push({ z: s[2], fn: function () { c.globalAlpha = al; P.ball(s[0], s[1], rr * s[3], col); c.globalAlpha = 1; if ((hit && (o.mine || fade < 0.5)) || (ph === 3 && inMine[i] && glow > 0.3)) { c.strokeStyle = C.ink; c.lineWidth = 1.6; c.beginPath(); c.arc(s[0], s[1], (rr + 2.5) * s[3], 0, 6.283); c.stroke(); } } });
        });
        paint(items);
        var q = P.proj(Q[0], Q[1] + Y0, Q[2]); P.ball(q[0], q[1], 7 * q[3], C.pur); P.label('query', [q[0], q[1] - 14], C.pur, true);
        if (ph === 1 || ph === 2) {
          var e = P.proj(Q[0] + rad * grow, Q[1] + Y0, Q[2]), px = Math.abs(e[0] - q[0]) * 1.02;
          c.strokeStyle = C.pur; c.lineWidth = 1.5; c.setLineDash([4, 4]); c.globalAlpha = 1 - 0.7 * fade; c.beginPath(); c.arc(q[0], q[1], Math.max(1, px), 0, 6.283); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
        }
        P.hud(ph === 0 ? ['Grey: other customers\' vectors.  Orange: this customer\'s (about 1 in 8 here)', 'the query asks for the 10 nearest that belong to this customer'] :
          ph === 1 ? ['Search first: take the 10 nearest vectors, whoever owns them', kept + ' of the 10 belong to this customer'] :
          ph === 2 ? ['Then filter: the other ' + (10 - kept) + ' are thrown away', 'the user asked for 10 results and gets ' + kept] :
          ['Filter first: search only among this customer\'s vectors', 'all 10 results are usable']);
      }
    };
  };

  /* ---------- 11.1: MCP roles: one host, one client per server ---------- */
  S['mcp-roles-3d'] = function () {
    var ZS = [1.7, 0, -1.7], NAMES = ['documents server', 'calendar server', 'tickets server'], MX = -2.5, CX = -0.55, SX = 2.3, STEP = 4.4;
    return {
      aspect: 0.6, period: STEP * 3, still: 1.5, yaw: -0.22, pitch: 0.85, sway: 0.14,
      draw: function (c, t, P) {
        var C = P.col, items = [], k = Math.min(2, Math.floor(t / STEP)), u = t - k * STEP;
        var plat = [[-3.3, 0, -2.3], [0.1, 0, -2.3], [0.1, 0, 2.3], [-3.3, 0, 2.3]];
        items.push({ z: P.depth(plat) + 2, fn: function () { P.poly(plat, mix(C.surf, C.blu, 0.16), C.muted, 1); } });
        ZS.forEach(function (z, i) {
          var on = i === k;
          boxItems(items, P, C, CX, z, 0.26, 0.3, on ? C.blu : mix(C.blu, C.surf, 0.5), 1);
          boxItems(items, P, C, SX, z, 0.34, 0.34, on ? C.pur : mix(C.pur, C.surf, 0.5), 1);
        });
        var m = P.proj(MX, 0.42, 0);
        items.push({ z: m[2], fn: function () { P.ball(m[0], m[1], 17 * m[3], C.acc); } });
        // the message: request out (orange), result back (green)
        var z = ZS[k], a = [MX + 0.3, 0.42, 0], b = [CX - 0.3, 0.3, z], d = [SX - 0.5, 0.3, z], pos = null, col = C.acc;
        function along(p, q, f) { return [lerp(p[0], q[0], f), lerp(p[1], q[1], f), lerp(p[2], q[2], f)]; }
        if (u < 0.9) pos = along(a, b, ease(u / 0.9));
        else if (u < 1.9) pos = along(b, d, ease((u - 0.9) / 1.0));
        else if (u < 2.4) { pos = d; col = mix(C.acc, C.grn, (u - 1.9) / 0.5); }
        else if (u < 3.4) { pos = along(d, b, ease((u - 2.4) / 1.0)); col = C.grn; }
        else if (u < 4.2) { pos = along(b, a, ease((u - 3.4) / 0.8)); col = C.grn; }
        if (pos) { var s = P.proj(pos[0], pos[1], pos[2]); items.push({ z: s[2] - 0.3, fn: function () { P.ball(s[0], s[1], 8 * s[3], col); } }); }
        ZS.forEach(function (zz, i) {
          P.line([MX + 0.3, 0.3, 0], [CX - 0.3, 0.2, zz], i === k ? C.ink : C.muted, i === k ? 1.8 : 1, [3, 4]);
          P.line([CX + 0.3, 0.2, zz], [SX - 0.45, 0.2, zz], i === k ? C.ink : C.muted, i === k ? 2.4 : 1.4);
        });
        paint(items);
        var h = P.proj(-3.1, 0, 2.3); P.label('host', [h[0] + 22, h[1] - 8], C.muted, true);
        P.label('model', [m[0], m[1] - 26 * m[3]], C.ink, true);
        ZS.forEach(function (zz, i) {
          var p = P.proj(CX, 0.3, zz + 0.4), q = P.proj(SX, 0.34, zz + 0.5);
          P.label('client', [p[0], p[1] - 6], i === k ? C.ink : C.muted);
          P.label(NAMES[i], [q[0], q[1] - 6], i === k ? C.ink : C.muted, i === k);
        });
        P.hud(u < 0.9 ? ['The model wants something from the ' + NAMES[k], 'the host passes the request to the client for that server'] :
          u < 2.4 ? ['The client sends the request to its own server', 'each client talks to exactly one server'] :
          ['The result comes back the same way', 'orange is the request, green is the result']);
      }
    };
  };

  /* ---------- 11.5: stateless requests can go to any copy of the server ---------- */
  S['mcp-stateless-3d'] = function () {
    var CZ = [0.9, -0.9], SZ = [1.5, 0, -1.5], CXX = -3.0, LBX = -0.4, SXX = 2.4, GAP = 0.8, TRIP = 2.6, N = 20, DEAD = 8.4, REQ = [];
    // request i comes from client i % 2; copies are used in turn, skipping the removed one
    (function () {
      var rr = 0;
      for (var i = 0; i < N; i++) {
        var t0 = 0.6 + i * GAP, arrive = t0 + TRIP * 0.5, srv = rr % 3; rr++;
        if (arrive >= DEAD - 0.2 && srv === 1) { srv = rr % 3; rr++; }
        REQ.push({ t0: t0, cl: i % 2, srv: srv });
      }
    })();
    return {
      aspect: 0.6, period: 0.6 + N * GAP + TRIP + 1.6, still: 5, yaw: -0.2, pitch: 0.85, sway: 0.14,
      draw: function (c, t, P) {
        var C = P.col, items = [], gone = ease(seg(t, DEAD, DEAD + 0.8)), done = 0, perSrv = [0, 0, 0];
        CZ.forEach(function (z) { boxItems(items, P, C, CXX, z, 0.3, 0.35, C.blu, 1); });
        boxItems(items, P, C, LBX, 0, 0.34, 0.5, mix(C.ink, C.surf, 0.45), 1);
        SZ.forEach(function (z, i) {
          if (i === 1) { if (gone < 1) boxItems(items, P, C, SXX, z, 0.42, 0.4 * (1 - gone), C.pur, 1 - 0.7 * gone); }
          else boxItems(items, P, C, SXX, z, 0.42, 0.4, C.pur, 1);
        });
        function along(p, q, f) { return [lerp(p[0], q[0], f), lerp(p[1], q[1], f), lerp(p[2], q[2], f)]; }
        REQ.forEach(function (r) {
          var u = (t - r.t0) / TRIP; if (u >= 1) { done++; perSrv[r.srv]++; return; } if (u < 0) return;
          var a = [CXX + 0.4, 0.3, CZ[r.cl]], b = [LBX, 0.62, 0], d = [SXX - 0.5, 0.25, SZ[r.srv]], pos, col = C.acc, f = u * 4;
          if (f < 1) pos = along(a, b, f); else if (f < 2) pos = along(b, d, f - 1); else if (f < 3) { pos = along(d, b, f - 2); col = C.grn; } else { pos = along(b, a, f - 3); col = C.grn; }
          var s = P.proj(pos[0], pos[1], pos[2]);
          items.push({ z: s[2] - 0.3, fn: function () { P.ball(s[0], s[1], 7 * s[3], col); } });
        });
        CZ.forEach(function (z) { P.line([CXX + 0.4, 0.2, z], [LBX - 0.4, 0.3, 0], C.muted, 1.2); });
        SZ.forEach(function (z, i) { if (i === 1 && gone >= 1) return; P.line([LBX + 0.4, 0.3, 0], [SXX - 0.5, 0.25, z], C.muted, 1.2, i === 1 && gone > 0 ? [3, 4] : undefined); });
        paint(items);
        CZ.forEach(function (z, i) { var p = P.proj(CXX, 0.35, z + 0.45); P.label('client ' + (i + 1), [p[0], p[1] - 6], C.ink); });
        var lb = P.proj(LBX, 0.5, 0.5); P.label('load balancer', [lb[0], lb[1] - 8], C.ink, true);
        SZ.forEach(function (z, i) {
          var q = P.proj(SXX, i === 1 ? 0.4 * (1 - gone) : 0.4, z + 0.56);
          if (i === 1 && gone >= 1) P.label('copy 2 removed', [q[0], q[1] + 4], C.muted);
          else P.label('copy ' + (i + 1) + ': ' + perSrv[i] + ' answered', [q[0], q[1] - 6], C.ink);
        });
        P.hud(t < DEAD ? ['Every request carries all it needs, so any copy can answer it', 'answered: ' + done + ' of ' + N + '.   orange is a request, green is its result'] :
          ['Copy 2 is removed. The other two carry on and no request is lost', 'answered: ' + done + ' of ' + N + '.   no copy was holding a session']);
      }
    };
  };

  /* ---------- shared helpers for the flat "actors and messages" scenes ---------- */
  function along3(p, q, f) { return [lerp(p[0], q[0], f), lerp(p[1], q[1], f), lerp(p[2], q[2], f)]; }
  function box3(items, P, C, x0, x1, y0, y1, z0, z1, col, alpha) {
    var a = alpha == null ? 1 : alpha, tp = [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], bt = tp.map(function (v) { return [v[0], y0, v[2]]; });
    for (var e = 0; e < 4; e++) (function (q) { items.push({ z: P.depth(q), fn: function () { P.poly(q, mix(col, C.ink, 0.28), rgba(C.surf, 0.5), a); } }); })([bt[e], bt[(e + 1) % 4], tp[(e + 1) % 4], tp[e]]);
    items.push({ z: P.depth(tp) - 0.02, fn: function () { P.poly(tp, col, rgba(C.surf, 0.6), a); } });
  }
  function ballItem(items, P, pos, r, col) { var s = P.proj(pos[0], pos[1], pos[2]); items.push({ z: s[2] - 0.3, fn: function () { P.ball(s[0], s[1], r * s[3], col); } }); }

  /* ---------- 10.2: chunk boundaries, with and without overlap ---------- */
  S['chunk-3d'] = function () {
    var N = 12, ANS = [3, 4], X0 = -2.75, DX = 0.5, ROWS = [
      { z: 1.3, name: 'no overlap', chunks: [[0, 3], [4, 7], [8, 11]] },
      { z: -1.3, name: 'overlap of two', chunks: [[0, 3], [2, 5], [4, 7], [6, 9], [8, 11]] }];
    function holds(ch) { return ch[0] <= ANS[0] && ch[1] >= ANS[1]; }
    return {
      aspect: 0.6, period: 13, still: 12, yaw: -0.2, pitch: 0.85, sway: 0.12,
      draw: function (c, t, P) {
        var C = P.col, items = [], whole = [0, 0];
        ROWS.forEach(function (row, r) {
          for (var i = 0; i < N; i++) { var isA = i === ANS[0] || i === ANS[1]; boxItems(items, P, C, X0 + i * DX, row.z, 0.2, 0.14, isA ? C.acc : mix(C.muted, C.surf, 0.45), 1); }
          row.chunks.forEach(function (ch, k) {
            var t0 = (r === 0 ? 0.8 : 6.2) + k * (r === 0 ? 1.2 : 0.9), a = ease(seg(t, t0, t0 + 0.6)); if (a <= 0) return;
            var good = holds(ch); if (good && a >= 1) whole[r]++;
            var y = 0.34 + (k % 2) * 0.3, xa = X0 + ch[0] * DX - 0.24, xb = X0 + ch[1] * DX + 0.24, q = [[xa, y, row.z - 0.3], [xb, y, row.z - 0.3], [xb, y, row.z + 0.3], [xa, y, row.z + 0.3]];
            items.push({ z: P.depth(q) - 0.5, fn: function () { P.poly(q, rgba(good ? C.grn : C.blu, 0.3 * a), good ? C.grn : C.blu, a); } });
          });
        });
        paint(items);
        ROWS.forEach(function (row, r) {
          var p = P.proj(0, 0.95, row.z + 0.5), done = t > (r === 0 ? 4.4 : 10.6);
          P.label(row.name + (done ? (whole[r] ? ': one chunk holds the whole answer' : ': the answer is cut in two') : ''), [p[0], p[1]], done ? (whole[r] ? C.grn : C.acc) : C.ink, true);
        });
        P.hud(t < 5.6 ? ['Chunks of four pieces with no overlap', 'the two orange pieces are the answer. A boundary falls between them'] :
          ['The same chunks, each starting two pieces later', 'neighbouring chunks share two pieces, so one of them holds both orange pieces']);
      }
    };
  };

  /* ---------- 10.3: compare with everything, or let an index narrow the search ---------- */
  S['scan-3d'] = function () {
    var R = rng(41), CEN = [[-1.6, 0.7, 1.0], [1.5, 1.1, 0.9], [0.2, 0.5, -1.4], [-1.5, 1.4, -0.8], [1.7, 0.6, -1.0]], PTS = [], Q = [1.05, 0.95, 0.55];
    CEN.forEach(function (cn, g) { for (var i = 0; i < 12; i++) PTS.push({ p: [cn[0] + (R() - 0.5) * 1.3, Math.max(0.1, cn[1] + (R() - 0.5) * 0.9), cn[2] + (R() - 0.5) * 1.3], g: g }); });
    function d2(a, b) { return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + (a[2] - b[2]) * (a[2] - b[2]); }
    var order = PTS.map(function (_, i) { return i; }).sort(function (a, b) { return d2(PTS[a].p, Q) - d2(PTS[b].p, Q); }), TRUE3 = order.slice(0, 3);
    var gBest = 0; CEN.forEach(function (cn, g) { if (d2(cn, Q) < d2(CEN[gBest], Q)) gBest = g; });
    var inG = PTS.map(function (_, i) { return i; }).filter(function (i) { return PTS[i].g === gBest; }), IDX3 = inG.slice().sort(function (a, b) { return d2(PTS[a].p, Q) - d2(PTS[b].p, Q); }).slice(0, 3);
    var same = IDX3.filter(function (i) { return TRUE3.indexOf(i) >= 0; }).length;
    return {
      aspect: 0.6, period: 15, still: 14, yaw: 0.5, pitch: 0.4, spin: 0.05,
      draw: function (c, t, P) {
        var C = P.col, items = [], phase2 = t >= 7.6, n1 = Math.min(PTS.length, Math.floor(seg(t, 0.6, 6.2) * PTS.length + 0.001));
        var nc = Math.min(5, Math.floor(seg(t, 8.2, 9.7) * 5 + 0.001)), n2 = Math.min(inG.length, Math.floor(seg(t, 9.9, 12.3) * inG.length + 0.001));
        PTS.forEach(function (pt, i) {
          var s = P.proj(pt.p[0], pt.p[1], pt.p[2]), col = C.muted, r = 4;
          if (!phase2) { if (i < n1) col = C.blu; if (t > 6.3 && TRUE3.indexOf(i) >= 0) { col = C.grn; r = 6.5; } }
          else { if (pt.g === gBest && nc >= 5) col = mix(C.blu, C.surf, 0.35); var k = inG.indexOf(i); if (k >= 0 && k < n2) col = C.blu; if (t > 12.5 && IDX3.indexOf(i) >= 0) { col = C.grn; r = 6.5; } }
          items.push({ z: s[2], fn: function () { P.dot(s[0], s[1], r * s[3], col); } });
        });
        if (phase2) CEN.forEach(function (cn, g) { if (g >= nc && t < 9.7) return; var s = P.proj(cn[0], cn[1], cn[2]); items.push({ z: s[2] - 0.1, fn: function () { P.ball(s[0], s[1], 8 * s[3], g === gBest && nc >= 5 ? C.pur : mix(C.pur, C.surf, 0.5)); } }); });
        ballItem(items, P, Q, 8, C.acc);
        if (!phase2 && n1 > 0 && n1 < PTS.length) P.line(Q, PTS[n1 - 1].p, C.blu, 1.4);
        if (phase2 && nc > 0 && t < 9.8) P.line(Q, CEN[nc - 1], C.pur, 1.6);
        if (phase2 && n2 > 0 && n2 < inG.length) P.line(Q, PTS[inG[n2 - 1]].p, C.blu, 1.4);
        paint(items);
        var q = P.proj(Q[0], Q[1], Q[2]); P.label('question', [q[0], q[1] - 20], C.acc, true);
        P.hud(!phase2 ? ['Exact search: compare the question with every stored vector', 'compared ' + n1 + ' of ' + PTS.length + (t > 6.3 ? '.   green: the three nearest' : '')] :
          ['With an index: compare with 5 group centres, then only the nearest group', 'compared ' + nc + ' centres + ' + n2 + ' vectors = ' + (nc + n2) + ' instead of ' + PTS.length + (t > 12.5 ? '.   found ' + same + ' of the same 3' : '')]);
      }
    };
  };

  /* ---------- 10.8: the stations of an advanced RAG pipeline ---------- */
  S['ragline-3d'] = function () {
    var ST = ['rewrite', 'retrieve', 'rerank', 'answer', 'check'], XS = [-2.8, -1.4, 0, 1.4, 2.8], STEP = 2.2, R = rng(9), OFF = [];
    for (var i = 0; i < 8; i++) OFF.push([(R() - 0.5) * 1.0, 0.3 + R() * 0.55, (R() - 0.5) * 0.9]);
    var HUDS = [['Rewrite: turn the question into a clear search query', 'a vague or follow-up question is rewritten before anything is searched'],
      ['Retrieve: fetch many candidate chunks, quickly', 'eight candidates here. Speed matters more than order at this station'],
      ['Rerank: a slower, more careful model keeps the best few', 'eight candidates go in, the best three come out'],
      ['Answer: the model writes from the three chunks and cites them', 'the question and its chunks become one answer'],
      ['Check: is every claim supported by a retrieved chunk?', 'this is the faithfulness measure: the answer must rest on what was retrieved']];
    return {
      aspect: 0.5, period: STEP * 5 + 1.6, still: STEP * 2.6, yaw: -0.12, pitch: 0.8, sway: 0.12,
      draw: function (c, t, P) {
        var C = P.col, items = [], k = Math.min(4, Math.floor(t / STEP)), u = (t - k * STEP) / STEP, x = k === 0 ? lerp(-3.5, XS[0], ease(seg(u, 0, 0.45))) : lerp(XS[k - 1], XS[k], ease(seg(u, 0, 0.45)));
        if (t >= STEP * 5) x = lerp(XS[4], 3.6, ease(seg(t, STEP * 5, STEP * 5 + 1)));
        XS.forEach(function (sx, i) { boxItems(items, P, C, sx, 0.3, 0.42, 0.34, i === k ? C.pur : mix(C.pur, C.surf, 0.55), 1); });
        var col = k >= 3 && (k > 3 || u > 0.5) ? C.grn : C.acc;
        ballItem(items, P, [x, 0.3, -1.0], 10, col);
        var nDocs = k === 1 ? Math.floor(seg(u, 0.45, 0.95) * 8 + 0.001) : k === 2 ? (u < 0.55 ? 8 : 3) : k === 3 && u < 0.5 ? 3 : 0;
        for (var i = 0; i < nDocs; i++) { var keep = i < 3, o = OFF[i]; ballItem(items, P, [x + o[0], o[1], -1.0 + o[2]], 6, k === 2 && u >= 0.3 && keep ? C.blu : mix(C.blu, C.surf, k === 2 && u >= 0.3 ? 0.55 : 0.15)); }
        P.line([-3.5, 0.02, -1.0], [3.6, 0.02, -1.0], C.muted, 1.2, [3, 4]);
        paint(items);
        XS.forEach(function (sx, i) { var p = P.proj(sx, 0.34, 0.85); P.label(ST[i], [p[0], p[1] - 6], i === k ? C.ink : C.muted, i === k); });
        if (t >= STEP * 5) P.hud(['A checked answer with its sources leaves the pipeline', 'each station can be added, measured and removed on its own']); else P.hud(HUDS[k]);
      }
    };
  };

  /* ---------- 6.2: a word becomes tokens, and tokens become IDs ---------- */
  S['tokens-3d'] = function () {
    var LET = ['l', 'o', 'w', 'e', 's', 't'], NV = 15, VX0 = -2.8, VDX = 0.4, VZ = -1.4, IDS = [6, 3], PIECE = ['low', 'est</w>'];
    return {
      aspect: 0.54, period: 12, still: 11, yaw: -0.12, pitch: 0.82, sway: 0.08,
      draw: function (c, t, P) {
        var C = P.col, items = [], m = ease(seg(t, 1.6, 3.2)), drop = [ease(seg(t, 5, 6.6)), ease(seg(t, 6.8, 8.4))];
        for (var v = 0; v < NV; v++) { var hit = (v === IDS[0] && drop[0] >= 1) || (v === IDS[1] && drop[1] >= 1); boxItems(items, P, C, VX0 + v * VDX, VZ, 0.16, hit ? 0.3 : 0.08, hit ? (v === IDS[0] ? C.blu : C.pur) : mix(C.muted, C.surf, 0.55), 1); }
        var cen = [[], []];
        LET.forEach(function (ch, i) {
          var g = i < 3 ? 0 : 1, x0 = -1.25 + i * 0.5, gx = (g === 0 ? -0.9 : 0.9) + ((i % 3) - 1) * 0.34, x = lerp(x0, gx, m), z = 1.2, y = 0;
          var tx = VX0 + IDS[g] * VDX + ((i % 3) - 1) * 0.1; x = lerp(x, tx, drop[g]); z = lerp(z, VZ, drop[g]); y = Math.sin(drop[g] * Math.PI) * 0.9;
          var w = lerp(0.17, 0.05, drop[g]);
          if (drop[g] < 1) box3(items, P, C, x - w, x + w, y, y + 0.2, z - w, z + w, g === 0 ? mix(C.acc, C.blu, m) : mix(C.acc, C.pur, m), 1);
          if (drop[g] > 0) box3(items, P, C, gx - 0.17, gx + 0.17, 0, 0.2, 1.03, 1.37, mix(g === 0 ? C.blu : C.pur, C.surf, 0.6), 1);
          cen[g].push([x, y + 0.2, z]);
        });
        paint(items);
        LET.forEach(function (ch, i) { var g = i < 3 ? 0 : 1; if (drop[g] > 0.05 || m > 0.6) return; var p = P.proj(cen[g][i % 3][0], 0.2, 1.2 + 0.36); P.label(ch, [p[0], p[1] - 4], C.ink, true); });
        [0, 1].forEach(function (g) {
          if (m > 0.6) { var p = P.proj(g === 0 ? -0.9 : 0.9, 0.2, 1.2 + 0.4); P.label(PIECE[g], [p[0], p[1] - 4], C.ink, true); }
          if (drop[g] >= 1) { var q = P.proj(VX0 + IDS[g] * VDX, 0.3, VZ + 0.3); P.label(PIECE[g] + ' = ' + IDS[g], [q[0], q[1] - 8], C.ink, true); }
        });
        var a = P.proj(VX0 - 0.4, 0.08, VZ), b = P.proj(VX0 + (NV - 1) * VDX + 0.45, 0.08, VZ); P.label('0', [a[0], a[1] + 4], C.muted); P.label('14', [b[0], b[1] + 4], C.muted);
        var vl = P.proj(0, 0, VZ - 0.75); P.label('the vocabulary: 15 pieces, each with an ID', [vl[0], vl[1] + 6], C.muted);
        P.hud(t < 1.6 ? ['The word "lowest" starts as six letters', 'a tokenizer does not keep whole words or single letters'] :
          t < 5 ? ['The learned merges join the letters into two pieces', '"low" and "est</w>". The mark </w> means the word ends here'] :
          ['Each piece is looked up in the vocabulary and becomes its ID', drop[1] >= 1 ? 'the model never sees the word, only the numbers [6, 3]' : 'the same numbers as the lesson’s code prints']);
      }
    };
  };

  /* ---------- 11.2: what a request and its result carry ---------- */
  S['envelope-3d'] = function () {
    var CL = [-2.7, 0, 1.3], SV = [2.7, 0, 1.3], MID = [-1.5, 0, -0.7], RED = '#C2452D';
    var REQ = [['method: tools/call', 'what the client wants done'], ['params: the tool name and its arguments', ''], ['_meta inside params: protocol version, client capabilities', '']];
    var RES = [['result: the content the tool produced', ''], ['resultType: complete', ''], ['_meta: serverInfo, the server’s name and version', '']];
    return {
      aspect: 0.56, period: 14, still: 4.2, yaw: -0.15, pitch: 0.85, sway: 0.1,
      draw: function (c, t, P) {
        var C = P.col, items = [], back = t >= 7, u = back ? t - 7 : t, from = back ? SV : CL, to = back ? CL : SV, pos, open = ease(seg(u, 1.6, 2.4)) * (1 - ease(seg(u, 5.2, 5.9)));
        if (u < 1.5) pos = along3([from[0], 0.3, from[2]], MID, ease(u / 1.5)); else if (u < 5.9) pos = MID; else pos = along3(MID, [to[0], 0.3, to[2]], ease(seg(u, 5.9, 6.9)));
        boxItems(items, P, C, CL[0], CL[2], 0.4, 0.5, C.blu, 1); boxItems(items, P, C, SV[0], SV[2], 0.4, 0.5, C.pur, 1);
        var cols = back ? [C.grn, mix(C.grn, C.blu, 0.5), C.ink] : [C.acc, mix(C.acc, C.pur, 0.5), C.ink], ys = [];
        for (var i = 0; i < 3; i++) { var y = 0.1 + i * (0.14 + open * 0.5); ys.push(y); box3(items, P, C, pos[0] - 0.55, pos[0] + 0.55, y, y + 0.12, pos[2] - 0.4, pos[2] + 0.4, cols[2 - i], 1); }
        paint(items);
        var a = P.proj(CL[0], 0.5, CL[2] + 0.55), b = P.proj(SV[0], 0.5, SV[2] + 0.55); P.label('client', [a[0], a[1] - 6], C.ink, true); P.label('server', [b[0], b[1] - 6], C.ink, true);
        if (open > 0.85) { var L = back ? RES : REQ; for (var k = 0; k < 3; k++) { var q = P.proj(MID[0] + 0.75, ys[2 - k] + 0.06, MID[2]); c.textAlign = 'left'; c.fillStyle = C.ink; c.font = (k === 2 ? '700 ' : '500 ') + (P.W < 420 ? '10px' : '12px') + ' system-ui, sans-serif'; c.fillText(L[k][0], q[0] + 6, q[1] + 4); } }
        P.hud(!back ? ['A request carries everything the server needs to understand it', 'there is no handshake first, so the bottom layer travels with every request'] :
          ['The result says whether it is finished, and who answered', 'resultType is "complete" here. "input_required" would mean the server needs more']);
      }
    };
  };

  /* ---------- 11.6: a multi round-trip request ---------- */
  S['mrtr-3d'] = function () {
    var U = [-2.9, 0.3, 0], CL = [-0.3, 0.3, 0], A = [2.6, 0.3, 1.0], B = [2.6, 0.3, -1.0], STEP = 2.3;
    var STEPS = [
      { f: CL, to: A, col: 'acc', st: false, h: ['1. The client sends tools/call: book a table for four', 'it reaches copy A of the server'] },
      { f: A, to: CL, col: 'pur', st: true, h: ['2. The server needs a date. Its result says input_required', 'the small dark ball is requestState: the server’s notes, handed to the client'] },
      { f: CL, to: U, col: 'blu', st: false, h: ['3. The client shows the user a question', 'this is elicitation: the server asked, the client does the asking'] },
      { f: U, to: CL, col: 'grn', st: false, h: ['4. The user answers', 'the user could also decline or cancel'] },
      { f: CL, to: B, col: 'acc', st: true, h: ['5. The client sends the original call again, with a new id', 'the answer and the requestState travel with it, so copy B can carry on'] },
      { f: B, to: CL, col: 'grn', st: false, h: ['6. The server has everything and returns a complete result', 'neither copy remembered anything between the two requests'] }];
    return {
      aspect: 0.54, period: STEP * 6 + 1, still: STEP * 1.5, yaw: -0.15, pitch: 0.82, sway: 0.12,
      draw: function (c, t, P) {
        var C = P.col, items = [], k = Math.min(5, Math.floor(t / STEP)), u = ease(seg(t - k * STEP, 0.2, 1.7)), s = STEPS[k];
        boxItems(items, P, C, U[0], 0, 0.3, 0.36, C.grn, 1); boxItems(items, P, C, CL[0], 0, 0.36, 0.44, C.blu, 1);
        boxItems(items, P, C, A[0], A[2], 0.34, 0.4, k === 0 || k === 1 ? C.pur : mix(C.pur, C.surf, 0.5), 1); boxItems(items, P, C, B[0], B[2], 0.34, 0.4, k >= 4 ? C.pur : mix(C.pur, C.surf, 0.5), 1);
        var off = function (p, q, d) { var dx = q[0] - p[0], dz = q[2] - p[2], n = Math.sqrt(dx * dx + dz * dz); return [p[0] + dx / n * d, p[1], p[2] + dz / n * d]; };
        var a = off(s.f, s.to, 0.55), b = off(s.to, s.f, 0.55), pos = along3(a, b, u);
        ballItem(items, P, pos, 8, C[s.col]);
        if (s.st) ballItem(items, P, [pos[0], pos[1] + 0.32, pos[2]], 4.5, C.ink);
        if (k >= 2 && k <= 3) ballItem(items, P, [CL[0], 0.95, 0], 4.5, C.ink);
        [[U, CL], [CL, A], [CL, B]].forEach(function (e) { P.line([e[0][0], 0.05, e[0][2]], [e[1][0], 0.05, e[1][2]], C.muted, 1.2, [3, 4]); });
        paint(items);
        [[U, 'user', 0.36], [CL, 'client', 0.44], [A, 'server, copy A', 0.4], [B, 'server, copy B', 0.4]].forEach(function (e) { var p = P.proj(e[0][0], e[2], e[0][2] + 0.5); P.label(e[1], [p[0], p[1] - 6], C.ink, true); });
        P.hud(s.h);
      }
    };
  };

  /* ---------- 11.7: the login flow, and why a stolen code is useless ---------- */
  S['pkce-3d'] = function () {
    var PR = [-2.6, 0.3, -1.3], CL = [-2.6, 0.3, 1.3], AS = [2.4, 0.3, 1.3], MS = [2.4, 0.3, -1.3], AT = [0, 0.3, -0.4], RED = '#C2452D', STEP = 2.5;
    var H = [['1. The client invents a secret, the verifier, and keeps it', 'it sends only the hash of it, the challenge, to the authorization server'],
      ['2. The person logs in and consents on the authorization server’s page', 'the client and the MCP server never see the password'],
      ['3. A one-time code comes back through the browser', 'another program on the device manages to copy it'],
      ['4. The thief tries to exchange the stolen code', 'it has no verifier, so the authorization server refuses'],
      ['5. The client sends the code together with the verifier', 'the hash matches the challenge, so an access token is issued'],
      ['6. The client sends the token with every request', 'the MCP server checks it is genuine, unexpired and issued for this server']];
    return {
      aspect: 0.62, period: STEP * 6 + 1, still: STEP * 3.6, yaw: -0.15, pitch: 0.85, sway: 0.1,
      draw: function (c, t, P) {
        var C = P.col, items = [], k = Math.min(5, Math.floor(t / STEP)), u = seg(t - k * STEP, 0.2, 2.0);
        boxItems(items, P, C, PR[0], PR[2], 0.3, 0.36, C.grn, 1); boxItems(items, P, C, CL[0], CL[2], 0.34, 0.42, C.blu, 1);
        boxItems(items, P, C, AS[0], AS[2], 0.36, 0.5, C.pur, 1); boxItems(items, P, C, MS[0], MS[2], 0.36, 0.5, mix(C.pur, C.blu, 0.5), 1);
        if (k >= 2 && k <= 3) boxItems(items, P, C, AT[0], AT[2], 0.24, 0.3, RED, 1);
        function leg(pts, f) { var n = pts.length - 1, x = clamp(f, 0, 0.9999) * n, i = Math.floor(x); return along3(pts[i], pts[i + 1], ease(x - i)); }
        var VP = [CL[0] - 0.75, 0.3, CL[2]]; if (k < 4 || (k === 4 && u < 0.05)) ballItem(items, P, VP, 5, C.ink);                       // the verifier stays with the client
        if (k === 0) ballItem(items, P, leg([CL, AS], u), 7, C.blu);
        if (k === 1) ballItem(items, P, leg([PR, AS, PR], u), 7, C.grn);
        if (k === 2) { ballItem(items, P, leg([AS, PR, CL], u), 7, C.acc); if (u > 0.5) ballItem(items, P, leg([PR, AT], (u - 0.5) * 2), 6, RED); }
        if (k === 3) ballItem(items, P, leg([AT, AS, AT], u), 6, RED);
        if (k === 4) { var p4 = leg([CL, AS, CL], u); ballItem(items, P, p4, 7, u < 0.5 ? C.acc : C.grn); if (u < 0.5) ballItem(items, P, [p4[0], p4[1] + 0.32, p4[2]], 5, C.ink); }
        if (k === 5) ballItem(items, P, leg([CL, MS, CL], u), 7, C.grn);
        [[CL, AS], [PR, AS], [PR, CL], [CL, MS]].forEach(function (e) { P.line([e[0][0], 0.05, e[0][2]], [e[1][0], 0.05, e[1][2]], C.muted, 1, [3, 4]); });
        paint(items);
        [[PR, 'person and browser', 0.36], [CL, 'client', 0.42], [AS, 'authorization server', 0.5], [MS, 'MCP server', 0.5]].forEach(function (e) { var p = P.proj(e[0][0], e[2], e[0][2] + 0.52); P.label(e[1], [p[0], p[1] - 6], C.ink, true); });
        if (k >= 2 && k <= 3) { var a = P.proj(AT[0], 0.3, AT[2] + 0.4); P.label(k === 3 && u > 0.5 ? 'refused' : 'thief', [a[0], a[1] - 6], RED, true); }
        if (k < 4) { var v = P.proj(VP[0], 0.3, VP[2]); P.label('verifier', [v[0], v[1] + 20], C.muted); }
        P.hud(H[k]);
      }
    };
  };

  /* ---------- 6.8: the agent loop, with its limit ---------- */
  S['agentloop-3d'] = function () {
    var RAD = 1.7, LAP = 3.3, LAPS = 3, ST = [['the model decides the next step', 210], ['a tool runs', 330], ['the result joins the conversation', 90]];
    function at(deg, r) { var a = deg * Math.PI / 180; return [Math.cos(a) * r, 0.3, Math.sin(a) * r]; }
    return {
      aspect: 0.62, period: LAP * LAPS + 3, still: LAP * 1.4, yaw: -0.1, pitch: 0.85, sway: 0.1,
      draw: function (c, t, P) {
        var C = P.col, items = [], lap = Math.min(LAPS, Math.floor(t / LAP)), f = (t - lap * LAP) / LAP, done = t >= LAP * LAPS;
        var deg = 210 + (done ? 0 : f * 360), which = done ? 0 : f < 1 / 3 ? 0 : f < 2 / 3 ? 1 : 2;
        ST.forEach(function (s, i) { var p = at(s[1], RAD); boxItems(items, P, C, p[0], p[2], 0.3, 0.3, !done && i === which ? [C.blu, C.pur, C.grn][i] : mix([C.blu, C.pur, C.grn][i], C.surf, 0.55), 1); });
        var grown = Math.min(LAPS, lap + (done ? 0 : ease(seg(f, 0.72, 0.98)))), hgt = 0.05 + grown * 0.32;
        boxItems(items, P, C, 0, 0, 0.34, hgt, done ? C.grn : C.acc, 1);
        var pos = done ? along3(at(210, RAD), [-3.3, 0.3, at(210, RAD)[2]], ease(seg(t, LAP * LAPS + 0.2, LAP * LAPS + 1.6))) : at(deg, RAD);
        ballItem(items, P, pos, 8, done ? C.grn : C.acc);
        for (var i = 0; i < 48; i++) P.line(at(i * 7.5, RAD).map(function (v, j) { return j === 1 ? 0.03 : v; }), at((i + 1) * 7.5, RAD).map(function (v, j) { return j === 1 ? 0.03 : v; }), C.muted, 1.2);
        paint(items);
        ST.forEach(function (s, i) { var p = at(s[1], RAD), q = P.proj(p[0], i === 2 ? 0.3 : 0, p[2] + (i === 2 ? 0.5 : -0.45)); P.label(s[0], [q[0], q[1] + (i === 2 ? -8 : 18)], !done && i === which ? C.ink : C.muted, !done && i === which); });
        var m = P.proj(0, 0, -0.5); P.label('work done so far', [m[0], m[1] + 16], C.ink, true);
        P.hud(done ? ['The model says the goal is met, so the loop ends', 'it took 3 steps. The limit of 10 was never needed, but it must be there'] :
          ['Step ' + (lap + 1) + ' of at most 10', ['the model reads the goal and everything so far, then picks one action', 'the loop runs the tool the model asked for, if that tool is allowed', 'the tool’s result is added, so the model sees it on the next turn'][which]]);
      }
    };
  };

  /* ---------- 6.5: where the parameters of a small transformer sit ---------- */
  S['params-3d'] = function () {
    var EMB = 39.38, ATT = 2.362, FF = 4.722, N = 12, TOTAL = EMB + N * (ATT + FF), K = 6.4 / TOTAL, X0 = -3.2, PARTS = [];
    (function () {
      var x = X0, t = 0.8;
      function add(kind, size, dur, blk) { PARTS.push({ kind: kind, x0: x, x1: x + size * K, m: size, t0: t, t1: t + dur, blk: blk }); x += size * K; t += dur; }
      add('emb', EMB, 2.2, 0);
      for (var b = 1; b <= N; b++) { add('att', ATT, 0.22, b); add('ff', FF, 0.4, b); }
    })();
    var END = PARTS[PARTS.length - 1].t1;
    return {
      aspect: 0.46, period: END + 3.5, still: END + 1, yaw: -0.28, pitch: 0.6, sway: 0.14,
      draw: function (c, t, P) {
        var C = P.col, items = [], count = 0, cur = null, att = 0, ff = 0;
        PARTS.forEach(function (p) {
          var f = seg(t, p.t0, p.t1), base = p.kind === 'emb' ? C.blu : p.kind === 'att' ? C.acc : C.pur;
          count += p.m * f; if (f > 0 && f < 1) cur = p;
          if (f >= 1) { if (p.kind === 'att') att += p.m; if (p.kind === 'ff') ff += p.m; }
          box3(items, P, C, p.x0 + 0.004, p.x1 - 0.004, 0, 0.55, -0.55, 0.55, f >= 1 ? base : mix(base, C.dark ? '#20242C' : '#FFFFFF', 0.78 - 0.4 * f), 1);
        });
        paint(items);
        var e = PARTS[0], a = P.proj((e.x0 + e.x1) / 2, 0.55, 0.75); P.label('embedding table: 39 million', [a[0], a[1] - 8], C.ink, true);
        var b0 = PARTS[1], b1 = PARTS[PARTS.length - 1], m = P.proj((b0.x0 + b1.x1) / 2, 0.55, 0.75); P.label('12 identical blocks: 85 million', [m[0], m[1] - 8], C.ink, true);
        var f1 = P.proj((b0.x0 + b1.x1) / 2, 0, -0.75); P.label('in each block: attention (orange) 2.4 million, feedforward (purple) 4.7 million', [f1[0], f1[1] + 16], C.muted);
        P.hud(t < END ? [(cur && cur.kind !== 'emb' ? 'Block ' + cur.blk + ' of 12: ' + (cur.kind === 'att' ? 'attention' : 'feedforward') : 'The embedding table: one row of 768 numbers for each of 50,257 tokens'), 'counted so far: ' + count.toFixed(1) + ' million parameters'] :
          ['All of it: about 124 million numbers, and nothing else', 'embeddings 39 + attention ' + att.toFixed(0) + ' + feedforward ' + ff.toFixed(0) + ' million. Every one was set by training']);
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
      W = cv.clientWidth || 600; Hh = Math.round(W * sc.aspect * (W < 420 ? 1.35 : 1));   // phones: a taller canvas, so the wrapped caption lines sit above the scene
      cv.style.height = Hh + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
    }
    size();
    var P = {
      col: null,
      proj: function (x, y, z) {
        var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
        var x1 = x * cy - z * sy, z1 = x * sy + z * cy;
        var y2 = y * cp + z1 * sp, z2 = z1 * cp - y * sp;   // tilt the camera so it looks down on the scene
        var d = 11, sc2 = Math.min(W * (W < 420 ? 0.92 : 1), Hh * 1.45) / 8.4, k = d / (d + z2);
        return [W / 2 + x1 * sc2 * k, Hh * (W < 420 ? 0.6 : 0.54) - y2 * sc2 * k, z2, k];
      },
      dot: function (x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); },
      ball: function (x, y, r, col) {
        var g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
        g.addColorStop(0, mix(hex(col) ? col : '#888888', '#FFFFFF', 0.55)); g.addColorStop(1, col);
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
      },
      line: function (a, b, col, w, dash) {
        var p = P.proj(a[0], a[1], a[2]), q = P.proj(b[0], b[1], b[2]);
        c.strokeStyle = col; c.lineWidth = w || 1.5; if (dash) c.setLineDash(dash);
        c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); c.setLineDash([]);
      },
      arrow: function (a, b, col, w) {
        var p = P.proj(a[0], a[1], a[2]), q = P.proj(b[0], b[1], b[2]);
        var ang = Math.atan2(q[1] - p[1], q[0] - p[0]), L = Math.hypot(q[0] - p[0], q[1] - p[1]), h = Math.min(12, L * 0.4);
        c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w || 2.5; c.lineCap = 'round';
        c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0] - Math.cos(ang) * h * 0.6, q[1] - Math.sin(ang) * h * 0.6); c.stroke();
        c.beginPath(); c.moveTo(q[0], q[1]);
        c.lineTo(q[0] - h * Math.cos(ang - 0.42), q[1] - h * Math.sin(ang - 0.42));
        c.lineTo(q[0] - h * Math.cos(ang + 0.42), q[1] - h * Math.sin(ang + 0.42)); c.closePath(); c.fill();
      },
      poly: function (pts3, fill, stroke, alpha) {
        var ps = pts3.map(function (v) { return P.proj(v[0], v[1], v[2]); });
        c.beginPath(); c.moveTo(ps[0][0], ps[0][1]); for (var i = 1; i < ps.length; i++) c.lineTo(ps[i][0], ps[i][1]); c.closePath();
        if (fill) { c.globalAlpha = alpha == null ? 1 : alpha; c.fillStyle = fill; c.fill(); c.globalAlpha = 1; }
        if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); }
      },
      depth: function (pts3) { var z = 0; pts3.forEach(function (v) { z += P.proj(v[0], v[1], v[2])[2]; }); return z / pts3.length; },
      axes: function (n, labels) {
        var C = P.col, L = labels || ['x', 'y', 'z'];
        [[[n, 0, 0], L[0]], [[0, n, 0], L[1]], [[0, 0, n], L[2]]].forEach(function (a) {
          P.line([0, 0, 0], a[0], C.muted, 1.2); var t = P.proj(a[0][0] * 1.08, a[0][1] * 1.08, a[0][2] * 1.08); P.label(a[1], [t[0], t[1] + 4], C.muted);
        });
      },
      label: function (s, p, col, bold) {
        c.fillStyle = col; c.font = (bold ? '700 ' : '500 ') + (W < 420 ? '10px' : '12px') + ' system-ui, sans-serif'; c.textAlign = 'center'; c.fillText(s, p[0], p[1]);
      },
      hud: function (lines) {
        c.textAlign = 'left';
        var y = 20;
        lines.forEach(function (s, i) {
          c.fillStyle = i === 0 ? P.col.ink : P.col.muted; c.font = (i === 0 ? '600 13px' : '400 12px') + ' system-ui, sans-serif';
          var words = String(s).split(' '), row = '';
          words.forEach(function (w) {
            var next = row ? row + ' ' + w : w;
            if (row && c.measureText(next).width > W - 20) { c.fillText(row, 12, y); y += 15; row = w; } else row = next;
          });
          if (row) { c.fillText(row, 12, y); y += 17; }
        });
      }
    };
    var acc = 0, on = false, last = null;
    function render() {
      P.col = colours(); P.W = W;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, Hh);
      sc.draw(c, reduce ? sc.still : acc % sc.period, P);
    }
    function frame(ts) {
      if (!on) { last = null; return; }
      var dt = last == null ? 0 : Math.min(0.1, (ts - last) / 1000); last = ts;
      acc += dt;
      if (!touched && !dragging) { if (sc.sway) yaw = (sc.yaw || 0) + sc.sway * Math.sin(acc * 0.45); else yaw += dt * 0.12 * (sc.spin == null ? 1 : sc.spin); }   // sway: rock gently instead of turning all the way round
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
