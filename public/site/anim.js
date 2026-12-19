/* Animated figures for lessons.
   In a lesson, write:  <figure class="anim" data-anim="NAME" aria-label="..."><figcaption>...</figcaption></figure>
   This script draws figure NAME as an SVG above the caption and animates it.
   Animations run only while the figure is on screen, stop for readers who ask for reduced motion
   (they see a still frame), and have a Replay button. Each figure is a function that builds its
   SVG once and returns { period, still, draw(t) } where t is seconds into the loop. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';

  function E(tag, a, p) {
    var n = document.createElementNS(NS, tag);
    for (var k in a) if (a[k] != null) n.setAttribute(k, a[k]);
    if (p) p.appendChild(n);
    return n;
  }
  function T(p, x, y, s, cls, anchor) {
    var n = E('text', { x: x, y: y, 'class': cls || 'tx', 'text-anchor': anchor || 'middle' }, p);
    n.textContent = s;
    return n;
  }
  function A(n, a) { for (var k in a) n.setAttribute(k, a[k]); return n; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function ease(x) { x = clamp(x, 0, 1); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function rng(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function box(p, x, y, w, h, label, cls, tcls) {
    var g = E('g', {}, p);
    var r = E('rect', { x: x, y: y, width: w, height: h, rx: 8, 'class': cls || 'f-surf s-line' }, g);
    var lines = String(label || '').split('\n');
    var t0 = y + h / 2 - (lines.length - 1) * 8 + 4;
    var ts = lines.map(function (s, i) { return T(g, x + w / 2, t0 + i * 16, s, tcls || 'tx tx-b'); });
    return { g: g, r: r, t: ts[0], ts: ts };
  }
  function arrow(p, x1, y1, x2, y2, cls) {
    var g = E('g', {}, p);
    E('line', { x1: x1, y1: y1, x2: x2, y2: y2, 'class': cls || 's-mut', 'stroke-width': 1.6 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    E('path', { d: 'M' + x2 + ',' + y2 + ' L' + (x2 - s * Math.cos(ang - 0.45)) + ',' + (y2 - s * Math.sin(ang - 0.45)) +
      ' L' + (x2 - s * Math.cos(ang + 0.45)) + ',' + (y2 - s * Math.sin(ang + 0.45)) + ' Z', 'class': (cls || 's-mut').replace('s-', 'f-') }, g);
    return g;
  }
  function vis(n, o) { n.setAttribute('opacity', clamp(o, 0, 1).toFixed(3)); }
  function view(svg, w, h) { svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); }

  // figures from other files (anim-ml.js) register into window.AIWA_FIG before this file runs
  var FIG = window.AIWA_FIG = window.AIWA_FIG || {};
  var H = { E: E, T: T, A: A, clamp: clamp, seg: seg, ease: ease, lerp: lerp, rng: rng, box: box, arrow: arrow, vis: vis, view: view };

  /* ---------- 1.1 What AI is ---------- */

  FIG['rules-vs-learning'] = function (svg) {
    view(svg, 640, 250);
    T(svg, 160, 22, 'Traditional programming', 'tx tx-b');
    T(svg, 480, 22, 'Machine learning', 'tx tx-b');
    E('line', { x1: 320, y1: 10, x2: 320, y2: 240, 'class': 's-line', 'stroke-dasharray': '4 4' }, svg);
    var L = {
      data: box(svg, 16, 50, 84, 40, 'Data', 'f-surf s-blu'), rules: box(svg, 16, 140, 84, 40, 'Rules', 'f-surf s-acc'),
      prog: box(svg, 128, 95, 84, 40, 'Program'), out: box(svg, 238, 95, 72, 40, 'Answers', 'f-surf s-grn')
    };
    var R = {
      data: box(svg, 334, 50, 84, 40, 'Data', 'f-surf s-blu'), ans: box(svg, 334, 140, 84, 40, 'Answers', 'f-surf s-grn'),
      learn: box(svg, 446, 95, 84, 40, 'Learning'), out: box(svg, 556, 95, 74, 40, 'Rules\n(a model)', 'f-surf s-acc')
    };
    arrow(svg, 100, 70, 128, 108); arrow(svg, 100, 160, 128, 122); arrow(svg, 212, 115, 238, 115);
    arrow(svg, 418, 70, 446, 108); arrow(svg, 418, 160, 446, 122); arrow(svg, 530, 115, 556, 115);
    T(svg, 160, 218, 'A person writes the rules.', 'tx tx-s');
    T(svg, 480, 218, 'The computer finds the rules from examples.', 'tx tx-s');
    var dots = [];
    for (var i = 0; i < 6; i++) dots.push(E('circle', { r: 5, 'class': i % 3 === 2 ? 'f-acc' : 'f-blu' }, svg));
    var outGlowL = E('rect', { x: 236, y: 93, width: 76, height: 44, rx: 9, fill: 'none', 'class': 's-grn', 'stroke-width': 3 }, svg);
    var outGlowR = E('rect', { x: 554, y: 93, width: 78, height: 44, rx: 9, fill: 'none', 'class': 's-acc', 'stroke-width': 3 }, svg);
    function move(d, path, u) {
      var k = Math.min(path.length - 2, Math.floor(u * (path.length - 1))), f = u * (path.length - 1) - k;
      A(d, { cx: lerp(path[k][0], path[k + 1][0], f), cy: lerp(path[k][1], path[k + 1][1], f) });
    }
    var pL = [[[58, 70], [114, 89], [170, 115], [274, 115]], [[58, 160], [114, 141], [170, 115], [274, 115]]];
    var pR = [[[376, 70], [432, 89], [488, 115], [592, 115]], [[376, 160], [432, 141], [488, 115], [592, 115]]];
    return {
      period: 10, still: 9,
      draw: function (t) {
        for (var i = 0; i < 6; i++) {
          var left = i < 3, d = dots[i], st = (left ? 0.3 : 5.2) + (i % 3) * 0.45, u = seg(t, st, st + 2.4);
          var paths = left ? pL : pR;
          move(d, paths[i % 2], ease(u));
          vis(d, u > 0 && u < 1 ? 1 : 0);
        }
        vis(outGlowL, Math.sin(Math.PI * seg(t, 2.6, 4.6)));
        vis(outGlowR, Math.sin(Math.PI * seg(t, 7.4, 9.6)));
      }
    };
  };

  FIG['ai-everyday'] = function (svg) {
    view(svg, 640, 190);
    var cards = [['Unlock a phone', 'with your face'], ['Translate a sign', 'with your camera'], ['Suggest the', 'next video'], ['Find the', 'fastest route']];
    var g = [];
    cards.forEach(function (c, i) {
      var x = 10 + i * 158;
      E('rect', { x: x, y: 8, width: 148, height: 174, rx: 12, 'class': 'f-surf s-line' }, svg);
      T(svg, x + 74, 146, c[0], 'tx tx-b tx-s'); T(svg, x + 74, 162, c[1], 'tx tx-s');
      g.push(E('g', { transform: 'translate(' + (x + 74) + ',70)' }, svg));
    });
    // face
    E('circle', { r: 34, 'class': 'f-gnd s-ink', 'stroke-width': 2 }, g[0]);
    E('circle', { cx: -12, cy: -8, r: 4, 'class': 'f-ink' }, g[0]); E('circle', { cx: 12, cy: -8, r: 4, 'class': 'f-ink' }, g[0]);
    E('path', { d: 'M-13,12 Q0,22 13,12', fill: 'none', 'class': 's-ink', 'stroke-width': 2 }, g[0]);
    var scan = E('rect', { x: -44, y: -2, width: 88, height: 3, 'class': 'f-grn' }, g[0]);
    var ok = T(g[0], 0, 56, '✓ unlocked', 'tx tx-s tx-grn');
    // translate
    E('rect', { x: -48, y: -26, width: 96, height: 46, rx: 6, 'class': 'f-gnd s-ink', 'stroke-width': 2 }, g[1]);
    var w1 = T(g[1], 0, 4, 'SALIDA', 'tx tx-b'), w2 = T(g[1], 0, 4, 'EXIT', 'tx tx-b tx-acc');
    E('line', { x1: 0, y1: 20, x2: 0, y2: 38, 'class': 's-ink', 'stroke-width': 2 }, g[1]);
    // recommendations
    var recs = [];
    for (var i = 0; i < 4; i++) recs.push(E('rect', { width: 24, height: 30, rx: 4, 'class': 'f-grid s-line' }, g[2]));
    var star = T(g[2], 0, 40, '★ for you', 'tx tx-s tx-acc');
    // route
    var route = E('path', { d: 'M-50,30 C-30,-30 0,40 15,-5 S40,-40 50,-30', fill: 'none', 'class': 's-blu', 'stroke-width': 3, 'stroke-dasharray': '6 5' }, g[3]);
    E('circle', { cx: -50, cy: 30, r: 5, 'class': 'f-ink' }, g[3]);
    E('path', { d: 'M50,-30 l-6,-14 a7,7 0 1,1 12,0 z', 'class': 'f-acc' }, g[3]);
    var car = E('circle', { r: 6, 'class': 'f-acc' }, g[3]);
    var len = 0;
    return {
      period: 6, still: 3.5,
      draw: function (t) {
        var u = (t % 3) / 3;
        A(scan, { y: -36 + 70 * Math.abs(Math.sin(Math.PI * u)) });
        vis(ok, seg(t % 3, 2.2, 2.6));
        var f = clamp((Math.cos(Math.PI * t / 1.5) + 0.15) * 6, 0, 1);
        vis(w1, f); vis(w2, 1 - f);
        for (var i = 0; i < 4; i++) {
          var p = ((i + t / 1.5) % 4);
          var hot = Math.abs(p - 1.5) < 0.5;
          A(recs[i], { x: -60 + p * 32, y: -18 - (hot ? 8 : 0), 'class': hot ? 'f-acc-l s-acc' : 'f-grid s-line' });
          vis(recs[i], p > 3.4 ? (4 - p) / 0.6 : p < 0.4 ? p / 0.4 : 1);
        }
        if (!len) len = route.getTotalLength();
        var pt = route.getPointAtLength(len * seg(t % 3, 0, 2.6));
        A(car, { cx: pt.x, cy: pt.y });
      }
    };
  };

  FIG['ai-timeline'] = function (svg) {
    view(svg, 640, 200);
    var ev = [
      [1950, 'Alan Turing asks: can machines think?'],
      [1956, 'The name "artificial intelligence" is coined at a summer workshop'],
      [1997, 'Deep Blue beats the world chess champion'],
      [2012, 'Deep learning wins the ImageNet image-recognition contest'],
      [2016, 'AlphaGo beats a top professional at Go'],
      [2017, 'The transformer, the design behind today\'s LLMs, is published'],
      [2022, 'ChatGPT brings AI chat assistants to everyone']
    ];
    var x0 = 40, x1 = 600;
    var years = ev.map(function (e) { return e[0]; });
    function X(y) { return x0 + (x1 - x0) * years.indexOf(y) / (years.length - 1); }
    E('line', { x1: x0 - 10, y1: 90, x2: x1 + 10, y2: 90, 'class': 's-line', 'stroke-width': 3 }, svg);
    var prog = E('line', { x1: x0 - 10, y1: 90, x2: x0, y2: 90, 'class': 's-acc', 'stroke-width': 3 }, svg);
    var pts = ev.map(function (e, i) {
      var x = X(e[0]), up = i % 2 === 0;
      var c = E('circle', { cx: x, cy: 90, r: 6, 'class': 'f-surf s-mut', 'stroke-width': 2 }, svg);
      var yr = T(svg, x, up ? 70 : 118, e[0], 'tx tx-s tx-b');
      return { c: c, yr: yr };
    });
    var cap = T(svg, 320, 170, '', 'tx');
    var marker = E('circle', { cy: 90, r: 9, 'class': 'f-acc' }, svg);
    var step = 2;
    return {
      period: ev.length * step + 1, still: ev.length * step,
      draw: function (t) {
        var k = Math.min(ev.length - 1, Math.floor(t / step)), f = ease(seg(t - k * step, 0, 0.6));
        var xa = k === 0 ? x0 - 10 : X(ev[k - 1][0]), xb = X(ev[k][0]), x = lerp(xa, xb, f);
        A(marker, { cx: x }); A(prog, { x2: x });
        pts.forEach(function (p, i) { A(p.c, { 'class': i < k || (i === k && f >= 1) ? 'f-acc s-acc' : 'f-surf s-mut' }); });
        var shown = f >= 1 ? k : k - 1;
        cap.textContent = shown >= 0 ? ev[shown][0] + ': ' + ev[shown][1] : '';
      }
    };
  };

  FIG['narrow-general'] = function (svg) {
    view(svg, 640, 210);
    T(svg, 160, 20, 'Narrow AI: one job each (all AI today)', 'tx tx-b');
    T(svg, 480, 20, 'General AI: any job a person can do', 'tx tx-b');
    var jobs = ['Play chess', 'Translate', 'Spot spam', 'Read X-rays', 'Recommend', 'Drive lanes'];
    var lights = [];
    jobs.forEach(function (j, i) {
      var x = 20 + (i % 3) * 98, y = 40 + Math.floor(i / 3) * 70;
      box(svg, x, y, 88, 52, j, 'f-surf s-line', 'tx tx-s tx-b');
      lights.push(E('circle', { cx: x + 78, cy: y + 10, r: 4, 'class': 'f-grn' }, svg));
    });
    T(svg, 160, 196, 'Each system is excellent at its own task only.', 'tx tx-s');
    var big = E('circle', { cx: 480, cy: 110, r: 62, fill: 'none', 'class': 's-mut', 'stroke-width': 2, 'stroke-dasharray': '6 6' }, svg);
    var q = T(svg, 480, 122, '?', 'tx tx-q');
    T(svg, 480, 196, 'Still a research goal; experts disagree on when.', 'tx tx-s');
    return {
      period: 4, still: 1,
      draw: function (t) {
        lights.forEach(function (l, i) { vis(l, 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 3 + i * 1.3))); });
        A(big, { 'stroke-dashoffset': -t * 10 });
        vis(q, 0.55 + 0.3 * Math.sin(t * Math.PI / 2));
      }
    };
  };

  /* ---------- 1.2 AI, ML, deep learning, generative AI ---------- */

  FIG['nested'] = function (svg) {
    view(svg, 640, 300);
    var rings = [
      [320, 150, 300, 140, 'Artificial intelligence', 'f-acc-l s-acc'],
      [350, 165, 220, 112, 'Machine learning', 'f-blu-l s-blu'],
      [380, 180, 145, 82, 'Deep learning', 'f-grn-l s-grn'],
      [405, 192, 75, 48, 'Generative AI', 'f-pur-l s-pur']
    ];
    var R = rings.map(function (r, i) {
      var g = E('g', {}, svg);
      E('ellipse', { cx: r[0], cy: r[1], rx: r[2], ry: r[3], 'class': r[5], 'stroke-width': 2 }, g);
      T(g, r[0], r[1] - r[3] + 22, r[4], 'tx tx-b');
      return g;
    });
    var ex = [
      [80, 165, 'rule-based\nchess program', 0],
      [190, 190, 'a spam filter', 1],
      [288, 205, 'face unlock', 2],
      [405, 205, 'a chatbot', 3]
    ];
    var EX = ex.map(function (e) {
      var g = E('g', {}, svg);
      E('circle', { cx: e[0], cy: e[1] - 18, r: 5, 'class': 'f-ink' }, g);
      e[2].split('\n').forEach(function (s, i) { T(g, e[0], e[1] + i * 14, s, 'tx tx-s'); });
      return g;
    });
    return {
      period: 11, still: 10,
      draw: function (t) {
        R.forEach(function (g, i) {
          var u = ease(seg(t, i * 1.1, i * 1.1 + 0.9));
          vis(g, u);
          g.setAttribute('transform', 'translate(' + rings[i][0] + ',' + rings[i][1] + ') scale(' + (0.85 + 0.15 * u) + ') translate(' + (-rings[i][0]) + ',' + (-rings[i][1]) + ')');
        });
        EX.forEach(function (g, i) { vis(g, seg(t, 5 + i * 1.1, 5.6 + i * 1.1)); });
      }
    };
  };

  FIG['predictive-generative'] = function (svg) {
    view(svg, 640, 210);
    T(svg, 160, 22, 'Predictive AI: chooses a label or number', 'tx tx-b');
    T(svg, 480, 22, 'Generative AI: creates new content', 'tx tx-b');
    E('line', { x1: 320, y1: 10, x2: 320, y2: 200, 'class': 's-line', 'stroke-dasharray': '4 4' }, svg);
    box(svg, 14, 70, 90, 50, 'an email', 'f-surf s-blu', 'tx tx-s tx-b');
    box(svg, 124, 70, 70, 50, 'model', 'f-surf s-ink');
    arrow(svg, 104, 95, 124, 95); arrow(svg, 194, 95, 214, 95);
    T(svg, 264, 72, 'spam', 'tx tx-s'); T(svg, 264, 112, 'not spam', 'tx tx-s');
    E('rect', { x: 218, y: 78, width: 92, height: 12, rx: 3, 'class': 'f-grid' }, svg);
    E('rect', { x: 218, y: 118, width: 92, height: 12, rx: 3, 'class': 'f-grid' }, svg);
    var b1 = E('rect', { x: 218, y: 78, height: 12, rx: 3, 'class': 'f-acc' }, svg);
    var b2 = E('rect', { x: 218, y: 118, height: 12, rx: 3, 'class': 'f-blu' }, svg);
    var p1 = T(svg, 264, 150, '', 'tx tx-b');
    box(svg, 334, 50, 120, 50, '"Tell my team the\nmatch moved"', 'f-surf s-blu', 'tx tx-s');
    box(svg, 474, 50, 70, 50, 'model', 'f-surf s-ink');
    arrow(svg, 454, 75, 474, 75); arrow(svg, 509, 100, 509, 116);
    var msg = 'Hi all, rain is forecast for Saturday, so the match moves to Sunday at 10.';
    E('rect', { x: 334, y: 120, width: 296, height: 74, rx: 8, 'class': 'f-surf s-line' }, svg);
    var l1 = T(svg, 346, 148, '', 'tx tx-s', 'start'), l2 = T(svg, 346, 168, '', 'tx tx-s', 'start');
    return {
      period: 9, still: 8,
      draw: function (t) {
        var u = ease(seg(t, 1, 2.5));
        A(b1, { width: 92 * 0.97 * u }); A(b2, { width: 92 * 0.03 * u });
        p1.textContent = u >= 1 ? '→ spam (97%)' : '';
        var n = Math.floor(msg.length * seg(t, 2.5, 7));
        var s = msg.slice(0, n), cut = 40;
        var sp = s.length > cut ? msg.lastIndexOf(' ', cut) : -1;
        l1.textContent = sp > 0 ? s.slice(0, sp) : s;
        l2.textContent = sp > 0 ? s.slice(sp + 1) : '';
      }
    };
  };

  /* ---------- 1.3 Data and learning ---------- */

  FIG['data-table'] = function (svg) {
    view(svg, 640, 250);
    var cols = ['Size (m²)', 'Bedrooms', 'Age (years)', 'Price (lakh ₹)'];
    var rows = [[650, 1, 12, 48], [900, 2, 5, 72], [1200, 3, 8, 95], [1500, 3, 2, 128], [1100, 2, 15, 80]];
    var x0 = 70, cw = 125, y0 = 40, rh = 28;
    var hl = [];
    for (var c = 0; c < 4; c++) hl.push(E('rect', { x: x0 + c * cw, y: y0 - 22, width: cw, height: rh * 7 + 10, rx: 6, 'class': c < 3 ? 'f-blu-l' : 'f-acc-l' }, svg));
    cols.forEach(function (s, c) { T(svg, x0 + c * cw + cw / 2, y0, s, 'tx tx-b tx-s'); });
    rows.forEach(function (r, i) { r.forEach(function (v, c) { T(svg, x0 + c * cw + cw / 2, y0 + 26 + i * rh, v, 'tx tx-m'); }); });
    var ny = y0 + 26 + 5 * rh + 8;
    var newRow = E('g', {}, svg);
    E('rect', { x: x0, y: ny - 18, width: cw * 4, height: 26, rx: 4, 'class': 'f-surf s-acc', 'stroke-dasharray': '4 3' }, newRow);
    [1000, 2, 4].forEach(function (v, c) { T(newRow, x0 + c * cw + cw / 2, ny, v, 'tx tx-m'); });
    var q = T(newRow, x0 + 3 * cw + cw / 2, ny, '?', 'tx tx-m tx-b');
    var lf = T(svg, x0 + 1.5 * cw, 236, 'features: what the model looks at', 'tx tx-s tx-blu');
    var ll = T(svg, x0 + 3.5 * cw, 236, 'label: what it must predict', 'tx tx-s tx-acc');
    T(svg, 30, y0 + 26 + 2 * rh, 'examples', 'tx tx-s', 'middle').setAttribute('transform', 'rotate(-90 30 ' + (y0 + 26 + 2 * rh) + ')');
    return {
      period: 11, still: 10,
      draw: function (t) {
        for (var c = 0; c < 3; c++) vis(hl[c], 0.9 * seg(t, 1, 1.8));
        vis(lf, seg(t, 1, 1.8));
        vis(hl[3], 0.9 * seg(t, 3, 3.8)); vis(ll, seg(t, 3, 3.8));
        vis(newRow, seg(t, 5.5, 6.2));
        q.textContent = t > 8 ? '≈ 82' : (t > 7 ? '…' : '?');
      }
    };
  };

  FIG['training-loop'] = function (svg) {
    view(svg, 640, 270);
    var cx = 230, cy = 135, R = 95;
    E('circle', { cx: cx, cy: cy, r: R, fill: 'none', 'class': 's-line', 'stroke-width': 3 }, svg);
    var st = [['1. Predict', -90], ['2. Compare with\nthe right answer', 0], ['3. Measure\nthe error', 90], ['4. Adjust the\nparameters', 180]];
    var nodes = st.map(function (s) {
      var a = s[1] * Math.PI / 180, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      var b = box(svg, x - 62, y - 22, 124, 44, s[0], 'f-surf s-line', 'tx tx-s tx-b');
      return b;
    });
    var dot = E('circle', { r: 8, 'class': 'f-acc' }, svg);
    T(svg, 520, 40, 'Error after each round', 'tx tx-b');
    var bars = [], vals = [0.9, 0.55, 0.33, 0.2, 0.13, 0.1];
    for (var i = 0; i < 6; i++) {
      E('rect', { x: 430 + i * 30, y: 70, width: 20, height: 150, 'class': 'f-grid' }, svg);
      bars.push(E('rect', { x: 430 + i * 30, width: 20, 'class': 'f-acc' }, svg));
      T(svg, 440 + i * 30, 238, i + 1, 'tx tx-s');
    }
    T(svg, 520, 258, 'round', 'tx tx-s');
    var lap = 2.4;
    return {
      period: lap * 6 + 1.5, still: lap * 6,
      draw: function (t) {
        var k = Math.floor(t / lap), u = (t % lap) / lap;
        var a = (-90 + 360 * u) * Math.PI / 180;
        A(dot, { cx: cx + R * Math.cos(a), cy: cy + R * Math.sin(a) });
        vis(dot, k < 6 ? 1 : 0);
        var active = Math.floor(((u * 360) + 45) / 90) % 4;
        nodes.forEach(function (n, i) { A(n.r, { 'class': k < 6 && i === active ? 'f-surf s-acc' : 'f-surf s-line' }); });
        bars.forEach(function (b, i) {
          var h = i < k || (i === k && u > 0.5) ? 150 * vals[i] : 0;
          A(b, { height: h, y: 220 - h });
        });
      }
    };
  };

  FIG['line-fit'] = function (svg) {
    view(svg, 640, 280);
    var r = rng(7), pts = [];
    for (var i = 0; i < 18; i++) { var x = 0.5 + r() * 9; pts.push([x, 0.8 * x + 1 + (r() - 0.5) * 2.2]); }
    var X0 = 50, Y0 = 250, SX = 40, SY = 22;
    function px(x) { return X0 + x * SX; } function py(y) { return Y0 - y * SY; }
    E('line', { x1: X0, y1: Y0, x2: X0 + 10 * SX, y2: Y0, 'class': 's-mut' }, svg);
    E('line', { x1: X0, y1: Y0, x2: X0, y2: Y0 - 10 * SY, 'class': 's-mut' }, svg);
    T(svg, X0 + 5 * SX, Y0 + 22, 'house size', 'tx tx-s'); T(svg, X0 - 12, Y0 - 5 * SY, 'price', 'tx tx-s').setAttribute('transform', 'rotate(-90 ' + (X0 - 12) + ' ' + (Y0 - 5 * SY) + ')');
    var res = pts.map(function () { return E('line', { 'class': 's-acc', 'stroke-width': 1, opacity: 0.6 }, svg); });
    pts.forEach(function (p) { E('circle', { cx: px(p[0]), cy: py(p[1]), r: 4.5, 'class': 'f-blu' }, svg); });
    var line = E('line', { 'class': 's-ink', 'stroke-width': 3 }, svg);
    var m = -0.4, b = 6, hist = [];
    for (var it = 0; it < 120; it++) {
      var gm = 0, gb = 0, L = 0;
      pts.forEach(function (p) { var e = m * p[0] + b - p[1]; gm += e * p[0]; gb += e; L += e * e; });
      hist.push([m, b, L / pts.length]);
      m -= 0.012 * gm / pts.length * 2; b -= 0.08 * gb / pts.length * 2;
    }
    var info = T(svg, 560, 60, '', 'tx tx-b'), info2 = T(svg, 560, 84, '', 'tx tx-s');
    T(svg, 560, 120, 'orange lines =', 'tx tx-s'); T(svg, 560, 136, 'errors', 'tx tx-s');
    return {
      period: 10, still: 9,
      draw: function (t) {
        var k = Math.min(hist.length - 1, Math.floor(Math.pow(seg(t, 0.8, 7.5), 1.6) * (hist.length - 1)));
        var h = hist[k];
        A(line, { x1: px(0), y1: py(h[1]), x2: px(10), y2: py(h[0] * 10 + h[1]) });
        pts.forEach(function (p, i) { A(res[i], { x1: px(p[0]), x2: px(p[0]), y1: py(p[1]), y2: py(h[0] * p[0] + h[1]) }); });
        info.textContent = 'step ' + k;
        info2.textContent = 'average error² ' + h[2].toFixed(2);
      }
    };
  };

  /* ---------- 1.4 Three ways machines learn ---------- */

  FIG['supervised'] = function (svg) {
    view(svg, 640, 260);
    var r = rng(11), P = [];
    for (var i = 0; i < 26; i++) { var a = i % 2; P.push([a ? 120 + r() * 170 : 330 + r() * 170, 40 + r() * 180, a]); }
    function side(x, y) { return (x - 310) + (y - 130) * 0.35 < 0 ? 1 : 0; }
    P.forEach(function (p) { p[2] = side(p[0], p[1]); });
    var pts = P.map(function (p) { return E('circle', { cx: p[0], cy: p[1], r: 6, 'class': p[2] ? 'f-blu' : 'f-acc' }, svg); });
    var bl = E('line', { x1: 310 + 0.35 * 110, y1: 20, x2: 310 - 0.35 * 110, y2: 240, 'class': 's-ink', 'stroke-width': 2.5, 'stroke-dasharray': 260, 'stroke-dashoffset': 260 }, svg);
    T(svg, 160, 252, '● labelled "cat"', 'tx tx-s tx-blu'); T(svg, 470, 252, '● labelled "dog"', 'tx tx-s tx-acc');
    var N = [[200, 70], [440, 190], [300, 60], [360, 210]];
    var nw = N.map(function (n) { return { c: E('circle', { cx: n[0], cy: n[1], r: 8, 'class': 'f-mut', 'stroke-width': 2 }, svg), s: side(n[0], n[1]) }; });
    var cap = T(svg, 560, 40, '', 'tx tx-s tx-b');
    return {
      period: 10, still: 9,
      draw: function (t) {
        pts.forEach(function (p, i) { vis(p, seg(t, i * 0.04, i * 0.04 + 0.4)); });
        A(bl, { 'stroke-dashoffset': 260 * (1 - ease(seg(t, 2, 3.5))) });
        nw.forEach(function (n, i) {
          var s0 = 4.5 + i * 1.1;
          vis(n.c, seg(t, s0, s0 + 0.3));
          A(n.c, { 'class': t > s0 + 0.7 ? (n.s ? 'f-blu s-ink' : 'f-acc s-ink') : 'f-mut s-ink' });
        });
        cap.textContent = t < 2 ? 'learn from examples' : t < 4.5 ? 'find a boundary' : 'label new data';
      }
    };
  };

  FIG['unsupervised'] = function (svg) {
    view(svg, 640, 260);
    var r = rng(5), C = [[150, 80], [420, 70], [300, 200]], P = [];
    C.forEach(function (c) { for (var i = 0; i < 14; i++) P.push([c[0] + (r() - 0.5) * 120, c[1] + (r() - 0.5) * 80]); });
    var cent = [[120, 200], [140, 60], [520, 220]], steps = [cent.map(function (c) { return c.slice(); })], asg = [];
    for (var s = 0; s < 5; s++) {
      var a = P.map(function (p) { var best = 0, bd = 1e9; cent.forEach(function (c, j) { var d = (p[0] - c[0]) * (p[0] - c[0]) + (p[1] - c[1]) * (p[1] - c[1]); if (d < bd) { bd = d; best = j; } }); return best; });
      asg.push(a);
      cent = cent.map(function (c, j) { var sx = 0, sy = 0, n = 0; P.forEach(function (p, i) { if (a[i] === j) { sx += p[0]; sy += p[1]; n++; } }); return n ? [sx / n, sy / n] : c; });
      steps.push(cent.map(function (c) { return c.slice(); }));
    }
    var cls = ['f-blu', 'f-acc', 'f-grn'];
    var pts = P.map(function (p) { return E('circle', { cx: p[0], cy: p[1], r: 5.5, 'class': 'f-mut' }, svg); });
    var cs = [0, 1, 2].map(function (j) { return E('path', { d: 'M-9,0 L9,0 M0,-9 L0,9', 'class': 's-ink', 'stroke-width': 4 }, svg); });
    var cap = T(svg, 580, 30, '', 'tx tx-s tx-b');
    T(svg, 320, 252, 'No labels: the algorithm groups points that are close together (k-means).', 'tx tx-s');
    return {
      period: 12, still: 11,
      draw: function (t) {
        var k = Math.min(4, Math.floor(seg(t, 1.5, 11) * 5)), f = ease(seg((t - 1.5) % 1.9, 0.8, 1.6));
        pts.forEach(function (p, i) { A(p, { 'class': t < 1.5 ? 'f-mut' : cls[asg[k][i]] }); });
        cs.forEach(function (c, j) {
          var a = steps[t < 1.5 ? 0 : k], b = steps[t < 1.5 ? 0 : k + 1];
          c.setAttribute('transform', 'translate(' + lerp(a[j][0], b[j][0], t < 1.5 ? 0 : f) + ',' + lerp(a[j][1], b[j][1], t < 1.5 ? 0 : f) + ')');
          A(c, { 'class': t < 1.5 ? 's-ink' : cls[j].replace('f-', 's-') });
        });
        cap.textContent = t < 1.5 ? 'unlabelled data' : 'round ' + (k + 1);
      }
    };
  };

  FIG['reinforcement'] = function (svg) {
    view(svg, 640, 260);
    var cols = 6, rows = 4, S = 50, x0 = 30, y0 = 25;
    var pits = { '2,1': 1, '3,3': 1, '4,1': 1 };
    for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++) {
      var k = i + ',' + j;
      E('rect', { x: x0 + i * S, y: y0 + j * S, width: S - 3, height: S - 3, rx: 5, 'class': pits[k] ? 'f-acc-l s-acc' : 'f-surf s-line' }, svg);
      if (pits[k]) T(svg, x0 + i * S + 23, y0 + j * S + 29, '−10', 'tx tx-s tx-acc');
    }
    T(svg, x0 + 23, y0 + 3 * S + 29, 'start', 'tx tx-s');
    E('rect', { x: x0 + 5 * S, y: y0, width: S - 3, height: S - 3, rx: 5, 'class': 'f-grn-l s-grn' }, svg);
    T(svg, x0 + 5 * S + 23, y0 + 29, '+10', 'tx tx-s tx-grn');
    var eps = [
      [[0, 3], [1, 3], [1, 2], [2, 2], [2, 1]],
      [[0, 3], [0, 2], [1, 2], [1, 1], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [4, 2], [5, 2], [5, 1], [5, 0]],
      [[0, 3], [0, 2], [1, 2], [1, 1], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]]
    ];
    var res = [['fell in a pit: −10', -10], ['reached the goal: +10 − 12 steps', -2], ['reached the goal: +10 − 8 steps', 2]];
    var trail = E('polyline', { fill: 'none', 'class': 's-blu', 'stroke-width': 3, opacity: 0.5 }, svg);
    var ag = E('circle', { r: 12, 'class': 'f-blu' }, svg);
    var t1 = T(svg, 510, 70, '', 'tx tx-b'), t2 = T(svg, 510, 100, '', 'tx tx-s'), t3 = T(svg, 510, 124, '', 'tx tx-s tx-b');
    T(svg, 510, 170, 'Each step costs −1.', 'tx tx-s'); T(svg, 510, 190, 'The agent keeps what', 'tx tx-s'); T(svg, 510, 206, 'earned more reward.', 'tx tx-s');
    var dur = [3, 6.2, 4.6], tot = dur.reduce(function (a, b) { return a + b; }, 0);
    function cxy(c) { return [x0 + c[0] * S + 23, y0 + c[1] * S + 23]; }
    return {
      period: tot + 1, still: tot,
      draw: function (t) {
        var e = 0, tt = t;
        while (e < 2 && tt > dur[e]) { tt -= dur[e]; e++; }
        var path = eps[e], u = seg(tt, 0.2, dur[e] - 1), n = (path.length - 1) * u, k = Math.floor(n), f = n - k;
        var a = cxy(path[k]), b = cxy(path[Math.min(k + 1, path.length - 1)]);
        A(ag, { cx: lerp(a[0], b[0], f), cy: lerp(a[1], b[1], f) });
        A(trail, { points: path.slice(0, k + 1).map(cxy).concat([[lerp(a[0], b[0], f), lerp(a[1], b[1], f)]]).map(function (p) { return p.join(','); }).join(' ') });
        t1.textContent = 'Episode ' + (e + 1);
        var done = u >= 1;
        t2.textContent = done ? res[e][0] : 'exploring…';
        t3.textContent = done ? 'total reward ' + res[e][1] : '';
      }
    };
  };

  /* ---------- 1.5 Neural networks and deep learning ---------- */

  FIG['neuron'] = function (svg) {
    view(svg, 640, 240);
    var sets = [[[1, 0.8], [0.5, -0.4], [2, 0.3]], [[0, 0.8], [1, -0.4], [0.5, 0.3]]];
    var ins = [], ws = [], lines = [];
    for (var i = 0; i < 3; i++) {
      var y = 50 + i * 70;
      lines.push(E('line', { x1: 110, y1: y, x2: 300, y2: 120, 'class': 's-line', 'stroke-width': 3 }, svg));
      E('circle', { cx: 80, cy: y, r: 26, 'class': 'f-surf s-blu', 'stroke-width': 2 }, svg);
      ins.push(T(svg, 80, y + 5, '', 'tx tx-b tx-m'));
      ws.push(T(svg, 200, 0, '', 'tx tx-s tx-m'));
      T(svg, 30, y + 5, 'x' + (i + 1), 'tx tx-s');
    }
    E('circle', { cx: 330, cy: 120, r: 36, 'class': 'f-surf s-ink', 'stroke-width': 2 }, svg);
    T(svg, 330, 116, 'Σ', 'tx tx-q2'); var sum = T(svg, 330, 138, '', 'tx tx-s tx-m');
    arrow(svg, 366, 120, 420, 120);
    box(svg, 420, 96, 90, 48, 'activation\n(ReLU)', 'f-surf s-ink', 'tx tx-s tx-b');
    arrow(svg, 510, 120, 548, 120);
    E('circle', { cx: 580, cy: 120, r: 28, 'class': 'f-surf s-acc', 'stroke-width': 2 }, svg);
    var out = T(svg, 580, 125, '', 'tx tx-b tx-m');
    var pulses = [0, 1, 2].map(function () { return E('circle', { r: 5, 'class': 'f-blu' }, svg); });
    var form = T(svg, 320, 228, '', 'tx tx-s tx-m');
    return {
      period: 12, still: 5.5,
      draw: function (t) {
        var s = sets[t < 6 ? 0 : 1], tt = t % 6, tot = 0;
        for (var i = 0; i < 3; i++) {
          var y = 50 + i * 70;
          ins[i].textContent = s[i][0];
          A(ws[i], { x: 165, y: y + (120 - y) * (55 / 190) - 9 }); ws[i].textContent = 'w=' + s[i][1];
          var u = seg(tt, 0.5, 2);
          A(pulses[i], { cx: lerp(106, 296, u), cy: lerp(y, 120, u) }); vis(pulses[i], u > 0 && u < 1 ? 1 : 0);
          A(lines[i], { 'stroke-width': 1 + 5 * Math.abs(s[i][1]), 'class': s[i][1] < 0 ? 's-acc-l' : 's-blu-l' });
          tot += s[i][0] * s[i][1];
        }
        tot = Math.round(tot * 100) / 100;
        sum.textContent = tt > 2 ? tot.toFixed(2) : '';
        out.textContent = tt > 3.2 ? Math.max(0, tot).toFixed(2) : '';
        form.textContent = tt > 2 ? s.map(function (p) { return p[0] + '×' + p[1]; }).join(' + ') + ' = ' + tot.toFixed(2) + ',  ReLU keeps it if positive' : '';
      }
    };
  };

  FIG['network'] = function (svg) {
    view(svg, 640, 280);
    var L = [3, 5, 5, 2], xs = [70, 230, 390, 550], nodes = [];
    L.forEach(function (n, l) {
      var col = [];
      for (var i = 0; i < n; i++) col.push([xs[l], 140 + (i - (n - 1) / 2) * 48]);
      nodes.push(col);
    });
    var edges = [];
    for (var l = 0; l < 3; l++) nodes[l].forEach(function (a) { nodes[l + 1].forEach(function (b) { edges.push([l, a, b, E('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'class': 's-line', 'stroke-width': 1.2 }, svg)]); }); });
    var pulses = edges.map(function (e) { return E('circle', { r: 3.2, 'class': 'f-acc' }, svg); });
    var nc = nodes.map(function (col, l) { return col.map(function (p) { return E('circle', { cx: p[0], cy: p[1], r: 15, 'class': 'f-surf s-ink', 'stroke-width': 2 }, svg); }); });
    ['input', 'hidden layer 1', 'hidden layer 2', 'output'].forEach(function (s, l) { T(svg, xs[l], 268, s, 'tx tx-s tx-b'); });
    var o1 = T(svg, 610, 120, '', 'tx tx-s', 'end'), o2 = T(svg, 610, 168, '', 'tx tx-s', 'end');
    A(o1, { x: 600, 'text-anchor': 'start' }); A(o2, { x: 600, 'text-anchor': 'start' });
    var r = rng(3), act = nodes.map(function (col) { return col.map(function () { return r(); }); });
    return {
      period: 6, still: 5,
      draw: function (t) {
        edges.forEach(function (e, i) {
          var u = seg(t, 0.4 + e[0] * 1.3, 1.5 + e[0] * 1.3);
          A(pulses[i], { cx: lerp(e[1][0], e[2][0], u), cy: lerp(e[1][1], e[2][1], u) });
          vis(pulses[i], u > 0 && u < 1 ? 0.9 : 0);
        });
        nc.forEach(function (col, l) {
          var on = seg(t, l === 0 ? 0 : 1.5 + (l - 1) * 1.3, l === 0 ? 0.4 : 1.9 + (l - 1) * 1.3);
          col.forEach(function (c, i) {
            var a = l === 3 ? (i === 0 ? 0.92 : 0.08) : act[l][i];
            A(c, { 'class': on > 0 && a > 0.4 ? 'f-acc-l s-acc' : 'f-surf s-ink' });
          });
        });
        var done = t > 5.3 - 1.3;
        o1.textContent = done ? 'cat 0.92' : ''; o2.textContent = done ? 'dog 0.08' : '';
      }
    };
  };

  FIG['feature-layers'] = function (svg) {
    view(svg, 640, 220);
    var titles = ['pixels', 'edges', 'shapes', 'object'], P = [];
    for (var i = 0; i < 4; i++) {
      var x = 12 + i * 158, g = E('g', {}, svg);
      E('rect', { x: x, y: 20, width: 140, height: 140, rx: 10, 'class': 'f-surf s-line' }, g);
      T(svg, x + 70, 184, (i + 1) + '. ' + titles[i], 'tx tx-s tx-b');
      if (i < 3) arrow(svg, x + 142, 90, x + 156, 90);
      P.push(g);
    }
    var r = rng(9);
    for (var a = 0; a < 8; a++) for (var b = 0; b < 8; b++) { var v = Math.floor(80 + r() * 150); E('rect', { x: 26 + a * 14.5, y: 34 + b * 14.5, width: 13, height: 13, fill: 'rgb(' + v + ',' + v + ',' + v + ')' }, P[0]); }
    [[190, 60, 215, 40], [230, 40, 255, 60], [195, 110, 230, 120], [240, 120, 270, 105], [205, 85, 255, 85], [215, 140, 245, 140]].forEach(function (l) { E('line', { x1: l[0], y1: l[1], x2: l[2], y2: l[3], 'class': 's-ink', 'stroke-width': 3, 'stroke-linecap': 'round' }, P[1]); });
    E('path', { d: 'M350,70 L362,40 L376,68 Z M406,68 L420,40 L432,70 Z', 'class': 'f-none s-ink', fill: 'none', 'stroke-width': 3 }, P[2]);
    E('circle', { cx: 375, cy: 110, r: 9, fill: 'none', 'class': 's-ink', 'stroke-width': 3 }, P[2]);
    E('circle', { cx: 410, cy: 110, r: 9, fill: 'none', 'class': 's-ink', 'stroke-width': 3 }, P[2]);
    E('path', { d: 'M383,135 Q392,142 401,135', fill: 'none', 'class': 's-ink', 'stroke-width': 3 }, P[2]);
    var cx = 548, cy = 95;
    E('path', { d: 'M' + (cx - 40) + ',' + (cy - 20) + ' L' + (cx - 34) + ',' + (cy - 58) + ' L' + (cx - 10) + ',' + (cy - 36) + ' Z M' + (cx + 40) + ',' + (cy - 20) + ' L' + (cx + 34) + ',' + (cy - 58) + ' L' + (cx + 10) + ',' + (cy - 36) + ' Z', 'class': 'f-acc' }, P[3]);
    E('circle', { cx: cx, cy: cy, r: 44, 'class': 'f-acc' }, P[3]);
    E('circle', { cx: cx - 16, cy: cy - 6, r: 6, 'class': 'f-ink' }, P[3]); E('circle', { cx: cx + 16, cy: cy - 6, r: 6, 'class': 'f-ink' }, P[3]);
    E('path', { d: 'M' + (cx - 5) + ',' + (cy + 8) + ' L' + (cx + 5) + ',' + (cy + 8) + ' L' + cx + ',' + (cy + 14) + ' Z', 'class': 'f-ink' }, P[3]);
    T(svg, 320, 212, 'Each layer combines the patterns found by the layer before it.', 'tx tx-s');
    return {
      period: 8, still: 7,
      draw: function (t) { P.forEach(function (g, i) { vis(g, 0.15 + 0.85 * seg(t, i * 1.4, i * 1.4 + 0.8)); }); }
    };
  };

  /* ---------- 1.6 Training, testing and overfitting ---------- */

  FIG['train-inference'] = function (svg) {
    view(svg, 640, 240);
    T(svg, 20, 30, 'Training: slow, expensive, done once (and repeated now and then)', 'tx tx-b', 'start');
    box(svg, 20, 50, 110, 60, 'lots of\nexamples', 'f-surf s-blu', 'tx tx-s tx-b');
    var m1 = box(svg, 250, 50, 110, 60, 'model\nlearning', 'f-surf s-ink', 'tx tx-s tx-b');
    arrow(svg, 130, 80, 250, 80);
    E('rect', { x: 400, y: 72, width: 220, height: 16, rx: 4, 'class': 'f-grid' }, svg);
    var pb = E('rect', { x: 400, y: 72, height: 16, rx: 4, 'class': 'f-acc' }, svg);
    var pt = T(svg, 510, 108, '', 'tx tx-s');
    T(svg, 20, 150, 'Inference: fast and cheap, every time someone uses the model', 'tx tx-b', 'start');
    box(svg, 20, 170, 110, 50, 'one input', 'f-surf s-blu', 'tx tx-s tx-b');
    box(svg, 250, 170, 110, 50, 'trained\nmodel', 'f-surf s-acc', 'tx tx-s tx-b');
    box(svg, 480, 170, 110, 50, 'answer', 'f-surf s-grn', 'tx tx-s tx-b');
    arrow(svg, 130, 195, 250, 195); arrow(svg, 360, 195, 480, 195);
    var dots = [];
    for (var i = 0; i < 8; i++) dots.push(E('circle', { r: 4, 'class': 'f-blu' }, svg));
    var q = E('circle', { r: 6, 'class': 'f-blu' }, svg);
    return {
      period: 8, still: 7.5,
      draw: function (t) {
        dots.forEach(function (d, i) { var u = ((t * 0.9 + i / 8) % 1); A(d, { cx: lerp(130, 250, u), cy: 80 + Math.sin(i * 2.1) * 12 }); });
        A(pb, { width: 220 * seg(t, 0, 7.5) });
        pt.textContent = 'training ' + Math.round(100 * seg(t, 0, 7.5)) + '% done (for a large model: weeks)';
        var u = (t % 1.6) / 1.6;
        A(q, { cx: u < 0.5 ? lerp(130, 250, u * 2) : lerp(360, 480, (u - 0.5) * 2), cy: 195 });
        A(m1.r, { 'stroke-dashoffset': -t * 20, 'stroke-dasharray': '6 4' });
      }
    };
  };

  FIG['data-split'] = function (svg) {
    view(svg, 640, 220);
    var n = 20, sq = [], r = rng(2), order = [];
    for (var i = 0; i < n; i++) order.push(i);
    for (i = n - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var tmp = order[i]; order[i] = order[j]; order[j] = tmp; }
    for (i = 0; i < n; i++) sq.push(E('rect', { width: 24, height: 24, rx: 4, 'class': 'f-mut' }, svg));
    var lab = [T(svg, 0, 0, 'training: 70%', 'tx tx-s tx-b tx-blu'), T(svg, 0, 0, 'validation: 15%', 'tx tx-s tx-b tx-grn'), T(svg, 0, 0, 'test: 15%', 'tx tx-s tx-b tx-acc')];
    var d1 = T(svg, 320, 190, 'Train on the blue part, tune settings with the green part,', 'tx tx-s');
    var d2 = T(svg, 320, 208, 'and look at the orange part only once, at the very end.', 'tx tx-s');
    function group(k) { return k < 14 ? 0 : k < 17 ? 1 : 2; }
    return {
      period: 9, still: 8,
      draw: function (t) {
        var u = ease(seg(t, 1, 2.4)), v = ease(seg(t, 3, 4.4));
        for (var i = 0; i < n; i++) {
          var pos = Math.round(lerp(i, order.indexOf(i), u)), k = order.indexOf(i), g = group(k);
          var xa = 70 + i * 25, xb = 70 + k * 25 + g * 24 * v;
          A(sq[i], { x: lerp(xa, xb, u), y: 60, 'class': v > 0 ? ['f-blu', 'f-grn', 'f-acc'][g] : 'f-mut' });
        }
        A(lab[0], { x: 70 + 7 * 25, y: 120 }); A(lab[1], { x: 70 + 15.5 * 25 + 24, y: 120 }); A(lab[2], { x: 70 + 18.5 * 25 + 48, y: 120 });
        lab.forEach(function (l) { vis(l, v); });
        vis(d1, seg(t, 4.5, 5.2)); vis(d2, seg(t, 4.5, 5.2));
      }
    };
  };

  FIG['overfit'] = function (svg) {
    view(svg, 640, 250);
    var r = rng(21), pts = [], test = [];
    function f(x) { return Math.sin(x * 1.1) * 1.5 + 2.5; }
    for (var i = 0; i < 9; i++) { var x = 0.4 + i * 0.6; pts.push([x, f(x) + (r() - 0.5) * 0.9]); }
    for (i = 0; i < 4; i++) { var x2 = 0.7 + i * 1.25; test.push([x2, f(x2) + (r() - 0.5) * 0.5]); }
    var titles = ['Too simple (underfits)', 'Just right', 'Too complex (overfits)'];
    function lagr(x) {
      var s = 0;
      for (var i = 0; i < pts.length; i++) { var l = 1; for (var j = 0; j < pts.length; j++) if (j !== i) l *= (x - pts[j][0]) / (pts[i][0] - pts[j][0]); s += l * pts[i][1]; }
      return s;
    }
    var mean = pts.reduce(function (a, p) { return a + p[1]; }, 0) / pts.length;
    function wiggly(x) { return lagr(x) + 1.3 * Math.sin(Math.PI * (x - 0.4) / 0.6); }
    var models = [function () { return mean; }, f, wiggly];
    var curves = [], tdots = [];
    for (var p = 0; p < 3; p++) {
      var ox = 10 + p * 210, W = 200, H = 170, oy = 30;
      E('rect', { x: ox, y: oy, width: W, height: H, rx: 8, 'class': 'f-surf s-line' }, svg);
      T(svg, ox + W / 2, 20, titles[p], 'tx tx-s tx-b');
      var X = function (x) { return ox + 8 + x * 35; }, Y = function (y) { return oy + H - 12 - y * 30; };
      var d = '';
      for (var k = 0; k <= 80; k++) { var xx = 0.3 + k * (5.2 / 80), yy = clamp(models[p](xx), -0.3, 5.3); d += (k ? 'L' : 'M') + X(xx).toFixed(1) + ',' + Y(yy).toFixed(1); }
      var c = E('path', { d: d, fill: 'none', 'class': 's-ink', 'stroke-width': 2.5 }, svg);
      curves.push(c);
      pts.forEach(function (q) { E('circle', { cx: X(q[0]), cy: Y(q[1]), r: 4, 'class': 'f-blu' }, svg); });
      tdots.push(test.map(function (q) { return E('rect', { x: X(q[0]) - 4, y: Y(q[1]) - 4, width: 8, height: 8, 'class': 'f-acc' }, svg); }));
    }
    T(svg, 320, 222, '● training points   ■ new test points', 'tx tx-s');
    var verdict = T(svg, 320, 242, '', 'tx tx-s tx-b');
    var lens = [];
    return {
      period: 10, still: 9,
      draw: function (t) {
        curves.forEach(function (c, i) {
          if (!lens[i]) lens[i] = c.getTotalLength();
          A(c, { 'stroke-dasharray': lens[i], 'stroke-dashoffset': lens[i] * (1 - ease(seg(t, 0.5 + i * 1.2, 2 + i * 1.2))) });
        });
        tdots.forEach(function (g) { g.forEach(function (d) { vis(d, seg(t, 5.5, 6.2)); }); });
        verdict.textContent = t > 6.5 ? 'The overfit curve hits every training point but misses the new ones.' : '';
      }
    };
  };

  /* ---------- 1.7 Generative AI and LLMs ---------- */

  FIG['tokens-split'] = function (svg) {
    view(svg, 640, 190);
    var toks = ['Machine', ' learning', ' models', ' read', ' tok', 'ens', ',', ' not', ' words', '.'];
    var ids = [21103, 6975, 4211, 1373, 11241, 641, 11, 539, 4339, 13];
    var full = toks.join('');
    var whole = T(svg, 320, 50, full, 'tx tx-b tx-big');
    var x = 320 - (toks.reduce(function (a, s) { return a + Math.max(20, s.length * 8 + 12) + 5; }, 0) - 5) / 2, chips = [];
    toks.forEach(function (s, i) {
      var w = Math.max(20, s.length * 8 + 12);
      var g = E('g', {}, svg);
      E('rect', { x: x, y: 85, width: w, height: 32, rx: 6, 'class': ['f-blu-l s-blu', 'f-acc-l s-acc', 'f-grn-l s-grn', 'f-pur-l s-pur'][i % 4] }, g);
      T(g, x + w / 2, 106, s.replace(' ', '␣'), 'tx tx-m tx-s');
      var id = T(g, x + w / 2, 140, ids[i], 'tx tx-m tx-s tx-mut');
      chips.push({ g: g, id: id });
      x += w + 5;
    });
    var note = T(svg, 320, 178, '10 tokens. ␣ marks a space; "tokens" became two pieces. The numbers are the token IDs the model sees.', 'tx tx-s');
    return {
      period: 8, still: 7,
      draw: function (t) {
        vis(whole, 1 - seg(t, 1, 1.6) * 0.65);
        chips.forEach(function (c, i) { vis(c.g, seg(t, 1.2 + i * 0.2, 1.6 + i * 0.2)); vis(c.id, seg(t, 4, 4.6)); });
        vis(note, seg(t, 4.6, 5.2));
      }
    };
  };

  FIG['next-token'] = function (svg) {
    view(svg, 640, 260);
    var steps = [
      { prompt: 'The capital of France is', c: [[' Paris', 0.86], [' a', 0.05], [' the', 0.04], [' located', 0.03], [' one', 0.02]] },
      { prompt: 'The capital of France is Paris', c: [['.', 0.62], [',', 0.24], [' and', 0.07], [' (', 0.04], ['!', 0.03]] }
    ];
    E('rect', { x: 20, y: 20, width: 600, height: 44, rx: 8, 'class': 'f-surf s-line' }, svg);
    var txt = T(svg, 36, 48, '', 'tx tx-b tx-m', 'start');
    var cur = E('rect', { y: 30, width: 9, height: 24, 'class': 'f-acc' }, svg);
    T(svg, 20, 92, 'The model gives every possible next token a probability:', 'tx tx-s', 'start');
    var rows = [];
    for (var i = 0; i < 5; i++) {
      var y = 108 + i * 28;
      rows.push({ lab: T(svg, 120, y + 15, '', 'tx tx-m tx-s', 'end'), bg: E('rect', { x: 130, y: y, width: 380, height: 20, rx: 4, 'class': 'f-grid' }, svg), bar: E('rect', { x: 130, y: y, height: 20, rx: 4, 'class': 'f-blu' }, svg), p: T(svg, 520, y + 15, '', 'tx tx-m tx-s', 'start') });
    }
    var pick = T(svg, 320, 254, '', 'tx tx-s tx-b');
    return {
      period: 12, still: 5.5,
      draw: function (t) {
        var k = t < 6 ? 0 : 1, tt = t % 6, s = steps[k], u = ease(seg(tt, 0.6, 1.8));
        var shown = s.prompt + (tt > 4 ? s.c[0][0] : '');
        txt.textContent = shown;
        var w = txt.getComputedTextLength ? txt.getComputedTextLength() : shown.length * 8;
        A(cur, { x: 38 + w }); vis(cur, Math.floor(t * 2) % 2 ? 1 : 0.2);
        rows.forEach(function (r, i) {
          r.lab.textContent = JSON.stringify(s.c[i][0]);
          A(r.bar, { width: 380 * s.c[i][1] * u, 'class': tt > 3 && i === 0 ? 'f-acc' : 'f-blu' });
          r.p.textContent = (s.c[i][1] * u).toFixed(2);
        });
        pick.textContent = tt > 3 ? 'Pick one (usually a likely one), add it to the text, and repeat.' : '';
      }
    };
  };

  FIG['context-window'] = function (svg) {
    view(svg, 640, 200);
    var N = 34, W = 16, G = 2, x0 = 14, win = 16, sq = [];
    for (var i = 0; i < N; i++) sq.push(E('rect', { y: 80, width: W, height: 34, rx: 3, 'class': 'f-grid' }, svg));
    var frame = E('rect', { y: 70, height: 54, rx: 8, fill: 'none', 'class': 's-acc', 'stroke-width': 3 }, svg);
    var lab = T(svg, 0, 60, 'context window: what the model can see right now', 'tx tx-s tx-b tx-acc');
    T(svg, 320, 160, 'Prompt, documents, chat history and the reply all share the window.', 'tx tx-s');
    T(svg, 320, 180, 'When it is full, the oldest tokens drop out of view (or must be summarised).', 'tx tx-s');
    return {
      period: 10, still: 9,
      draw: function (t) {
        var n = Math.min(N, Math.floor(4 + seg(t, 0.5, 8.5) * (N - 4)));
        var start = Math.max(0, n - win);
        for (var i = 0; i < N; i++) {
          A(sq[i], { x: x0 + i * (W + G), 'class': i >= n ? 'f-none' : i < start ? 'f-mut-l' : 'f-blu' });
          vis(sq[i], i < n ? (i < start ? 0.35 : 1) : 0);
        }
        var fx = x0 + start * (W + G) - 5, fw = win * (W + G) + 8;
        A(frame, { x: fx, width: fw }); A(lab, { x: clamp(fx + fw / 2, 190, 450) });
      }
    };
  };

  FIG['chat-flow'] = function (svg) {
    view(svg, 640, 268);
    var parts = [['System prompt: rules and role', 'f-pur-l s-pur'], ['Earlier messages', 'f-grid s-line'], ['Retrieved documents (optional)', 'f-grn-l s-grn'], ['Your new message', 'f-blu-l s-blu']];
    T(svg, 130, 24, 'Everything sent each time', 'tx tx-b');
    var P = parts.map(function (p, i) { return box(svg, 20, 40 + i * 48, 220, 38, p[0], p[1], 'tx tx-s tx-b'); });
    var brace = E('path', { d: 'M248,40 q12,0 12,12 v62 q0,8 10,8 q-10,0 -10,8 v62 q0,12 -12,12', fill: 'none', 'class': 's-mut', 'stroke-width': 2 }, svg);
    arrow(svg, 272, 122, 330, 122);
    var model = box(svg, 330, 92, 110, 60, 'LLM', 'f-surf s-ink', 'tx tx-b tx-big');
    arrow(svg, 440, 122, 470, 122);
    E('rect', { x: 470, y: 60, width: 160, height: 124, rx: 8, 'class': 'f-surf s-acc' }, svg);
    T(svg, 550, 82, 'Reply, token by token', 'tx tx-s tx-b');
    var words = 'The match moved to Sunday at 10 because rain is forecast.'.split(' ');
    var lines = [T(svg, 482, 108, '', 'tx tx-s', 'start'), T(svg, 482, 126, '', 'tx tx-s', 'start'), T(svg, 482, 144, '', 'tx tx-s', 'start')];
    T(svg, 320, 258, 'The model keeps no memory between calls: the app resends the conversation every time.', 'tx tx-s');
    return {
      period: 10, still: 9,
      draw: function (t) {
        P.forEach(function (b, i) { vis(b.g, seg(t, i * 0.5, i * 0.5 + 0.4)); });
        vis(brace, seg(t, 2, 2.4));
        A(model.r, { 'class': t > 2.5 && t < 4 ? 'f-acc-l s-acc' : 'f-surf s-ink' });
        var n = Math.floor(words.length * seg(t, 3.5, 8));
        var s = words.slice(0, n), L = [[], [], []], li = 0, len = 0;
        s.forEach(function (w) { if (len + w.length > 20 && li < 2) { li++; len = 0; } L[li].push(w); len += w.length + 1; });
        lines.forEach(function (l, i) { l.textContent = L[i].join(' '); });
      }
    };
  };

  /* ---------- 1.8 Limits and responsible AI ---------- */

  FIG['data-bias'] = function (svg) {
    view(svg, 640, 240);
    T(svg, 150, 24, 'Training recordings', 'tx tx-b');
    var r = rng(4), dots = [];
    for (var i = 0; i < 40; i++) dots.push([30 + (i % 10) * 24, 50 + Math.floor(i / 10) * 26, i % 10 === 9 || i === 4 ? 1 : 0]);
    var D = dots.map(function (d) { return E('circle', { cx: d[0], cy: d[1], r: 8, 'class': d[2] ? 'f-acc' : 'f-blu' }, svg); });
    T(svg, 150, 170, '● accent A: 34 recordings', 'tx tx-s tx-blu'); T(svg, 150, 188, '● accent B: 6 recordings', 'tx tx-s tx-acc');
    arrow(svg, 262, 90, 296, 90);
    var m = box(svg, 296, 60, 90, 60, 'speech\nmodel', 'f-surf s-ink', 'tx tx-s tx-b');
    arrow(svg, 386, 90, 410, 90);
    T(svg, 530, 24, 'Words recognised wrongly', 'tx tx-b');
    var bars = [['accent A', 0.05, 'f-blu'], ['accent B', 0.24, 'f-acc']].map(function (b, i) {
      var y = 60 + i * 50;
      T(svg, 474, y + 16, b[0], 'tx tx-s', 'end');
      E('rect', { x: 484, y: y, width: 136, height: 22, rx: 4, 'class': 'f-grid' }, svg);
      return { r: E('rect', { x: 484, y: y, height: 22, rx: 4, 'class': b[2] }, svg), v: b[1], t: T(svg, 484, y + 40, '', 'tx tx-s tx-m', 'start') };
    });
    var note = T(svg, 320, 226, 'Illustrative numbers: a group that is rare in the data gets worse results.', 'tx tx-s');
    return {
      period: 8, still: 7,
      draw: function (t) {
        D.forEach(function (d, i) { vis(d, seg(t, i * 0.02, i * 0.02 + 0.3)); });
        A(m.r, { 'class': t > 1.5 && t < 3 ? 'f-acc-l s-acc' : 'f-surf s-ink' });
        bars.forEach(function (b) { var u = ease(seg(t, 3, 4.5)); A(b.r, { width: 136 * b.v / 0.3 * u }); b.t.textContent = u > 0 ? Math.round(100 * b.v * u) + '%' : ''; });
        vis(note, seg(t, 4.5, 5));
      }
    };
  };

  FIG['hallucination'] = function (svg) {
    view(svg, 640, 250);
    box(svg, 20, 20, 600, 36, 'Question: "When did our Pune office open?"', 'f-surf s-blu', 'tx tx-s tx-b');
    T(svg, 160, 84, 'Model on its own', 'tx tx-b'); T(svg, 480, 84, 'Model given the right document', 'tx tx-b');
    E('line', { x1: 320, y1: 70, x2: 320, y2: 240, 'class': 's-line', 'stroke-dasharray': '4 4' }, svg);
    var doc = box(svg, 360, 100, 240, 40, 'Doc: "Pune office opened 3 March 2021"', 'f-grn-l s-grn', 'tx tx-s');
    var a1 = 'It opened in 2015.', a2 = 'It opened on 3 March 2021 [doc].';
    E('rect', { x: 20, y: 150, width: 280, height: 44, rx: 8, 'class': 'f-surf s-line' }, svg);
    E('rect', { x: 340, y: 150, width: 280, height: 44, rx: 8, 'class': 'f-surf s-line' }, svg);
    var l = T(svg, 36, 178, '', 'tx tx-s tx-b', 'start'), rr = T(svg, 356, 178, '', 'tx tx-s tx-b', 'start');
    var v1 = T(svg, 160, 222, '✗ fluent, confident and made up', 'tx tx-s tx-b tx-acc');
    var v2 = T(svg, 480, 222, '✓ grounded in a source you can check', 'tx tx-s tx-b tx-grn');
    return {
      period: 9, still: 8,
      draw: function (t) {
        l.textContent = a1.slice(0, Math.floor(a1.length * seg(t, 0.8, 2.5)));
        vis(v1, seg(t, 2.8, 3.3));
        vis(doc.g, seg(t, 3.5, 4));
        rr.textContent = a2.slice(0, Math.floor(a2.length * seg(t, 4.3, 6.5)));
        vis(v2, seg(t, 6.8, 7.3));
      }
    };
  };

  /* ---------- 1.9 Key terms ---------- */

  FIG['ai-lifecycle'] = function (svg) {
    view(svg, 640, 280);
    var st = [['Define the\nproblem', 'what decision? how to measure success?'], ['Collect and\nclean data', 'enough, correct, representative examples'], ['Train', 'the model learns its parameters'], ['Evaluate', 'test on data it has never seen'], ['Deploy', 'put it into a product (inference)'], ['Monitor', 'watch accuracy, drift, cost and complaints']];
    var cx = 200, cy = 140, R = 105, B = [];
    E('circle', { cx: cx, cy: cy, r: R, fill: 'none', 'class': 's-line', 'stroke-width': 3 }, svg);
    st.forEach(function (s, i) {
      var a = (-90 + i * 60) * Math.PI / 180;
      B.push(box(svg, cx + R * Math.cos(a) - 50, cy + R * Math.sin(a) - 20, 100, 40, s[0], 'f-surf s-line', 'tx tx-s tx-b'));
    });
    var dot = E('circle', { r: 7, 'class': 'f-acc' }, svg);
    var h = T(svg, 460, 120, '', 'tx tx-b tx-big', 'start'), d = T(svg, 460, 146, '', 'tx tx-s', 'start');
    A(h, { x: 380 }); A(d, { x: 380 });
    T(svg, 380, 200, 'Monitoring feeds back into new data,', 'tx tx-s', 'start'); T(svg, 380, 218, 'so the cycle never really ends.', 'tx tx-s', 'start');
    var step = 1.8;
    return {
      period: step * 6, still: step * 3.5,
      draw: function (t) {
        var u = t / (step * 6), a = (-90 + 360 * u) * Math.PI / 180;
        A(dot, { cx: cx + R * Math.cos(a), cy: cy + R * Math.sin(a) });
        var k = Math.round(u * 6) % 6;
        B.forEach(function (b, i) { A(b.r, { 'class': i === k ? 'f-acc-l s-acc' : 'f-surf s-line' }); });
        h.textContent = st[k][0].replace('\n', ' '); d.textContent = st[k][1];
      }
    };
  };

  /* ---------- runner ---------- */

  /* ---------- 1.16 to 1.23: ideas behind today's AI products ---------- */

  FIG['ai-day'] = function (svg) {
    view(svg, 640, 270);
    var S = [['7:00', 'Unlock phone', 'Is this face the owner’s?', 'predicts: a yes or a no'], ['8:30', 'Route to work', 'Which road is fastest right now?', 'predicts: a number of minutes'], ['10:00', 'Inbox', 'Is this email spam?', 'predicts: a category'], ['13:00', 'Card payment', 'Does this payment look like fraud?', 'predicts: a risk score'], ['18:00', 'Draft a reply', 'Which words should come next?', 'generates: new text'], ['21:00', 'Pick a film', 'What will this person enjoy?', 'predicts: a ranking']];
    E('line', { x1: 50, y1: 78, x2: 590, y2: 78, 'class': 's-line', 'stroke-width': 3 }, svg);
    var N = S.map(function (s, i) {
      var x = 50 + i * 108;
      T(svg, x, 40, s[0], 'tx tx-s tx-mut');
      var c = E('circle', { cx: x, cy: 78, r: 9, 'class': 'f-surf s-line', 'stroke-width': 2 }, svg);
      T(svg, x, 108, s[1], 'tx tx-s tx-b');
      return c;
    });
    var dot = E('circle', { r: 7, cy: 78, 'class': 'f-acc' }, svg);
    E('rect', { x: 90, y: 138, width: 460, height: 112, rx: 10, 'class': 'f-surf s-line' }, svg);
    T(svg, 320, 160, 'the question a model answers', 'tx tx-s tx-mut');
    var q = T(svg, 320, 192, '', 'tx tx-b tx-big'), k = T(svg, 320, 228, '', 'tx tx-b tx-blu');
    return {
      period: 15, still: 13.6,
      draw: function (t) {
        var i = Math.min(5, Math.floor(t / 2.4)), u = ease(seg(t - i * 2.4, 0, 0.6)), x0 = 50 + Math.max(0, i - 1) * 108, x1 = 50 + i * 108;
        dot.setAttribute('cx', i ? lerp(x0, x1, u) : x1);
        N.forEach(function (c, j) { c.setAttribute('class', j < i || (j === i && u > 0.9) ? 'f-blu-l s-blu' : 'f-surf s-line'); });
        q.textContent = S[i][2]; k.textContent = S[i][3];
        k.setAttribute('class', i === 4 ? 'tx tx-b tx-acc' : 'tx tx-b tx-blu');
        vis(q, seg(t - i * 2.4, 0.5, 0.9)); vis(k, seg(t - i * 2.4, 1.0, 1.4));
      }
    };
  };

  /* ---------- maths stage: vectors ---------- */
  function plane(svg, ox, oy, u, x0, x1, y0, y1) {
    var g = E('g', {}, svg), i;
    for (i = x0; i <= x1; i++) E('line', { x1: ox + i * u, y1: oy - y0 * u, x2: ox + i * u, y2: oy - y1 * u, 'class': i === 0 ? 's-mut' : 's-line', 'stroke-width': i === 0 ? 1.3 : 0.7 }, g);
    for (i = y0; i <= y1; i++) E('line', { x1: ox + x0 * u, y1: oy - i * u, x2: ox + x1 * u, y2: oy - i * u, 'class': i === 0 ? 's-mut' : 's-line', 'stroke-width': i === 0 ? 1.3 : 0.7 }, g);
    for (i = x0; i <= x1; i++) if (i !== 0) T(g, ox + i * u, oy + 14, String(i).replace('-', '\u2212'), 'tx tx-s tx-mut');
    for (i = y0; i <= y1; i++) if (i !== 0) T(g, ox - 8, oy - i * u + 4, String(i).replace('-', '\u2212'), 'tx tx-s tx-mut', 'end');
    return function (x, y) { return [ox + x * u, oy - y * u]; };
  }
  function dynArrow(svg, cls, w, dash) {
    var l = E('line', { 'class': cls, 'stroke-width': w || 2.8, 'stroke-linecap': 'round', 'stroke-dasharray': dash || null }, svg), h = E('path', { 'class': cls.replace('s-', 'f-') }, svg);
    return {
      set: function (a, b) {
        var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy), s = 11;
        if (len < 3) { vis(l, 0); vis(h, 0); return; } vis(l, 1); vis(h, 1);
        var ang = Math.atan2(dy, dx), bx = b[0] - Math.cos(ang) * 6, by = b[1] - Math.sin(ang) * 6;
        A(l, { x1: a[0], y1: a[1], x2: bx, y2: by });
        h.setAttribute('d', 'M' + b[0] + ',' + b[1] + ' L' + (b[0] - s * Math.cos(ang - 0.42)) + ',' + (b[1] - s * Math.sin(ang - 0.42)) + ' L' + (b[0] - s * Math.cos(ang + 0.42)) + ',' + (b[1] - s * Math.sin(ang + 0.42)) + ' Z');
      },
      vis: function (o) { vis(l, o); vis(h, o); }
    };
  }
  function f1(n) { var r = Math.round(n * 10) / 10; if (r === 0) r = 0; return String(r).replace('-', '\u2212'); }

  FIG['vec-add'] = function (svg) {
    view(svg, 640, 290);
    var P = plane(svg, 50, 255, 40, 0, 6, 0, 5);
    var bg = dynArrow(svg, 's-acc-l', 2, '5 4'), a = dynArrow(svg, 's-blu'), b = dynArrow(svg, 's-acc'), c = dynArrow(svg, 's-grn', 3.2);
    var la = T(svg, 0, 0, 'a', 'tx tx-b tx-blu'), lb = T(svg, 0, 0, 'b', 'tx tx-b tx-acc'), lc = T(svg, 0, 0, 'a + b', 'tx tx-b tx-grn');
    var t1 = T(svg, 330, 70, 'a = (3, 1)', 'tx tx-b tx-blu', 'start'), t2 = T(svg, 330, 98, 'b = (1, 3)', 'tx tx-b tx-acc', 'start');
    var t3 = T(svg, 330, 140, 'Move b so it starts', 'tx', 'start'), t3b = T(svg, 330, 158, 'where a ends.', 'tx', 'start');
    var t4 = T(svg, 330, 200, 'a + b = (3 + 1, 1 + 3)', 'tx tx-b', 'start'), t5 = T(svg, 330, 222, '= (4, 4)', 'tx tx-b tx-grn tx-big', 'start');
    return {
      period: 13, still: 11,
      draw: function (t) {
        var ga = ease(seg(t, 0.4, 1.6)), gb = ease(seg(t, 2, 3.2)), sl = ease(seg(t, 4.2, 6.2)), gc = ease(seg(t, 6.8, 8.2));
        a.set(P(0, 0), P(3 * ga, 1 * ga)); a.vis(ga > 0 ? 1 : 0);
        var o = [3 * sl, 1 * sl]; b.set(P(o[0], o[1]), P(o[0] + 1 * gb, o[1] + 3 * gb)); b.vis(gb > 0 ? 1 : 0);
        bg.set(P(0, 0), P(1, 3)); bg.vis(sl > 0 ? 0.9 : 0);
        c.set(P(0, 0), P(4 * gc, 4 * gc)); c.vis(gc > 0 ? 1 : 0);
        var pa = P(1.7, 0.2), pb = P(o[0] + 0.9, o[1] + 1.5), pc = P(3.0, 2.25);
        A(la, { x: pa[0], y: pa[1] }); vis(la, ga); A(lb, { x: pb[0], y: pb[1] }); vis(lb, gb); A(lc, { x: pc[0], y: pc[1] }); vis(lc, gc);
        vis(t1, ga); vis(t2, gb); vis(t3, seg(t, 4, 4.5)); vis(t3b, seg(t, 4, 4.5)); vis(t4, seg(t, 7, 7.6)); vis(t5, seg(t, 8.2, 8.8));
      }
    };
  };

  FIG['vec-scale'] = function (svg) {
    view(svg, 640, 290);
    var P = plane(svg, 170, 185, 34, -4, 5, -2, 4);
    var base = dynArrow(svg, 's-mut', 2, '5 4'), v = dynArrow(svg, 's-blu', 3.2);
    var k1 = T(svg, 370, 80, '', 'tx tx-b tx-big', 'start'), k2 = T(svg, 370, 112, '', 'tx tx-b tx-blu', 'start'), k3 = T(svg, 370, 160, '', 'tx', 'start'), k4 = T(svg, 370, 215, 'dashed: the original (2, 1)', 'tx tx-s tx-mut', 'start');
    var KT = [0, 1.5, 3.5, 5, 7, 8.5, 10.5, 12, 14], KV = [1, 1, 2, 2, 0.5, 0.5, -1, -1, 1];
    return {
      period: 14, still: 4,
      draw: function (t) {
        var k = 1, i; for (i = 0; i < KT.length - 1; i++) if (t >= KT[i] && t <= KT[i + 1]) k = lerp(KV[i], KV[i + 1], ease(seg(t, KT[i], KT[i + 1])));
        base.set(P(0, 0), P(2, 1)); v.set(P(0, 0), P(2 * k, 1 * k));
        k1.textContent = 'k = ' + f1(k); k2.textContent = f1(k) + ' \u00d7 (2, 1) = (' + f1(2 * k) + ', ' + f1(k) + ')';
        k3.textContent = Math.abs(k - 2) < 0.05 ? 'twice as long, same direction' : Math.abs(k - 0.5) < 0.05 ? 'half as long, same direction' : Math.abs(k + 1) < 0.05 ? 'same length, opposite direction' : Math.abs(k - 1) < 0.05 ? 'unchanged' : '';
      }
    };
  };

  FIG['vec-dot'] = function (svg) {
    view(svg, 640, 290);
    var P = plane(svg, 170, 190, 40, -3, 3, -1, 4);
    var a = dynArrow(svg, 's-blu', 3.2), b = dynArrow(svg, 's-acc', 3.2);
    T(svg, P(3.25, 0.75)[0], P(3.25, 0.75)[1], 'a', 'tx tx-b tx-blu'); var lb = T(svg, 0, 0, 'b', 'tx tx-b tx-acc');
    var v1 = T(svg, 360, 70, '', 'tx tx-b tx-big', 'start'), v2 = T(svg, 360, 100, '', 'tx tx-b', 'start'), v3 = T(svg, 360, 124, '', 'tx tx-s', 'start');
    E('line', { x1: 360, y1: 180, x2: 600, y2: 180, 'class': 's-line', 'stroke-width': 10, 'stroke-linecap': 'round' }, svg);
    var bar = E('line', { x1: 480, y1: 180, x2: 480, y2: 180, 'class': 's-grn', 'stroke-width': 10 }, svg);
    E('line', { x1: 480, y1: 166, x2: 480, y2: 194, 'class': 's-ink', 'stroke-width': 1.6 }, svg);
    T(svg, 480, 212, '0', 'tx tx-s tx-mut'); T(svg, 366, 212, 'negative', 'tx tx-s tx-mut', 'start'); T(svg, 596, 212, 'positive', 'tx tx-s tx-mut', 'end');
    var KT = [0, 1.5, 4.5, 6, 9, 10.5, 14], KV = [0, 0, 90, 90, 180, 180, 0], base = Math.atan2(1, 3);
    return {
      period: 14, still: 5,
      draw: function (t) {
        var r = 0, i; for (i = 0; i < KT.length - 1; i++) if (t >= KT[i] && t <= KT[i + 1]) r = lerp(KV[i], KV[i + 1], ease(seg(t, KT[i], KT[i + 1])));
        var ph = base + r * Math.PI / 180, bx = 3 * Math.cos(ph), by = 3 * Math.sin(ph), d = 3 * bx + 1 * by;
        a.set(P(0, 0), P(3, 1)); b.set(P(0, 0), P(bx, by)); var q = P(bx * 1.13, by * 1.13); A(lb, { x: q[0], y: q[1] + 4 });
        v1.textContent = 'a \u00b7 b = ' + f1(d); v2.textContent = r < 3 ? 'same direction' : Math.abs(r - 90) < 3 ? 'right angle' : r > 177 ? 'opposite directions' : r < 90 ? 'partly the same way' : 'partly opposed';
        v3.textContent = r < 3 ? 'largest positive value' : Math.abs(r - 90) < 3 ? 'exactly zero' : r > 177 ? 'largest negative value' : r < 90 ? 'positive, shrinking' : 'negative, growing';
        A(bar, { x2: 480 + d / 9.49 * 116, 'class': d >= 0 ? 's-grn' : 's-acc' });
      }
    };
  };

  FIG['vec-combo'] = function (svg) {
    view(svg, 640, 290);
    var P = plane(svg, 50, 258, 37, 0, 6, 0, 6);
    var C = [[2, 1], [1, 2], [1, 1], [2, 0.5]], dots = C.map(function (c) { var q = P(2 * c[0] + c[1], c[0] + 2 * c[1]); return E('circle', { cx: q[0], cy: q[1], r: 6, 'class': 'f-grn' }, svg); });
    var gu = dynArrow(svg, 's-blu-l', 2, '5 4'), gv = dynArrow(svg, 's-acc-l', 2, '5 4'), u = dynArrow(svg, 's-blu', 3.2), v = dynArrow(svg, 's-acc', 3.2);
    T(svg, 330, 50, 'u = (2, 1)', 'tx tx-b tx-blu', 'start'); T(svg, 430, 50, 'v = (1, 2)', 'tx tx-b tx-acc', 'start');
    var c1 = T(svg, 330, 100, '', 'tx tx-b tx-big', 'start'), c2 = T(svg, 330, 132, '', 'tx tx-b', 'start'), c3 = T(svg, 330, 156, '', 'tx tx-b tx-grn', 'start');
    T(svg, 330, 210, 'Change a and b and you can', 'tx tx-s', 'start'); T(svg, 330, 228, 'reach any point on the plane.', 'tx tx-s', 'start');
    return {
      period: 15, still: 3,
      draw: function (t) {
        var i = Math.min(3, Math.floor(t / 3.5)), lt = t - i * 3.5, c = C[i], g1 = ease(seg(lt, 0.2, 1.1)), g2 = ease(seg(lt, 1.3, 2.2));
        gu.set(P(0, 0), P(2, 1)); gv.set(P(0, 0), P(1, 2));
        var m = [2 * c[0] * g1, c[0] * g1]; u.set(P(0, 0), P(m[0], m[1])); v.set(P(m[0], m[1]), P(m[0] + c[1] * g2, m[1] + 2 * c[1] * g2)); v.vis(g2 > 0 ? 1 : 0);
        dots.forEach(function (d, j) { vis(d, j < i ? 0.35 : j === i ? seg(lt, 2.2, 2.5) : 0); });
        c1.textContent = 'a = ' + f1(c[0]) + ',  b = ' + f1(c[1]); c2.textContent = f1(c[0]) + ' \u00d7 u + ' + f1(c[1]) + ' \u00d7 v'; c3.textContent = lt > 2.2 ? '= (' + f1(2 * c[0] + c[1]) + ', ' + f1(c[0] + 2 * c[1]) + ')' : '';
      }
    };
  };

  /* ---------- maths stage: matrices ---------- */
  function mtx(svg, x, y, M, cw, ch, hcls) {
    var R = M.length, C = M[0].length, w = C * cw, h = R * ch, hl = [], tx = [], r, c;
    for (r = 0; r < R; r++) { hl.push([]); for (c = 0; c < C; c++) hl[r].push(E('rect', { x: x + c * cw + 2, y: y + r * ch + 2, width: cw - 4, height: ch - 4, rx: 5, 'class': hcls || 'f-blu-l', opacity: 0 }, svg)); }
    E('path', { d: 'M' + (x + 3) + ',' + (y - 2) + ' h-7 v' + (h + 4) + ' h7', 'class': 's-ink', fill: 'none', 'stroke-width': 1.8 }, svg);
    E('path', { d: 'M' + (x + w - 3) + ',' + (y - 2) + ' h7 v' + (h + 4) + ' h-7', 'class': 's-ink', fill: 'none', 'stroke-width': 1.8 }, svg);
    for (r = 0; r < R; r++) { tx.push([]); for (c = 0; c < C; c++) tx[r].push(T(svg, x + c * cw + cw / 2, y + r * ch + ch / 2 + 5, String(M[r][c]).replace('-', '\u2212'), 'tx tx-b')); }
    return { hl: hl, tx: tx, w: w, h: h };
  }

  FIG['mat-table'] = function (svg) {
    view(svg, 640, 290);
    var M = [[1200, 3, 10], [1000, 2, 4], [800, 2, 20], [1500, 4, 2]], x = 120, y = 70, cw = 78, ch = 42, r, c;
    var rowH = E('rect', { x: x - 2, y: y + ch, width: 3 * cw + 4, height: ch, rx: 6, 'class': 'f-blu-l', opacity: 0 }, svg);
    var colH = E('rect', { x: x + 2 * cw, y: y - 2, width: cw, height: 4 * ch + 4, rx: 6, 'class': 'f-acc-l', opacity: 0 }, svg);
    var m = mtx(svg, x, y, M, cw, ch, 'f-grn-l');
    ['area', 'bedrooms', 'age'].forEach(function (h, i) { T(svg, x + i * cw + cw / 2, y - 14, h, 'tx tx-s tx-mut'); });
    for (r = 0; r < 4; r++) T(svg, x - 16, y + r * ch + ch / 2 + 5, 'house ' + (r + 1), 'tx tx-s tx-mut', 'end');
    T(svg, x + 1.5 * cw, y + 4 * ch + 28, '4 rows \u00d7 3 columns: a 4 \u00d7 3 matrix', 'tx tx-s');
    var a1 = T(svg, 400, 110, 'One row = one house', 'tx tx-b tx-blu', 'start'), a2 = T(svg, 400, 132, 'the vector (1000, 2, 4)', 'tx', 'start');
    var b1 = T(svg, 400, 110, 'One column = one feature', 'tx tx-b tx-acc', 'start'), b2 = T(svg, 400, 132, 'every house\u2019s age', 'tx', 'start');
    var c1 = T(svg, 400, 110, 'One entry: row 2, column 3', 'tx tx-b tx-grn', 'start'), c2 = T(svg, 400, 132, 'written a\u2082\u2083 = 4', 'tx', 'start');
    return {
      period: 12, still: 9.5,
      draw: function (t) {
        var A = seg(t, 0.5, 1) * (1 - seg(t, 3.6, 4)), B = seg(t, 4.2, 4.7) * (1 - seg(t, 7.6, 8)), C = seg(t, 8.2, 8.7);
        vis(rowH, A); vis(a1, A); vis(a2, A); vis(colH, B); vis(b1, B); vis(b2, B); vis(m.hl[1][2], C); vis(c1, C); vis(c2, C);
      }
    };
  };

  FIG['mat-vec'] = function (svg) {
    view(svg, 640, 290);
    var cw = 46, ch = 46, y = 60;
    var A = mtx(svg, 70, y, [[2, 1], [1, 3]], cw, ch, 'f-blu-l'), V = mtx(svg, 200, y, [[1], [2]], cw, ch, 'f-acc-l');
    T(svg, 275, y + ch + 5, '=', 'tx tx-b tx-big');
    var Rm = mtx(svg, 305, y, [[4], [7]], cw, ch, 'f-grn-l');
    T(svg, 116, y - 16, 'matrix', 'tx tx-s tx-mut'); T(svg, 223, y - 16, 'vector', 'tx tx-s tx-mut'); T(svg, 328, y - 16, 'result', 'tx tx-s tx-mut');
    var l1 = T(svg, 70, 205, 'Row 1 \u00b7 vector:  2 \u00d7 1 + 1 \u00d7 2 = 4', 'tx tx-b', 'start'), l2 = T(svg, 70, 235, 'Row 2 \u00b7 vector:  1 \u00d7 1 + 3 \u00d7 2 = 7', 'tx tx-b', 'start');
    T(svg, 410, 80, 'Each row of the matrix', 'tx tx-s', 'start'); T(svg, 410, 98, 'is dotted with the vector.', 'tx tx-s', 'start');
    T(svg, 410, 126, 'Two rows in, so two', 'tx tx-s', 'start'); T(svg, 410, 144, 'numbers come out.', 'tx tx-s', 'start');
    return {
      period: 11, still: 9,
      draw: function (t) {
        var p1 = seg(t, 0.6, 1.1), p2 = seg(t, 4.2, 4.7), on1 = p1 * (1 - p2), d1 = seg(t, 2.4, 2.9), d2 = seg(t, 6, 6.5), end = seg(t, 8, 8.5);
        vis(A.hl[0][0], on1); vis(A.hl[0][1], on1); vis(A.hl[1][0], p2 * (1 - end)); vis(A.hl[1][1], p2 * (1 - end));
        vis(V.hl[0][0], Math.max(on1, p2) * (1 - end)); vis(V.hl[1][0], Math.max(on1, p2) * (1 - end));
        vis(l1, p1); vis(l2, p2); vis(Rm.tx[0][0], d1); vis(Rm.hl[0][0], d1 * (1 - p2) + end); vis(Rm.tx[1][0], d2); vis(Rm.hl[1][0], d2);
      }
    };
  };

  FIG['mat-mul'] = function (svg) {
    view(svg, 640, 290);
    var cw = 46, ch = 46, y = 50, a = [[1, 2], [3, 4]], b = [[5, 6], [7, 8]], cc = [[19, 22], [43, 50]];
    var A = mtx(svg, 40, y, a, cw, ch, 'f-blu-l'), B = mtx(svg, 165, y, b, cw, ch, 'f-acc-l');
    T(svg, 284, y + ch + 5, '=', 'tx tx-b tx-big');
    var C = mtx(svg, 312, y, cc, 54, ch, 'f-grn-l');
    T(svg, 86, y - 16, 'A', 'tx tx-b tx-blu'); T(svg, 211, y - 16, 'B', 'tx tx-b tx-acc'); T(svg, 366, y - 16, 'A \u00d7 B', 'tx tx-b tx-grn');
    var cap = T(svg, 40, 195, '', 'tx tx-b', 'start'), calc = T(svg, 40, 225, '', 'tx tx-b tx-big', 'start');
    T(svg, 450, 80, 'Row from A,', 'tx tx-s', 'start'); T(svg, 450, 98, 'column from B,', 'tx tx-s', 'start'); T(svg, 450, 116, 'dot product.', 'tx tx-s', 'start');
    return {
      period: 16, still: 15,
      draw: function (t) {
        var k = Math.min(3, Math.floor(t / 3.5)), lt = t - k * 3.5, i = k >> 1, j = k & 1, r, c, done = t >= 14;
        for (r = 0; r < 2; r++) for (c = 0; c < 2; c++) {
          vis(A.hl[r][c], !done && r === i ? 1 : 0); vis(B.hl[r][c], !done && c === j ? 1 : 0);
          var idx = r * 2 + c, shown = idx < k || (idx === k && lt > 1.6) || done;
          vis(C.tx[r][c], shown ? 1 : 0); vis(C.hl[r][c], !done && idx === k && lt > 1.6 ? 1 : 0);
        }
        cap.textContent = done ? 'Every entry is one row \u00b7 one column.' : 'Row ' + (i + 1) + ' of A \u00b7 column ' + (j + 1) + ' of B';
        calc.textContent = done ? '' : a[i][0] + ' \u00d7 ' + b[0][j] + ' + ' + a[i][1] + ' \u00d7 ' + b[1][j] + ' = ' + cc[i][j];
      }
    };
  };

  FIG['mat-transform'] = function (svg) {
    view(svg, 640, 290);
    var P = plane(svg, 50, 258, 42, 0, 5, 0, 5);
    var sq = E('polygon', { 'class': 'f-grn-l s-grn', 'stroke-width': 1.6, opacity: 0.85 }, svg);
    var e1 = dynArrow(svg, 's-blu', 3.2), e2 = dynArrow(svg, 's-acc', 3.2);
    mtx(svg, 372, 40, [[2, 1], [1, 3]], 40, 34);
    T(svg, 345, 79, 'A =', 'tx tx-b', 'end');
    var l1 = T(svg, 330, 150, '(1, 0) lands on (2, 1): column 1', 'tx tx-s tx-blu', 'start'), l2 = T(svg, 330, 174, '(0, 1) lands on (1, 3): column 2', 'tx tx-s tx-acc', 'start');
    var l3 = T(svg, 330, 212, '', 'tx tx-b tx-grn', 'start'), l4 = T(svg, 330, 234, 'The determinant of A is 5.', 'tx tx-s', 'start');
    function mp(x, y, s) { return P(lerp(x, 2 * x + y, s), lerp(y, x + 3 * y, s)); }
    return {
      period: 12, still: 8,
      draw: function (t) {
        var s = ease(seg(t, 2, 6)) * (1 - ease(seg(t, 10.5, 12)));
        var pts = [mp(0, 0, s), mp(1, 0, s), mp(1, 1, s), mp(0, 1, s)];
        sq.setAttribute('points', pts.map(function (q) { return q[0] + ',' + q[1]; }).join(' '));
        e1.set(pts[0], pts[1]); e2.set(pts[0], pts[3]);
        vis(l1, seg(t, 5.5, 6.2)); vis(l2, seg(t, 5.5, 6.2)); vis(l4, seg(t, 7, 7.6));
        l3.textContent = 'area of the green shape: ' + f1(1 + 4 * s);
      }
    };
  };

  FIG['meaning-map'] = function (svg) {
    view(svg, 640, 290);
    E('rect', { x: 20, y: 20, width: 380, height: 250, rx: 10, 'class': 'f-surf s-line' }, svg);
    T(svg, 210, 262, 'two of the many numbers, drawn as a map (illustration)', 'tx tx-s tx-mut');
    var W = [['mango', 90, 80, 0], ['banana', 130, 110, 0], ['apple', 80, 130, 0], ['bus', 300, 90, 1], ['car', 330, 130, 1], ['train', 280, 140, 1], ['happy', 170, 210, 2], ['glad', 215, 225, 2]], cls = ['f-grn', 'f-blu', 'f-pur'];
    var D = W.map(function (w) { var g = E('g', {}, svg); E('circle', { cx: w[1], cy: w[2], r: 6, 'class': cls[w[3]] }, g); if (w[0] === 'mango') T(g, w[1] - 10, w[2] + 4, w[0], 'tx tx-s tx-b', 'end'); else T(g, w[1] + 10, w[2] + 4, w[0], 'tx tx-s tx-b', 'start'); return g; });
    var L = [0, 1, 2].map(function (i) { return E('line', { x1: 150, y1: 70, x2: W[i][1], y2: W[i][2], 'class': 's-acc', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, svg); });
    var ng = E('g', {}, svg); E('circle', { cx: 150, cy: 70, r: 7, 'class': 'f-acc' }, ng); T(ng, 162, 62, 'papaya', 'tx tx-s tx-b tx-acc', 'start');
    var h = T(svg, 420, 60, '', 'tx tx-b', 'start'), a = T(svg, 420, 90, '', 'tx tx-s', 'start'), b = T(svg, 420, 110, '', 'tx tx-s', 'start'), c = T(svg, 420, 150, '', 'tx tx-s tx-b tx-acc', 'start'), d = T(svg, 420, 170, '', 'tx tx-s', 'start');
    return {
      period: 13, still: 11,
      draw: function (t) {
        D.forEach(function (g, i) { vis(g, seg(t, 0.4 + i * 0.5, 0.8 + i * 0.5)); });
        var ph = t < 5 ? 0 : t < 8 ? 1 : 2;
        h.textContent = ph === 0 ? 'Each word gets numbers' : ph === 1 ? 'A new word arrives' : 'Its neighbours say what it is';
        a.textContent = ph === 0 ? 'Words used in similar' : ph === 1 ? '“papaya” gets its own' : 'Closest: mango, banana,';
        b.textContent = ph === 0 ? 'ways land close together.' : ph === 1 ? 'numbers, and a place.' : 'apple. So: a fruit.';
        c.textContent = ph === 2 ? 'close in numbers' : ''; d.textContent = ph === 2 ? '= close in meaning' : '';
        vis(ng, seg(t, 5.2, 5.8)); L.forEach(function (l, i) { vis(l, seg(t, 8.2 + i * 0.4, 8.6 + i * 0.4)); });
      }
    };
  };

  FIG['rag-flow'] = function (svg) {
    view(svg, 640, 290);
    box(svg, 20, 16, 600, 34, 'Question: “How many days of leave can I carry over?”', 'f-surf s-blu', 'tx tx-s tx-b');
    var st = [['1  Search', 'your documents'], ['2  Pick', 'the best passages'], ['3  Add them', 'to the prompt'], ['4  Answer', 'and show the source']], B = st.map(function (s, i) { return box(svg, 20 + i * 155, 70, 135, 46, s[0] + '\n' + s[1], 'f-surf s-line', 'tx tx-s tx-b'); });
    [0, 1, 2].forEach(function (i) { arrow(svg, 157 + i * 155, 93, 173 + i * 155, 93); });
    var docs = [0, 1, 2, 3, 4].map(function (i) { return box(svg, 30 + i * 118, 140, 106, 34, ['Travel rules', 'Leave policy', 'IT handbook', 'Leave policy', 'Canteen menu'][i] + '\n' + ['page 2', 'section 4', 'page 9', 'section 1', 'this week'][i], 'f-surf s-line', 'tx tx-s'); });
    var pas = box(svg, 60, 190, 520, 34, 'Leave policy, section 4: “Up to 10 unused days carry over to the next year.”', 'f-grn-l s-grn', 'tx tx-s');
    var ans = box(svg, 60, 236, 520, 34, 'Answer: “You can carry over up to 10 days.”  [Leave policy, section 4]', 'f-blu-l s-blu', 'tx tx-s tx-b');
    T(svg, 320, 286, 'example document and figures, for illustration', 'tx tx-s tx-mut');
    return {
      period: 13, still: 11.5,
      draw: function (t) {
        var k = t < 2.5 ? 0 : t < 5.5 ? 1 : t < 8 ? 2 : 3;
        B.forEach(function (b, i) { b.r.setAttribute('class', i === k ? 'f-acc-l s-acc' : i < k ? 'f-blu-l s-blu' : 'f-surf s-line'); });
        docs.forEach(function (d, i) { vis(d.g, seg(t, 0.5 + i * 0.25, 0.8 + i * 0.25) * (t > 3 && i !== 1 && i !== 3 ? 1 - 0.7 * seg(t, 3, 3.6) : 1)); d.r.setAttribute('class', t > 3.4 && (i === 1 || i === 3) ? 'f-grn-l s-grn' : 'f-surf s-line'); });
        vis(pas.g, seg(t, 5.6, 6.2)); vis(ans.g, seg(t, 8.4, 9));
      }
    };
  };

  FIG['agent-steps'] = function (svg) {
    view(svg, 640, 300);
    box(svg, 20, 14, 600, 34, 'Goal: “Book a room for six people tomorrow at 10, and tell the team.”', 'f-surf s-blu', 'tx tx-s tx-b');
    ['The model decides', 'A tool runs', 'The result comes back'].forEach(function (s, i) { T(svg, 120 + i * 200, 72, s, 'tx tx-s tx-b tx-mut'); });
    var R = [['Which rooms are free?', 'calendar: search rooms', 'Room B, 8 seats, is free'], ['Book Room B', 'calendar: book 10:00', 'Booked, 10:00 to 11:00'], ['Tell the team', 'draft a message', 'Waits for you to press Send']];
    var C = R.map(function (r, i) { return r.map(function (s, j) { return box(svg, 25 + j * 200, 84 + i * 56, 190, 42, s, j === 1 ? 'f-pur-l s-pur' : j === 2 ? 'f-grn-l s-grn' : 'f-surf s-line', 'tx tx-s' + (j === 0 ? ' tx-b' : '')); }); });
    var done = box(svg, 170, 256, 300, 32, 'Goal met: the loop stops', 'f-blu-l s-blu', 'tx tx-s tx-b');
    var n = T(svg, 612, 277, '', 'tx tx-s tx-b tx-acc', 'end');
    return {
      period: 15, still: 13.5,
      draw: function (t) {
        C.forEach(function (row, i) { row.forEach(function (b, j) { vis(b.g, seg(t, 0.6 + i * 3.6 + j * 1.1, 1.0 + i * 3.6 + j * 1.1)); }); });
        n.textContent = t < 0.6 ? '' : 'step ' + Math.min(3, 1 + Math.floor((t - 0.6) / 3.6)) + ' of 3';
        vis(done.g, seg(t, 11.6, 12.2));
      }
    };
  };

  FIG['adapt-three'] = function (svg) {
    view(svg, 640, 290);
    var K = [['Prompting', 'you change', 'the words you send', 'minutes', 'f-blu-l s-blu'], ['Retrieval', 'you change', 'the documents it reads', 'days', 'f-grn-l s-grn'], ['Fine-tuning', 'you change', 'the model’s own numbers', 'weeks, and data', 'f-pur-l s-pur']];
    var G = K.map(function (k, i) {
      var x = 20 + i * 207, g = E('g', {}, svg);
      E('rect', { x: x, y: 16, width: 193, height: 258, rx: 10, 'class': 'f-surf s-line' }, g);
      T(g, x + 96, 42, k[0], 'tx tx-b tx-big');
      var inp = box(g, x + 16, 58, 161, 34, i === 0 ? 'a better request' : 'your request', i === 0 ? k[4] : 'f-surf s-line', 'tx tx-s');
      var doc = box(g, x + 16, 100, 161, 34, i === 1 ? '+ passages found for it' : 'no documents added', i === 1 ? k[4] : 'f-surf s-line', 'tx tx-s' + (i === 1 ? '' : ' tx-mut'));
      arrow(g, x + 96, 136, x + 96, 150);
      var mod = box(g, x + 16, 152, 161, 40, i === 2 ? 'model, retrained' : 'model, unchanged', i === 2 ? k[4] : 'f-surf s-line', 'tx tx-s tx-b');
      T(g, x + 96, 218, k[1], 'tx tx-s tx-mut'); T(g, x + 96, 236, k[2], 'tx tx-s tx-b'); var e = T(g, x + 96, 260, 'effort: ' + k[3], 'tx tx-s tx-acc');
      return { g: g, hot: [inp, doc, mod][i], e: e };
    });
    return {
      period: 12, still: 10,
      draw: function (t) {
        G.forEach(function (o, i) { vis(o.g, seg(t, 0.4 + i * 2.6, 1.0 + i * 2.6)); var p = seg(t, 1.2 + i * 2.6, 1.6 + i * 2.6); o.hot.r.setAttribute('stroke-width', 1 + 2.5 * p * (0.6 + 0.4 * Math.sin(t * 4))); vis(o.e, seg(t, 8.2 + i * 0.4, 8.6 + i * 0.4)); });
      }
    };
  };

  FIG['speech-chain'] = function (svg) {
    view(svg, 640, 250);
    function wave(x, cls) { var a = []; for (var i = 0; i < 14; i++) a.push(E('rect', { x: x + i * 7, y: 100, width: 4, height: 10, rx: 2, 'class': cls }, svg)); return a; }
    var w1 = wave(20, 'f-blu'), w2 = wave(522, 'f-grn');
    T(svg, 68, 60, 'you speak', 'tx tx-s tx-mut'); T(svg, 570, 60, 'it speaks', 'tx tx-s tx-mut');
    var b1 = box(svg, 132, 82, 104, 46, 'speech\nto text', 'f-surf s-line', 'tx tx-s tx-b'), b2 = box(svg, 268, 82, 104, 46, 'language\nmodel', 'f-pur-l s-pur', 'tx tx-s tx-b'), b3 = box(svg, 404, 82, 104, 46, 'text\nto speech', 'f-surf s-line', 'tx tx-s tx-b');
    arrow(svg, 120, 105, 130, 105); arrow(svg, 238, 105, 266, 105); arrow(svg, 374, 105, 402, 105); arrow(svg, 510, 105, 520, 105);
    var q = box(svg, 90, 160, 220, 34, '“Will it rain tomorrow?”', 'f-blu-l s-blu', 'tx tx-s tx-b'), a = box(svg, 330, 160, 220, 34, '“Yes, after four o’clock.”', 'f-grn-l s-grn', 'tx tx-s tx-b');
    T(svg, 320, 226, 'three models in a row; newer systems do it in one model (example sentences)', 'tx tx-s tx-mut');
    return {
      period: 11, still: 9.5,
      draw: function (t) {
        w1.forEach(function (r, i) { var on = t < 3 ? 1 : 0.25, h = 6 + 26 * on * Math.abs(Math.sin(t * 6 + i * 0.9)); A(r, { y: 105 - h / 2, height: h }); });
        w2.forEach(function (r, i) { var on = t > 7.2 ? 1 : 0.1, h = 6 + 26 * on * Math.abs(Math.sin(t * 6 + i * 1.1)); A(r, { y: 105 - h / 2, height: h }); });
        var k = t < 3 ? 0 : t < 5 ? 1 : t < 7.2 ? 2 : 3;
        b1.r.setAttribute('class', k === 1 ? 'f-acc-l s-acc' : 'f-surf s-line'); b3.r.setAttribute('class', k === 3 ? 'f-acc-l s-acc' : 'f-surf s-line'); b2.r.setAttribute('stroke-width', k === 2 ? 3.5 : 1);
        vis(q.g, seg(t, 3.4, 4)); vis(a.g, seg(t, 6, 6.6));
      }
    };
  };

  FIG['choose-flow'] = function (svg) {
    view(svg, 640, 310);
    var Q = [box(svg, 20, 20, 250, 40, 'Is the material confidential?', 'f-surf s-line', 'tx tx-s tx-b'), box(svg, 20, 100, 250, 40, 'Do you need exact, current facts?', 'f-surf s-line', 'tx tx-s tx-b'), box(svg, 20, 180, 250, 40, 'Is the task simple and frequent?', 'f-surf s-line', 'tx tx-s tx-b')];
    var R = [box(svg, 350, 20, 270, 40, 'an approved tool, or a model\nyou run yourself', 'f-pur-l s-pur', 'tx tx-s'), box(svg, 350, 100, 270, 40, 'a tool that searches\nand shows its sources', 'f-grn-l s-grn', 'tx tx-s'), box(svg, 350, 180, 270, 40, 'a small, fast model', 'f-blu-l s-blu', 'tx tx-s'), box(svg, 350, 250, 270, 40, 'a large, more capable model', 'f-acc-l s-acc', 'tx tx-s')];
    [0, 1, 2].forEach(function (i) { arrow(svg, 272, 40 + i * 80, 348, 40 + i * 80); T(svg, 310, 32 + i * 80, 'yes', 'tx tx-s tx-grn'); if (i < 2) { arrow(svg, 145, 62 + i * 80, 145, 98 + i * 80); T(svg, 166, 84 + i * 80, 'no', 'tx tx-s tx-mut'); } });
    arrow(svg, 145, 222, 145, 270); arrow(svg, 145, 270, 348, 270); T(svg, 166, 250, 'no', 'tx tx-s tx-mut');
    var cas = T(svg, 320, 304, '', 'tx tx-s tx-b tx-acc');
    var P = [['a summary of a client contract', [1, 0, 0], 0], ['today’s exchange rate', [0, 1, 0], 1], ['sorting 500 support emails by topic', [0, 0, 1], 2], ['a plan for a difficult report', [0, 0, 0], 3]];
    return {
      period: 16, still: 15,
      draw: function (t) {
        var i = Math.min(3, Math.floor(t / 4)), u = t - i * 4, p = P[i], end = p[2], stop = end === 3 ? 3 : end;
        cas.textContent = 'Example: ' + p[0];
        Q.forEach(function (q, j) { q.r.setAttribute('class', j <= stop && u > 0.4 + j * 0.7 ? 'f-acc-l s-acc' : 'f-surf s-line'); });
        R.forEach(function (r, j) { vis(r.g, j === end && u > 0.9 + stop * 0.7 ? 1 : 0.55); r.r.setAttribute('stroke-width', j === end && u > 0.9 + stop * 0.7 ? 3 : 1); });
      }
    };
  };

  FIG['myth-reality'] = function (svg) {
    view(svg, 640, 250);
    T(svg, 165, 34, 'What people say', 'tx tx-b tx-mut'); T(svg, 475, 34, 'What is happening', 'tx tx-b tx-mut');
    E('rect', { x: 20, y: 50, width: 290, height: 130, rx: 10, 'class': 'f-acc-l s-acc' }, svg); E('rect', { x: 330, y: 50, width: 290, height: 130, rx: 10, 'class': 'f-grn-l s-grn' }, svg);
    arrow(svg, 312, 115, 328, 115);
    var M = [['“It understands me,', 'the way a person does.”', 'It predicts likely text.', 'Often useful, sometimes wrong.'], ['“It is learning', 'from our conversation.”', 'Its numbers are fixed.', 'Only the text it reads changes.'], ['“It looked that up', 'for me.”', 'Only if a search tool is attached.', 'Otherwise it writes from training.'], ['“One AI can now', 'do everything.”', 'One model can do many tasks,', 'and still fails at some easy ones.']];
    var l1 = T(svg, 165, 108, '', 'tx tx-b'), l2 = T(svg, 165, 130, '', 'tx tx-b'), r1 = T(svg, 475, 108, '', 'tx tx-s tx-b'), r2 = T(svg, 475, 130, '', 'tx tx-s');
    var D = M.map(function (m, i) { return E('circle', { cx: 290 + i * 20, cy: 210, r: 5, 'class': 'f-mut-l' }, svg); });
    return {
      period: 16, still: 3,
      draw: function (t) {
        var i = Math.min(3, Math.floor(t / 4)), u = t - i * 4, m = M[i];
        l1.textContent = m[0]; l2.textContent = m[1]; r1.textContent = m[2]; r2.textContent = m[3];
        vis(l1, seg(u, 0.2, 0.6)); vis(l2, seg(u, 0.2, 0.6)); vis(r1, seg(u, 1.6, 2.0)); vis(r2, seg(u, 1.9, 2.3));
        D.forEach(function (d, j) { d.setAttribute('class', j === i ? 'f-acc' : 'f-mut-l'); });
      }
    };
  };

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.anim[data-anim]').forEach(function (fig) {
    var make = FIG[fig.getAttribute('data-anim')];
    if (!make) return;
    var svg = E('svg', { role: 'img', 'aria-label': fig.getAttribute('aria-label') || '', 'class': 'anim-svg' });
    fig.insertBefore(svg, fig.firstChild);
    var api;
    try { api = make(svg, H); } catch (e) { if (window.console) console.error('anim', e); return; }
    if (reduce) { api.draw(api.still); return; }
    var on = false, last = null, acc = 0;
    function frame(ts) {
      if (!on) { last = null; return; }
      if (last != null) acc += Math.min(0.1, (ts - last) / 1000);
      last = ts;
      api.draw(acc % api.period);
      requestAnimationFrame(frame);
    }
    api.draw(0);
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'anim-replay'; btn.textContent = '↺ Replay';
    btn.addEventListener('click', function () { acc = 0; });
    fig.appendChild(btn);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { var was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(frame); });
      }, { threshold: 0.2 }).observe(fig);
    } else { on = true; requestAnimationFrame(frame); }
  });
})();
