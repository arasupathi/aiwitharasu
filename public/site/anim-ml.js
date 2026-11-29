/* Animated figures for the machine learning (Stage 4) and deep learning (Stage 5) lessons.
   Same contract as anim.js: each figure is function(svg, H) returning { period, still, draw(t) }.
   This file loads before anim.js and registers into window.AIWA_FIG; anim.js passes the drawing
   helpers in H (E element, T text, A attrs, seg, ease, lerp, rng, box, arrow, vis, view). */
(function () {
  'use strict';
  var F = window.AIWA_FIG = window.AIWA_FIG || {};

  // a small plot area: maps data (x, y) in [x0,x1]×[y0,y1] to pixels in a box
  function plot(H, p, x, y, w, h, dx0, dx1, dy0, dy1, labels) {
    H.E('rect', { x: x, y: y, width: w, height: h, rx: 6, 'class': 'f-gnd s-line' }, p);
    if (labels) {
      H.T(p, x + w / 2, y + h + 18, labels[0], 'tx tx-s tx-mut');
      var ly = H.T(p, x - 10, y + h / 2, labels[1], 'tx tx-s tx-mut');
      H.A(ly, { transform: 'rotate(-90 ' + (x - 10) + ' ' + (y + h / 2) + ')' });
    }
    return {
      X: function (v) { return x + (v - dx0) / (dx1 - dx0) * w; },
      Y: function (v) { return y + h - (v - dy0) / (dy1 - dy0) * h; }
    };
  }
  function pts(H, n, seed, fn) { var r = H.rng(seed), out = []; for (var i = 0; i < n; i++) out.push(fn(r, i)); return out; }

  /* ---------- 4.2 What a model is ---------- */
  F['model-fit'] = function (svg, H) {
    H.view(svg, 640, 270);
    var P = plot(H, svg, 40, 20, 360, 220, 0, 10, 0, 10, ['flat size (×100 sq ft)', 'price (₹ lakh ÷ 10)']);
    var data = pts(H, 14, 7, function (r) { var x = 0.6 + r() * 8.8; return [x, 0.75 * x + 1.2 + (r() - 0.5) * 1.6]; });
    data.forEach(function (d) { H.E('circle', { cx: P.X(d[0]), cy: P.Y(d[1]), r: 4.5, 'class': 'f-blu' }, svg); });
    var line = H.E('line', { 'class': 's-acc', 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
    var tries = [[-0.2, 7], [0.25, 3], [1.2, -0.5], [0.6, 2], [0.75, 1.2]];
    var tw = H.T(svg, 430, 70, '', 'tx tx-b tx-big', 'start'), tb = H.T(svg, 430, 96, '', 'tx tx-b tx-big', 'start');
    H.T(svg, 430, 40, 'The model: price = w × size + b', 'tx tx-b', 'start');
    var te = H.T(svg, 430, 140, '', 'tx', 'start'), bar = H.E('rect', { x: 430, y: 152, height: 12, rx: 6, 'class': 'f-acc' }, svg);
    H.E('rect', { x: 430, y: 152, width: 190, height: 12, rx: 6, fill: 'none', 'class': 's-line' }, svg);
    var note = H.T(svg, 430, 200, '', 'tx tx-s', 'start'), note2 = H.T(svg, 430, 218, '', 'tx tx-s', 'start');
    function err(w, b) { var s = 0; data.forEach(function (d) { var e = w * d[0] + b - d[1]; s += e * e; }); return s / data.length; }
    var e0 = err(tries[0][0], tries[0][1]);
    return {
      period: 12, still: 10.5,
      draw: function (t) {
        var k = Math.min(tries.length - 2, Math.floor(t / 2)), u = H.ease(H.seg(t - k * 2, 0.2, 1.5));
        if (t >= 8) { k = tries.length - 2; u = 1; }
        var w = H.lerp(tries[k][0], tries[k + 1][0], u), b = H.lerp(tries[k][1], tries[k + 1][1], u);
        H.A(line, { x1: P.X(0), y1: P.Y(b), x2: P.X(10), y2: P.Y(w * 10 + b) });
        tw.textContent = 'w = ' + w.toFixed(2); tb.textContent = 'b = ' + b.toFixed(2);
        var e = err(w, b); te.textContent = 'average error² = ' + e.toFixed(2);
        H.A(bar, { width: Math.max(4, 190 * Math.min(1, e / e0)) });
        note.textContent = t < 8 ? 'Learning = adjusting w and b' : 'Done: these two numbers ARE the model.';
        note2.textContent = t < 8 ? 'to make the error smaller.' : 'New flat? Plug its size in, get a price.';
      }
    };
  };

  /* ---------- 4.3 Linear regression: residuals ---------- */
  F['residuals'] = function (svg, H) {
    H.view(svg, 640, 260);
    var P = plot(H, svg, 40, 20, 400, 210, 0, 10, 0, 10, ['experience (years)', 'salary']);
    var data = pts(H, 10, 21, function (r, i) { var x = 0.8 + i * 0.95; return [x, 0.7 * x + 2 + (r() - 0.5) * 2.4]; });
    var res = data.map(function () { return H.E('line', { 'class': 's-acc', 'stroke-width': 2 }, svg); });
    var sq = data.map(function () { return H.E('rect', { 'class': 'f-acc-l s-acc', 'stroke-width': 1, opacity: 0.55 }, svg); });
    data.forEach(function (d) { H.E('circle', { cx: P.X(d[0]), cy: P.Y(d[1]), r: 4.5, 'class': 'f-blu' }, svg); });
    var line = H.E('line', { 'class': 's-ink', 'stroke-width': 2.5 }, svg);
    var mx = 0, my = 0; data.forEach(function (d) { mx += d[0]; my += d[1]; }); mx /= data.length; my /= data.length;
    var sxy = 0, sxx = 0; data.forEach(function (d) { sxy += (d[0] - mx) * (d[1] - my); sxx += (d[0] - mx) * (d[0] - mx); });
    var wb = sxy / sxx, bb = my - wb * mx;
    H.T(svg, 460, 40, 'Residual = actual − predicted', 'tx tx-b', 'start');
    H.T(svg, 460, 60, '(the orange lines)', 'tx tx-s', 'start');
    var tm = H.T(svg, 460, 110, '', 'tx tx-b tx-big', 'start');
    H.T(svg, 460, 132, 'mean squared error (MSE)', 'tx tx-s', 'start');
    var tn = H.T(svg, 460, 180, '', 'tx tx-s', 'start'), tn2 = H.T(svg, 460, 198, '', 'tx tx-s', 'start');
    return {
      period: 10, still: 7,
      draw: function (t) {
        var u = H.ease(H.seg(t, 1, 6));
        var w = H.lerp(-0.15, wb, u), b = H.lerp(6.5, bb, u), mse = 0;
        H.A(line, { x1: P.X(0), y1: P.Y(b), x2: P.X(10), y2: P.Y(10 * w + b) });
        data.forEach(function (d, i) {
          var yp = w * d[0] + b, e = d[1] - yp; mse += e * e;
          H.A(res[i], { x1: P.X(d[0]), y1: P.Y(d[1]), x2: P.X(d[0]), y2: P.Y(yp) });
          var side = Math.abs(P.Y(d[1]) - P.Y(yp));
          H.A(sq[i], { x: P.X(d[0]), y: Math.min(P.Y(d[1]), P.Y(yp)), width: side, height: side });
          H.vis(sq[i], H.seg(t, 0.2, 0.8) * 0.5);
        });
        tm.textContent = (mse / data.length).toFixed(2);
        tn.textContent = u < 1 ? 'Squares show each error squared.' : 'Smallest possible total area:';
        tn2.textContent = u < 1 ? 'Training shrinks their total area.' : 'this is the "least squares" line.';
      }
    };
  };

  /* ---------- 4.4 Classification: sigmoid and decision boundary ---------- */
  F['sigmoid'] = function (svg, H) {
    H.view(svg, 640, 250);
    var P = plot(H, svg, 50, 20, 360, 190, -6, 6, 0, 1, ['score z = w·x + b  (any number)', 'probability']);
    var d = ''; for (var i = 0; i <= 120; i++) { var z = -6 + i * 0.1; d += (i ? 'L' : 'M') + P.X(z).toFixed(1) + ',' + P.Y(1 / (1 + Math.exp(-z))).toFixed(1); }
    H.E('line', { x1: P.X(-6), y1: P.Y(0.5), x2: P.X(6), y2: P.Y(0.5), 'class': 's-line', 'stroke-dasharray': '4 4' }, svg);
    H.T(svg, P.X(-6) + 4, P.Y(0.5) - 6, '0.5 threshold', 'tx tx-s tx-mut', 'start');
    H.E('path', { d: d, fill: 'none', 'class': 's-acc', 'stroke-width': 3 }, svg);
    var dot = H.E('circle', { r: 7, 'class': 'f-ink' }, svg), gl = H.E('line', { 'class': 's-mut', 'stroke-dasharray': '3 3' }, svg);
    var a = H.T(svg, 440, 70, '', 'tx tx-b tx-big', 'start'), b = H.T(svg, 440, 98, '', 'tx tx-b tx-big', 'start'), c = H.T(svg, 440, 140, '', 'tx tx-b', 'start');
    H.T(svg, 440, 40, 'Example: "is this email spam?"', 'tx tx-s', 'start');
    return {
      period: 8, still: 6.2,
      draw: function (t) {
        var z = 5.5 * Math.sin(t / 8 * 2 * Math.PI - 1.2), p = 1 / (1 + Math.exp(-z));
        H.A(dot, { cx: P.X(z), cy: P.Y(p) }); H.A(gl, { x1: P.X(z), y1: P.Y(0), x2: P.X(z), y2: P.Y(p) });
        a.textContent = 'score z = ' + z.toFixed(1); b.textContent = 'P(spam) = ' + p.toFixed(2);
        c.textContent = p >= 0.5 ? '→ label: spam' : '→ label: not spam';
        H.A(c, { 'class': 'tx tx-b ' + (p >= 0.5 ? 'tx-acc' : 'tx-grn') });
      }
    };
  };

  F['decision-boundary'] = function (svg, H) {
    H.view(svg, 640, 270);
    var P = plot(H, svg, 40, 20, 300, 220, 0, 10, 0, 10, ['hours studied', 'hours slept']);
    var A = pts(H, 16, 3, function (r) { return [1 + r() * 4.5, 1 + r() * 4.5, 0]; });
    var B = pts(H, 16, 9, function (r) { return [4.5 + r() * 4.5, 4.5 + r() * 4.5, 1]; });
    var all = A.concat(B);
    var shade = H.E('path', { 'class': 'f-grn-l' }, svg);
    var bl = H.E('line', { 'class': 's-ink', 'stroke-width': 2.5 }, svg);
    all.forEach(function (d) {
      if (d[2]) H.E('circle', { cx: P.X(d[0]), cy: P.Y(d[1]), r: 5, 'class': 'f-grn' }, svg);
      else H.E('rect', { x: P.X(d[0]) - 4.5, y: P.Y(d[1]) - 4.5, width: 9, height: 9, 'class': 'f-acc' }, svg);
    });
    // train a real logistic regression with gradient descent, keep the snapshots
    var w1 = -0.4, w2 = 0.9, b = 0.5, snaps = [];
    for (var it = 0; it <= 400; it++) {
      if (it % 20 === 0) snaps.push([w1, w2, b]);
      var g1 = 0, g2 = 0, gb = 0;
      all.forEach(function (d) { var p = 1 / (1 + Math.exp(-(w1 * d[0] + w2 * d[1] + b))); g1 += (p - d[2]) * d[0]; g2 += (p - d[2]) * d[1]; gb += p - d[2]; });
      w1 -= 0.02 * g1 / all.length * 10; w2 -= 0.02 * g2 / all.length * 10; b -= 0.02 * gb / all.length * 10;
    }
    var ts = H.T(svg, 370, 50, '', 'tx tx-b tx-big', 'start'), ta = H.T(svg, 370, 78, '', 'tx', 'start');
    H.T(svg, 370, 120, '■ failed the exam', 'tx tx-s tx-acc', 'start'); H.T(svg, 370, 140, '● passed', 'tx tx-s tx-grn', 'start');
    var tn = H.T(svg, 370, 190, '', 'tx tx-s', 'start'), tn2 = H.T(svg, 370, 208, '', 'tx tx-s', 'start');
    function lineAt(s) {
      // w1 x + w2 y + b = 0  →  y = −(w1 x + b) / w2
      var y0 = -(s[0] * 0 + s[2]) / s[1], y1 = -(s[0] * 10 + s[2]) / s[1];
      return [0, y0, 10, y1];
    }
    return {
      period: 11, still: 9,
      draw: function (t) {
        var f = H.seg(t, 0.8, 8) * (snaps.length - 1), k = Math.min(snaps.length - 2, Math.floor(f)), u = f - k;
        var s = [H.lerp(snaps[k][0], snaps[k + 1][0], u), H.lerp(snaps[k][1], snaps[k + 1][1], u), H.lerp(snaps[k][2], snaps[k + 1][2], u)];
        var L = lineAt(s);
        var cl = function (v) { return Math.max(-20, Math.min(30, v)); };
        H.A(bl, { x1: P.X(L[0]), y1: P.Y(cl(L[1])), x2: P.X(L[2]), y2: P.Y(cl(L[3])), 'clip-path': 'url(#dbclip)' });
        H.A(shade, { d: 'M' + P.X(0) + ',' + P.Y(cl(L[1])) + ' L' + P.X(10) + ',' + P.Y(cl(L[3])) + ' L' + P.X(10) + ',' + P.Y(30) + ' L' + P.X(0) + ',' + P.Y(30) + 'Z', 'clip-path': 'url(#dbclip)' });
        var ok = 0; all.forEach(function (d) { var p = 1 / (1 + Math.exp(-(s[0] * d[0] + s[1] * d[1] + s[2]))); if ((p >= 0.5 ? 1 : 0) === d[2]) ok++; });
        ts.textContent = 'Training step ' + Math.round(H.seg(t, 0.8, 8) * 400);
        ta.textContent = 'accuracy on these points: ' + Math.round(100 * ok / all.length) + '%';
        tn.textContent = 'The line is where P(pass) = 0.5.'; tn2.textContent = 'Each step nudges it to misclassify fewer points.';
      },
      init: (function () {
        var defs = H.E('defs', {}, svg), cp = H.E('clipPath', { id: 'dbclip' }, defs);
        H.E('rect', { x: 40, y: 20, width: 300, height: 220, rx: 6 }, cp);
        svg.insertBefore(defs, svg.firstChild);
      })()
    };
  };

  /* ---------- 4.5 Decision trees ---------- */
  F['tree-split'] = function (svg, H) {
    H.view(svg, 640, 270);
    var P = plot(H, svg, 30, 20, 280, 220, 0, 10, 0, 10, ['income', 'age']);
    var data = pts(H, 34, 17, function (r) {
      var x = r() * 10, y = r() * 10, lab = (x > 5.5 && y < 6) || (x <= 5.5 && y > 7.2) ? 1 : 0;
      if (r() < 0.06) lab = 1 - lab; return [x, y, lab];
    });
    var reg = [H.E('rect', { 'class': 'f-grn-l', opacity: 0 }, svg), H.E('rect', { 'class': 'f-grn-l', opacity: 0 }, svg)];
    var s1 = H.E('line', { x1: P.X(5.5), y1: P.Y(0), x2: P.X(5.5), y2: P.Y(10), 'class': 's-ink', 'stroke-width': 2.5 }, svg);
    var s2 = H.E('line', { x1: P.X(5.5), y1: P.Y(6), x2: P.X(10), y2: P.Y(6), 'class': 's-ink', 'stroke-width': 2.5 }, svg);
    var s3 = H.E('line', { x1: P.X(0), y1: P.Y(7.2), x2: P.X(5.5), y2: P.Y(7.2), 'class': 's-ink', 'stroke-width': 2.5 }, svg);
    data.forEach(function (d) {
      if (d[2]) H.E('circle', { cx: P.X(d[0]), cy: P.Y(d[1]), r: 4.5, 'class': 'f-grn' }, svg);
      else H.E('rect', { x: P.X(d[0]) - 4, y: P.Y(d[1]) - 4, width: 8, height: 8, 'class': 'f-acc' }, svg);
    });
    H.A(reg[0], { x: P.X(5.5), y: P.Y(6), width: P.X(10) - P.X(5.5), height: P.Y(0) - P.Y(6) });
    H.A(reg[1], { x: P.X(0), y: P.Y(10), width: P.X(5.5) - P.X(0), height: P.Y(7.2) - P.Y(10) });
    // the tree, drawn on the right
    var n1 = H.box(svg, 410, 20, 140, 34, 'income > 5.5?', 'f-surf s-ink', 'tx tx-s tx-b');
    var n2 = H.box(svg, 340, 100, 120, 34, 'age > 7.2?', 'f-surf s-ink', 'tx tx-s tx-b');
    var n3 = H.box(svg, 490, 100, 120, 34, 'age > 6?', 'f-surf s-ink', 'tx tx-s tx-b');
    var l1 = H.box(svg, 330, 190, 66, 30, 'buys ●', 'f-grn-l s-grn', 'tx tx-s tx-b'), l2 = H.box(svg, 404, 190, 66, 30, 'no ■', 'f-acc-l s-acc', 'tx tx-s tx-b');
    var l3 = H.box(svg, 480, 190, 66, 30, 'no ■', 'f-acc-l s-acc', 'tx tx-s tx-b'), l4 = H.box(svg, 554, 190, 66, 30, 'buys ●', 'f-grn-l s-grn', 'tx tx-s tx-b');
    var e1 = H.E('g', {}, svg), e2 = H.E('g', {}, svg);
    H.E('path', { d: 'M450,54 L400,100 M510,54 L550,100', 'class': 's-mut', fill: 'none', 'stroke-width': 1.5 }, e1);
    H.T(e1, 412, 80, 'no', 'tx tx-s tx-mut'); H.T(e1, 545, 80, 'yes', 'tx tx-s tx-mut');
    H.E('path', { d: 'M380,134 L363,190 M420,134 L437,190 M530,134 L513,190 M570,134 L587,190', 'class': 's-mut', fill: 'none', 'stroke-width': 1.5 }, e2);
    var cap = H.T(svg, 475, 252, '', 'tx tx-s');
    return {
      period: 11, still: 9,
      draw: function (t) {
        var a = H.seg(t, 0.8, 1.6), b = H.seg(t, 3, 3.8), c = H.seg(t, 5.2, 6), d = H.seg(t, 7, 7.8);
        H.vis(s1, a); H.vis(n1.g, a); H.vis(e1, b);
        H.vis(s2, b); H.vis(s3, c); H.vis(n2.g, c); H.vis(n3.g, b);
        H.vis(e2, d); [l1, l2, l3, l4].forEach(function (l) { H.vis(l.g, d); });
        H.vis(reg[0], d * 0.9); H.vis(reg[1], d * 0.9);
        cap.textContent = t < 3 ? 'Split 1: the question that best separates ● from ■' : t < 7 ? 'Then split each side again…' : 'Each box of the plot is one leaf of the tree.';
      }
    };
  };

  /* ---------- 4.6 k-nearest neighbours ---------- */
  F['knn'] = function (svg, H) {
    H.view(svg, 640, 260);
    var P = plot(H, svg, 40, 20, 340, 220, 0, 10, 0, 10, ['sweetness', 'crunchiness']);
    var A = pts(H, 12, 4, function (r) { return [1 + r() * 4.5, 4.5 + r() * 4.5, 'apple']; });
    var B = pts(H, 12, 8, function (r) { return [4.5 + r() * 4.5, 1 + r() * 4.5, 'mango']; });
    var all = A.concat(B), q = [5.0, 4.9];
    all.forEach(function (d) { d.d = Math.hypot(d[0] - q[0], d[1] - q[1]); });
    var sorted = all.slice().sort(function (a, b) { return a.d - b.d; });
    var ring = H.E('circle', { cx: P.X(q[0]), cy: P.Y(q[1]), fill: 'none', 'class': 's-ink', 'stroke-dasharray': '4 4', 'stroke-width': 1.5 }, svg);
    var marks = all.map(function (d) {
      return d[2] === 'apple' ? H.E('circle', { cx: P.X(d[0]), cy: P.Y(d[1]), r: 5, 'class': 'f-grn' }, svg)
        : H.E('rect', { x: P.X(d[0]) - 4.5, y: P.Y(d[1]) - 4.5, width: 9, height: 9, 'class': 'f-acc' }, svg);
    });
    var qd = H.E('circle', { cx: P.X(q[0]), cy: P.Y(q[1]), r: 7, 'class': 'f-ink' }, svg);
    H.T(svg, P.X(q[0]) + 12, P.Y(q[1]) - 10, '?', 'tx tx-b tx-big', 'start');
    var k = 5, votes = sorted.slice(0, k), na = votes.filter(function (v) { return v[2] === 'apple'; }).length;
    H.T(svg, 410, 40, 'k = 5 nearest neighbours vote', 'tx tx-b', 'start');
    var tA = H.T(svg, 410, 80, '', 'tx tx-grn tx-b', 'start'), tB = H.T(svg, 410, 104, '', 'tx tx-acc tx-b', 'start');
    var res = H.T(svg, 410, 150, '', 'tx tx-b tx-big', 'start');
    H.T(svg, 410, 200, '● apple   ■ mango', 'tx tx-s', 'start');
    return {
      period: 9, still: 7.5,
      draw: function (t) {
        var u = H.seg(t, 0.8, 5), r = u * votes[k - 1].d * 1.04, shown = 0, a = 0, m = 0;
        H.A(ring, { r: Math.max(0.1, (P.X(r) - P.X(0))) });
        all.forEach(function (d, i) {
          var inside = d.d <= r;
          if (inside) { shown++; if (d[2] === 'apple') a++; else m++; }
          H.A(marks[i], { opacity: u > 0 && !inside ? 0.35 : 1 });
        });
        tA.textContent = 'apples: ' + a; tB.textContent = 'mangoes: ' + m;
        res.textContent = t > 5.4 ? 'Prediction: ' + (na > k / 2 ? 'apple' : 'mango') : '';
        H.vis(qd, 1);
      }
    };
  };

  /* ---------- 4.7 k-means clustering ---------- */
  F['kmeans'] = function (svg, H) {
    H.view(svg, 640, 260);
    var P = plot(H, svg, 40, 20, 340, 220, 0, 10, 0, 10, ['visits per month', 'spend per visit']);
    var centres = [[2.5, 7.5], [7.5, 7], [5, 2.5]], data = [];
    var r = H.rng(13);
    centres.forEach(function (c) { for (var i = 0; i < 12; i++) data.push([c[0] + (r() - 0.5) * 3.2, c[1] + (r() - 0.5) * 3]); });
    var cls = ['f-blu', 'f-acc', 'f-grn'];
    var dots = data.map(function (d) { return H.E('circle', { cx: P.X(d[0]), cy: P.Y(d[1]), r: 4.5, 'class': 'f-mut' }, svg); });
    // run real k-means from deliberately poor starting centroids, keep every step
    var C = [[1, 1], [2, 2], [9, 1.5]], hist = [];
    for (var it = 0; it < 6; it++) {
      var asg = data.map(function (d) { var b = 0, bd = 1e9; C.forEach(function (c, j) { var dd = Math.hypot(d[0] - c[0], d[1] - c[1]); if (dd < bd) { bd = dd; b = j; } }); return b; });
      hist.push({ C: C.map(function (c) { return c.slice(); }), asg: asg });
      C = C.map(function (c, j) { var sx = 0, sy = 0, n = 0; data.forEach(function (d, i) { if (asg[i] === j) { sx += d[0]; sy += d[1]; n++; } }); return n ? [sx / n, sy / n] : c; });
    }
    var cm = cls.map(function (c) { return H.E('path', { d: 'M-9,-9 L9,9 M-9,9 L9,-9', 'class': c.replace('f-', 's-'), 'stroke-width': 4, 'stroke-linecap': 'round' }, svg); });
    var t1 = H.T(svg, 410, 50, '', 'tx tx-b tx-big', 'start'), t2 = H.T(svg, 410, 80, '', 'tx', 'start'), t3 = H.T(svg, 410, 100, '', 'tx', 'start');
    H.T(svg, 410, 160, '✕ = cluster centre', 'tx tx-s', 'start');
    H.T(svg, 410, 180, '1. colour each point by its nearest ✕', 'tx tx-s', 'start');
    H.T(svg, 410, 198, '2. move each ✕ to the middle of its points', 'tx tx-s', 'start');
    H.T(svg, 410, 216, '3. repeat until nothing changes', 'tx tx-s', 'start');
    var STEP = 1.6;
    return {
      period: STEP * hist.length + 2.5, still: STEP * hist.length + 0.5,
      draw: function (t) {
        var k = Math.min(hist.length - 1, Math.floor(t / STEP)), u = H.ease(H.seg(t - k * STEP, 0.7, 1.4));
        var h = hist[k], nx = hist[Math.min(hist.length - 1, k + 1)];
        dots.forEach(function (d, i) { H.A(d, { 'class': t - k * STEP > 0.35 ? cls[h.asg[i]] : (k ? cls[hist[k - 1].asg[i]] : 'f-mut') }); });
        cm.forEach(function (m, j) {
          var x = H.lerp(h.C[j][0], nx.C[j][0], u), y = H.lerp(h.C[j][1], nx.C[j][1], u);
          H.A(m, { transform: 'translate(' + P.X(x) + ',' + P.Y(y) + ')' });
        });
        t1.textContent = 'Round ' + (k + 1);
        t2.textContent = k === hist.length - 1 ? 'Centres stopped moving:' : 'Assign, then move the centres';
        t3.textContent = k === hist.length - 1 ? '3 customer groups found.' : '';
      }
    };
  };

  /* ---------- 4.8 Cross-validation ---------- */
  F['kfold'] = function (svg, H) {
    H.view(svg, 640, 250);
    var K = 5, scores = [0.82, 0.79, 0.85, 0.80, 0.83], rows = [];
    for (var i = 0; i < K; i++) {
      var row = { cells: [], sc: H.T(svg, 520, 52 + i * 38, '', 'tx tx-b tx-m', 'start') };
      H.T(svg, 30, 52 + i * 38, 'Round ' + (i + 1), 'tx tx-s', 'start');
      for (var j = 0; j < K; j++) row.cells.push(H.E('rect', { x: 100 + j * 80, y: 34 + i * 38, width: 74, height: 26, rx: 5, 'class': 'f-blu-l s-blu' }, svg));
      rows.push(row);
    }
    H.T(svg, 280, 22, 'The same data, cut into 5 equal folds', 'tx tx-s tx-mut');
    H.T(svg, 540, 22, 'score', 'tx tx-s tx-mut');
    var avg = H.T(svg, 320, 238, '', 'tx tx-b');
    var lg1 = H.E('rect', { x: 30, y: 216, width: 12, height: 12, rx: 2, 'class': 'f-blu-l s-blu' }, svg);
    H.T(svg, 48, 226, 'train', 'tx tx-s', 'start');
    H.E('rect', { x: 100, y: 216, width: 12, height: 12, rx: 2, 'class': 'f-acc' }, svg);
    H.T(svg, 118, 226, 'check', 'tx tx-s', 'start');
    return {
      period: 9.5, still: 8,
      draw: function (t) {
        var sum = 0, n = 0;
        rows.forEach(function (row, i) {
          var on = H.seg(t, 0.6 + i * 1.3, 1.1 + i * 1.3);
          row.cells.forEach(function (c, j) { H.A(c, { 'class': on > 0 && j === i ? 'f-acc s-acc' : 'f-blu-l s-blu', opacity: on > 0 ? 1 : 0.45 }); });
          if (on >= 1) { row.sc.textContent = scores[i].toFixed(2); sum += scores[i]; n++; } else row.sc.textContent = '';
        });
        avg.textContent = n === K ? 'Average 0.82 ± 0.02: a more trustworthy estimate than any single split' : '';
      }
    };
  };

  /* ---------- 4.9 Precision and recall vs the threshold ---------- */
  F['threshold'] = function (svg, H) {
    H.view(svg, 640, 270);
    var r = H.rng(31), items = [];
    for (var i = 0; i < 18; i++) items.push({ p: Math.min(0.97, Math.max(0.03, 0.62 + (r() - 0.5) * 0.6)), y: 1 });
    for (i = 0; i < 26; i++) items.push({ p: Math.min(0.97, Math.max(0.03, 0.34 + (r() - 0.5) * 0.6)), y: 0 });
    var X = function (p) { return 40 + p * 560; };
    H.E('line', { x1: 40, y1: 120, x2: 600, y2: 120, 'class': 's-line', 'stroke-width': 2 }, svg);
    H.T(svg, 40, 140, '0.0', 'tx tx-s tx-mut'); H.T(svg, 600, 140, '1.0', 'tx tx-s tx-mut');
    H.T(svg, 320, 140, "model's fraud score", 'tx tx-s tx-mut');
    var rr = H.rng(2);
    items.forEach(function (it) {
      it.yy = it.y ? 100 - rr() * 70 : 100 - rr() * 70;
      it.n = it.y ? H.E('circle', { cx: X(it.p), cy: it.yy, r: 6, 'class': 'f-acc' }, svg)
        : H.E('rect', { x: X(it.p) - 5, y: it.yy - 5, width: 10, height: 10, 'class': 'f-blu' }, svg);
    });
    var th = H.E('line', { y1: 18, y2: 128, 'class': 's-ink', 'stroke-width': 2.5 }, svg);
    var thl = H.T(svg, 0, 14, '', 'tx tx-s tx-b');
    var shade = H.E('rect', { y: 18, height: 110, 'class': 'f-acc-l', opacity: 0.5 }, svg);
    svg.insertBefore(shade, svg.firstChild);
    H.T(svg, 40, 172, '● real fraud    ■ genuine payment    shaded = flagged as fraud', 'tx tx-s', 'start');
    var tp = H.T(svg, 40, 205, '', 'tx tx-b', 'start'), tr = H.T(svg, 40, 230, '', 'tx tx-b', 'start'), tn = H.T(svg, 330, 218, '', 'tx tx-s', 'start');
    return {
      period: 12, still: 3,
      draw: function (t) {
        var c = 0.5 + 0.32 * Math.sin(t / 12 * 2 * Math.PI);
        H.A(th, { x1: X(c), x2: X(c) }); H.A(thl, { x: X(c) }); thl.textContent = 'threshold ' + c.toFixed(2);
        H.A(shade, { x: X(c), width: X(1) - X(c) });
        var TP = 0, FP = 0, FN = 0;
        items.forEach(function (it) { var f = it.p >= c; if (f && it.y) TP++; if (f && !it.y) FP++; if (!f && it.y) FN++; });
        var P = TP + FP ? TP / (TP + FP) : 1, R = TP / (TP + FN);
        tp.textContent = 'Precision ' + Math.round(P * 100) + '%  (' + TP + ' of ' + (TP + FP) + ' flags were real fraud)';
        tr.textContent = 'Recall ' + Math.round(R * 100) + '%  (caught ' + TP + ' of ' + (TP + FN) + ' frauds)';
        tn.textContent = c < 0.42 ? '← low threshold: catch more, more false alarms' : c > 0.58 ? 'high threshold: fewer false alarms, miss more →' : '';
      }
    };
  };

  /* ---------- 4.10 Feature scaling ---------- */
  F['scaling'] = function (svg, H) {
    H.view(svg, 640, 285);
    var P1 = plot(H, svg, 40, 30, 250, 190, 0, 100000, 0, 100000, ['salary (₹)', 'age (same axis scale)']);
    var P2 = plot(H, svg, 370, 30, 250, 190, -2, 2, -2, 2, ['salary (scaled)', 'age (scaled)']);
    H.T(svg, 165, 18, 'Before scaling', 'tx tx-b'); H.T(svg, 495, 18, 'After standardising', 'tx tx-b');
    var people = [[42000, 25], [58000, 47], [61000, 23], [45000, 52], [52000, 36], [70000, 31], [38000, 41]];
    var ms = 0, ma = 0; people.forEach(function (p) { ms += p[0]; ma += p[1]; }); ms /= people.length; ma /= people.length;
    var ss = 0, sa = 0; people.forEach(function (p) { ss += (p[0] - ms) * (p[0] - ms); sa += (p[1] - ma) * (p[1] - ma); });
    ss = Math.sqrt(ss / people.length); sa = Math.sqrt(sa / people.length);
    var d1 = people.map(function (p) { return H.E('circle', { cx: P1.X(p[0]), cy: P1.Y(p[1]), r: 5, 'class': 'f-blu' }, svg); });
    var d2 = people.map(function (p) { return H.E('circle', { r: 5, 'class': 'f-blu' }, svg); });
    var n1 = H.T(svg, 165, 274, 'All points squashed onto one line: age is invisible', 'tx tx-s');
    var n2 = H.T(svg, 495, 274, 'Both features now count equally', 'tx tx-s');
    return {
      period: 8, still: 5,
      draw: function (t) {
        var u = H.ease(H.seg(t, 1.2, 3.5));
        d2.forEach(function (d, i) {
          var p = people[i], zx = (p[0] - ms) / ss, zy = (p[1] - ma) / sa;
          H.A(d, { cx: P2.X(H.lerp(0, zx, u)), cy: P2.Y(H.lerp(0, zy, u)) });
        });
        H.vis(n2, H.seg(t, 3.5, 4));
      }
    };
  };

  /* ---------- 4.11 End-to-end pipeline ---------- */
  F['ml-pipeline'] = function (svg, H) {
    H.view(svg, 640, 210);
    var st = [['1. Load', 'read the data'], ['2. Explore', 'look and plot'], ['3. Clean', 'fix the gaps'], ['4. Split', 'train / test'], ['5. Train', 'fit models'], ['6. Evaluate', 'score on test'], ['7. Use', 'predict new']];
    var B = st.map(function (s, i) {
      var x = 12 + i * 89;
      var b = H.box(svg, x, 60, 80, 46, s[0], 'f-surf s-line', 'tx tx-s tx-b');
      H.T(svg, x + 40, 126, s[1], 'tx tx-s tx-mut');
      if (i) H.arrow(svg, x - 8, 83, x - 1, 83);
      return b;
    });
    var dot = H.E('circle', { r: 7, cy: 40, 'class': 'f-acc' }, svg);
    var back = H.E('path', { d: 'M500,110 C500,180 320,180 320,110', fill: 'none', 'class': 's-acc', 'stroke-width': 2, 'stroke-dasharray': '5 4' }, svg);
    var bt = H.T(svg, 410, 190, 'not good enough? go back and improve the data or features', 'tx tx-s tx-acc');
    return {
      period: 11, still: 10,
      draw: function (t) {
        var k = Math.min(6, Math.floor(t / 1.2));
        B.forEach(function (b, i) { H.A(b.r, { 'class': i === k ? 'f-acc-l s-acc' : i < k ? 'f-grn-l s-grn' : 'f-surf s-line' }); });
        H.A(dot, { cx: 52 + Math.min(6, t / 1.2) * 89 });
        H.vis(back, H.seg(t, 8.6, 9.2)); H.vis(bt, H.seg(t, 8.6, 9.2));
      }
    };
  };

  /* ---------- 5.2 The artificial neuron ---------- */
  F['neuron-detail'] = function (svg, H) {
    H.view(svg, 640, 250);
    var xs = [0.9, 0.2, 0.6], ws = [0.8, -0.5, 0.4], b = -0.1, names = ['x₁ = 0.9', 'x₂ = 0.2', 'x₃ = 0.6'];
    var ins = xs.map(function (x, i) { return H.box(svg, 20, 30 + i * 70, 90, 36, names[i], 'f-blu-l s-blu', 'tx tx-s tx-b tx-m'); });
    var sum = H.E('circle', { cx: 300, cy: 118, r: 40, 'class': 'f-surf s-ink', 'stroke-width': 2 }, svg);
    H.T(svg, 300, 114, 'Σ', 'tx tx-b tx-big'); var st = H.T(svg, 300, 136, '', 'tx tx-s tx-m');
    var act = H.box(svg, 400, 96, 90, 44, 'ReLU', 'f-surf s-ink', 'tx tx-b');
    var out = H.box(svg, 530, 96, 96, 44, '', 'f-grn-l s-grn', 'tx tx-b tx-m');
    H.arrow(svg, 340, 118, 400, 118); H.arrow(svg, 490, 118, 530, 118);
    var wl = ins.map(function (b2, i) {
      var y = 48 + i * 70;
      H.arrow(svg, 110, y, 262, 118 + (i - 1) * 16, 's-mut');
      return H.T(svg, 180, y + (118 + (i - 1) * 16 - y) * 0.45 - 8, 'w = ' + ws[i], 'tx tx-s tx-m tx-b');
    });
    H.T(svg, 300, 190, 'bias b = −0.1', 'tx tx-s tx-m');
    var pulses = xs.map(function () { return H.E('circle', { r: 5, 'class': 'f-acc' }, svg); });
    var cap = H.T(svg, 320, 236, '', 'tx tx-s');
    var z = xs[0] * ws[0] + xs[1] * ws[1] + xs[2] * ws[2] + b, y = Math.max(0, z);
    return {
      period: 9, still: 7,
      draw: function (t) {
        var u = H.seg(t, 0.6, 2.2);
        pulses.forEach(function (p, i) { var y0 = 48 + i * 70; H.A(p, { cx: H.lerp(110, 262, u), cy: H.lerp(y0, 118 + (i - 1) * 16, u) }); H.vis(p, u > 0 && u < 1 ? 1 : 0); });
        st.textContent = t > 2.4 ? 'z = ' + z.toFixed(2) : '';
        out.t.textContent = t > 4.2 ? 'out = ' + y.toFixed(2) : '';
        H.A(act.r, { 'class': t > 3.2 && t < 4.4 ? 'f-acc-l s-acc' : 'f-surf s-ink' });
        cap.textContent = t < 2.4 ? 'Each input is multiplied by its weight…' : t < 3.4 ? '…the results are added up, plus the bias: 0.72 − 0.10 + 0.24 − 0.10 = 0.76' : 'ReLU keeps positive numbers and turns negatives into 0.';
      }
    };
  };

  /* ---------- 5.3 A layer is a matrix multiplication ---------- */
  F['layer-matmul'] = function (svg, H) {
    H.view(svg, 640, 230);
    var x = [1, 2], W = [[0.5, -1], [1, 1], [-0.5, 2]], bb = [0, -1, 0.5];
    H.T(svg, 70, 24, 'input x', 'tx tx-s tx-mut'); H.T(svg, 230, 24, 'weights W (3 × 2)', 'tx tx-s tx-mut'); H.T(svg, 420, 24, '+ bias', 'tx tx-s tx-mut'); H.T(svg, 560, 24, 'output (3 numbers)', 'tx tx-s tx-mut');
    var xc = x.map(function (v, i) { return H.box(svg, 45, 70 + i * 44, 50, 36, String(v), 'f-blu-l s-blu', 'tx tx-b tx-m'); });
    var rows = W.map(function (r, i) { return r.map(function (v, j) { return H.box(svg, 170 + j * 64, 46 + i * 44, 58, 36, String(v), 'f-surf s-line', 'tx tx-b tx-m'); }); });
    var bc = bb.map(function (v, i) { return H.box(svg, 395, 46 + i * 44, 50, 36, String(v), 'f-surf s-line', 'tx tx-b tx-m'); });
    var oc = W.map(function (r, i) { return H.box(svg, 520, 46 + i * 44, 80, 36, '', 'f-grn-l s-grn', 'tx tx-b tx-m'); });
    H.T(svg, 140, 112, '·', 'tx tx-b tx-big'); H.T(svg, 370, 112, '+', 'tx tx-b tx-big'); H.T(svg, 485, 112, '=', 'tx tx-b tx-big');
    var cap = H.T(svg, 320, 210, '', 'tx tx-s tx-m');
    return {
      period: 9, still: 8.5,
      draw: function (t) {
        var k = Math.min(3, Math.floor((t - 0.6) / 2));
        rows.forEach(function (r, i) { r.forEach(function (c) { H.A(c.r, { 'class': i === k ? 'f-acc-l s-acc' : 'f-surf s-line' }); }); H.A(bc[i].r, { 'class': i === k ? 'f-acc-l s-acc' : 'f-surf s-line' }); });
        oc.forEach(function (o, i) {
          var v = W[i][0] * x[0] + W[i][1] * x[1] + bb[i];
          o.t.textContent = t > 0.6 + i * 2 + 1.2 ? v.toFixed(1) : '';
        });
        if (k >= 0 && k < 3) cap.textContent = 'row ' + (k + 1) + ': ' + W[k][0] + '×' + x[0] + ' + ' + W[k][1] + '×' + x[1] + ' + ' + bb[k] + ' = ' + (W[k][0] * x[0] + W[k][1] * x[1] + bb[k]).toFixed(1);
        else cap.textContent = t < 0.6 ? 'One layer = every neuron\'s weighted sum, all at once' : 'Three neurons computed in one matrix multiplication';
      }
    };
  };

  /* ---------- 5.4 Activation functions and why they matter ---------- */
  F['activations'] = function (svg, H) {
    H.view(svg, 640, 240);
    var fns = [['ReLU', function (z) { return Math.max(0, z); }, 'max(0, z): simple and fast, the default today'],
      ['Sigmoid', function (z) { return 1 / (1 + Math.exp(-z)); }, 'squashes to 0…1: used for probabilities'],
      ['Tanh', function (z) { return Math.tanh(z); }, 'squashes to −1…1, centred on zero']];
    var P = plot(H, svg, 40, 20, 300, 190, -4, 4, -1.2, 1.6, ['input z', 'output']);
    H.E('line', { x1: P.X(-4), y1: P.Y(0), x2: P.X(4), y2: P.Y(0), 'class': 's-line' }, svg);
    H.E('line', { x1: P.X(0), y1: P.Y(-1.2), x2: P.X(0), y2: P.Y(1.6), 'class': 's-line' }, svg);
    var path = H.E('path', { fill: 'none', 'class': 's-acc', 'stroke-width': 3.5 }, svg);
    var nm = H.T(svg, 380, 70, '', 'tx tx-b tx-big', 'start'), ds = H.T(svg, 380, 98, '', 'tx tx-s', 'start');
    H.T(svg, 380, 160, 'Without these bends, stacking 100 layers', 'tx tx-s', 'start');
    H.T(svg, 380, 178, 'would still only draw a straight line.', 'tx tx-s', 'start');
    function curve(fa, fb, u) {
      var d = ''; for (var i = 0; i <= 80; i++) { var z = -4 + i * 0.1; var v = H.lerp(fa(z), fb(z), u); d += (i ? 'L' : 'M') + P.X(z).toFixed(1) + ',' + P.Y(Math.max(-1.2, Math.min(1.6, v))).toFixed(1); }
      return d;
    }
    return {
      period: 9, still: 1.5,
      draw: function (t) {
        var k = Math.floor(t / 3) % 3, u = H.ease(H.seg(t % 3, 0, 0.6)), prev = fns[(k + 2) % 3];
        H.A(path, { d: curve(prev[1], fns[k][1], u) });
        nm.textContent = fns[k][0]; ds.textContent = fns[k][2];
      }
    };
  };

  /* ---------- 5.5 Learning rate ---------- */
  F['learning-rate'] = function (svg, H) {
    H.view(svg, 640, 240);
    var cfg = [['too small (0.02)', 0.02], ['about right (0.3)', 0.3], ['too large (1.05)', 1.05]];
    var balls = [], labs = [];
    cfg.forEach(function (c, i) {
      var P = plot(H, svg, 16 + i * 210, 30, 190, 160, -3, 3, 0, 9.5);
      var d = ''; for (var k = 0; k <= 60; k++) { var x = -3 + k * 0.1; d += (k ? 'L' : 'M') + P.X(x).toFixed(1) + ',' + P.Y(x * x).toFixed(1); }
      H.E('path', { d: d, fill: 'none', 'class': 's-mut', 'stroke-width': 2 }, svg);
      H.T(svg, 111 + i * 210, 20, c[0], 'tx tx-b');
      var hist = [i === 2 ? 0.9 : 2.6]; for (k = 0; k < 14; k++) hist.push(hist[hist.length - 1] - c[1] * 2 * hist[hist.length - 1]);
      balls.push({ P: P, h: hist, n: H.E('circle', { r: 7, 'class': 'f-acc' }, svg), tr: H.E('path', { fill: 'none', 'class': 's-acc', 'stroke-width': 1.3, 'stroke-dasharray': '3 3' }, svg) });
      labs.push(H.T(svg, 111 + i * 210, 214, '', 'tx tx-s'));
    });
    var msg = ['crawls: needs thousands of steps', 'settles quickly at the bottom', 'overshoots, bounces and blows up'];
    return {
      period: 9, still: 8,
      draw: function (t) {
        var f = H.seg(t, 0.5, 7) * 14, k = Math.min(13, Math.floor(f)), u = f - k;
        balls.forEach(function (b, i) {
          var x = H.lerp(b.h[k], b.h[k + 1], H.ease(u)), xc = Math.max(-3, Math.min(3, x));
          H.A(b.n, { cx: b.P.X(xc), cy: b.P.Y(Math.min(9.5, xc * xc)) });
          var d = ''; for (var j = 0; j <= k; j++) { var v = Math.max(-3, Math.min(3, b.h[j])); d += (j ? 'L' : 'M') + b.P.X(v) + ',' + b.P.Y(Math.min(9.5, v * v)); }
          H.A(b.tr, { d: d });
          labs[i].textContent = t > 7 ? msg[i] : '';
        });
      }
    };
  };

  /* ---------- 5.6 Backpropagation ---------- */
  F['backprop'] = function (svg, H) {
    H.view(svg, 640, 260);
    var nodes = [['x = 2', 40], ['h = w₁·x', 190], ['ŷ = w₂·h', 340], ['loss', 490]];
    var B = nodes.map(function (n) { return H.box(svg, n[1], 70, 110, 44, n[0], 'f-surf s-ink', 'tx tx-b tx-m'); });
    [150, 300, 450].forEach(function (x) { H.arrow(svg, x, 92, x + 40, 92); });
    var fv = [H.T(svg, 95, 140, '', 'tx tx-s tx-m tx-blu'), H.T(svg, 245, 140, '', 'tx tx-s tx-m tx-blu'), H.T(svg, 395, 140, '', 'tx tx-s tx-m tx-blu'), H.T(svg, 545, 140, '', 'tx tx-s tx-m tx-blu')];
    var gv = [H.T(svg, 245, 190, '', 'tx tx-s tx-m tx-acc'), H.T(svg, 395, 190, '', 'tx tx-s tx-m tx-acc'), H.T(svg, 545, 190, '', 'tx tx-s tx-m tx-acc')];
    var back = H.E('path', { d: 'M545,168 L95,168', 'class': 's-acc', 'stroke-width': 2, 'stroke-dasharray': '6 5' }, svg);
    var pulse = H.E('circle', { r: 6, cy: 92, 'class': 'f-blu' }, svg), gp = H.E('circle', { r: 6, cy: 168, 'class': 'f-acc' }, svg);
    H.T(svg, 70, 30, 'w₁ = 1.5   w₂ = 0.5   target y = 3', 'tx tx-s tx-m', 'start');
    var cap = H.T(svg, 320, 240, '', 'tx tx-s');
    // x=2, h=3, yhat=1.5, loss=(1.5-3)^2=2.25 ; dL/dyhat = 2(yhat-y) = -3 ; dL/dw2 = -3*h = -9 ; dL/dh = -3*w2 = -1.5 ; dL/dw1 = -1.5*x = -3
    return {
      period: 12, still: 11,
      draw: function (t) {
        var u = H.seg(t, 0.5, 4);
        H.A(pulse, { cx: H.lerp(95, 545, u) }); H.vis(pulse, u > 0 && u < 1 ? 1 : 0);
        fv[0].textContent = t > 0.6 ? 'x = 2' : ''; fv[1].textContent = t > 1.6 ? 'h = 3' : '';
        fv[2].textContent = t > 2.7 ? 'ŷ = 1.5' : ''; fv[3].textContent = t > 3.8 ? '(1.5 − 3)² = 2.25' : '';
        var v = H.seg(t, 5, 9);
        H.vis(back, v > 0 ? 1 : 0); H.A(gp, { cx: H.lerp(545, 245, v) }); H.vis(gp, v > 0 && v < 1 ? 1 : 0);
        gv[2].textContent = t > 5.2 ? '∂L/∂ŷ = 2(ŷ − y) = −3' : '';
        gv[1].textContent = t > 6.6 ? '∂L/∂w₂ = −3 × h = −9' : '';
        gv[0].textContent = t > 8.2 ? '∂L/∂w₁ = −3 × w₂ × x = −3' : '';
        B.forEach(function (b, i) { H.A(b.r, { 'class': (t < 4.5 && u * 3.2 >= i) ? 'f-blu-l s-blu' : (t > 5 && v * 3 >= 3 - i && i > 0) ? 'f-acc-l s-acc' : 'f-surf s-ink' }); });
        cap.textContent = t < 4.6 ? 'Forward pass: compute the prediction and the loss' : t < 9.4 ? 'Backward pass: the chain rule passes "blame" back, one step at a time' : 'Both gradients are negative, so both weights go UP: w ← w − rate × gradient';
      }
    };
  };

  /* ---------- 5.7 Training curves and early stopping ---------- */
  F['loss-curves'] = function (svg, H) {
    H.view(svg, 640, 250);
    var P = plot(H, svg, 50, 20, 400, 190, 0, 50, 0, 1.2, ['epoch', 'loss']);
    function tr(e) { return 1.05 * Math.exp(-e / 9) + 0.05; }
    function va(e) { return 1.05 * Math.exp(-e / 9) + 0.12 + 0.0009 * Math.pow(Math.max(0, e - 14), 2); }
    var pt = H.E('path', { fill: 'none', 'class': 's-blu', 'stroke-width': 3 }, svg), pv = H.E('path', { fill: 'none', 'class': 's-acc', 'stroke-width': 3 }, svg);
    var best = 0, bv = 9; for (var e = 0; e <= 50; e += 0.5) if (va(e) < bv) { bv = va(e); best = e; }
    var stop = H.E('line', { x1: P.X(best), x2: P.X(best), y1: P.Y(0), y2: P.Y(1.2), 'class': 's-grn', 'stroke-width': 2, 'stroke-dasharray': '5 4' }, svg);
    var stl = H.T(svg, P.X(best) + 6, 40, 'best point: stop here', 'tx tx-s tx-grn tx-b', 'start');
    H.T(svg, 470, 60, '━ training loss', 'tx tx-s tx-blu tx-b', 'start'); H.T(svg, 470, 82, '━ validation loss', 'tx tx-s tx-acc tx-b', 'start');
    var n1 = H.T(svg, 470, 140, '', 'tx tx-s', 'start'), n2 = H.T(svg, 470, 158, '', 'tx tx-s', 'start'), n3 = H.T(svg, 470, 176, '', 'tx tx-s', 'start');
    return {
      period: 10, still: 9,
      draw: function (t) {
        var E2 = H.seg(t, 0.4, 7.5) * 50, a = '', b = '';
        for (var e = 0; e <= E2; e += 0.5) { a += (e ? 'L' : 'M') + P.X(e) + ',' + P.Y(tr(e)); b += (e ? 'L' : 'M') + P.X(e) + ',' + P.Y(va(e)); }
        H.A(pt, { d: a }); H.A(pv, { d: b });
        var show = E2 > best + 8; H.vis(stop, show ? 1 : 0); H.vis(stl, show ? 1 : 0);
        n1.textContent = show ? 'After this, training loss keeps falling' : '';
        n2.textContent = show ? 'but validation loss rises:' : ''; n3.textContent = show ? 'the network is memorising (overfitting).' : '';
      }
    };
  };

  F['dropout'] = function (svg, H) {
    H.view(svg, 640, 220);
    var L = [3, 5, 5, 2], X = [80, 240, 400, 560], N = [];
    L.forEach(function (n, li) { var col = []; for (var i = 0; i < n; i++) col.push([X[li], 110 + (i - (n - 1) / 2) * 38]); N.push(col); });
    var edges = [];
    for (var li = 0; li < 3; li++) N[li].forEach(function (a, i) { N[li + 1].forEach(function (b, j) { edges.push({ l: li, i: i, j: j, n: H.E('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'class': 's-mut', 'stroke-width': 1 }, svg) }); }); });
    var circ = N.map(function (col) { return col.map(function (p) { return H.E('circle', { cx: p[0], cy: p[1], r: 13, 'class': 'f-blu' }, svg); }); });
    var cap = H.T(svg, 320, 212, '', 'tx tx-s');
    var r = H.rng(3), masks = []; for (var s = 0; s < 6; s++) { var m = {}; [1, 2].forEach(function (li) { for (var i = 0; i < 5; i++) if (r() < 0.4) m[li + ',' + i] = 1; }); masks.push(m); }
    return {
      period: 9, still: 2,
      draw: function (t) {
        var k = Math.floor(t / 1.5) % masks.length, m = masks[k];
        circ.forEach(function (col, li) { col.forEach(function (c, i) { var off = m[li + ',' + i]; H.A(c, { 'class': off ? 'f-mut-l' : 'f-blu' }); }); });
        edges.forEach(function (e) { var off = m[e.l + ',' + e.i] || m[(e.l + 1) + ',' + e.j]; H.A(e.n, { opacity: off ? 0.08 : 0.6 }); });
        cap.textContent = 'Training step ' + (k + 1) + ': a different random 40% of hidden neurons are switched off';
      }
    };
  };

  /* ---------- 5.8 Convolution ---------- */
  F['convolution'] = function (svg, H) {
    H.view(svg, 640, 260);
    var img = ['000000', '011110', '011110', '011110', '011110', '000000'].map(function (r) { return r.split('').map(Number); });
    var K = [[1, 0, -1], [1, 0, -1], [1, 0, -1]], S = 30;
    H.T(svg, 110, 20, 'image (6×6)', 'tx tx-s tx-mut'); H.T(svg, 300, 20, 'filter (3×3)', 'tx tx-s tx-mut'); H.T(svg, 500, 20, 'feature map (4×4)', 'tx tx-s tx-mut');
    img.forEach(function (row, i) { row.forEach(function (v, j) { H.E('rect', { x: 20 + j * S, y: 34 + i * S, width: S - 2, height: S - 2, rx: 3, 'class': v ? 'f-ink' : 'f-gnd s-line' }, svg); }); });
    K.forEach(function (row, i) { row.forEach(function (v, j) { H.box(svg, 255 + j * 32, 70 + i * 32, 30, 30, String(v), v > 0 ? 'f-blu-l s-blu' : v < 0 ? 'f-acc-l s-acc' : 'f-surf s-line', 'tx tx-s tx-b tx-m'); }); });
    var win = H.E('rect', { width: S * 3 - 2, height: S * 3 - 2, rx: 4, fill: 'none', 'class': 's-acc', 'stroke-width': 3 }, svg);
    var out = [], vals = [];
    for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) {
      var v = 0; for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) v += img[i + a][j + b] * K[a][b];
      vals.push(v); out.push(H.box(svg, 440 + j * 32, 70 + i * 32, 30, 30, '', 'f-surf s-line', 'tx tx-s tx-b tx-m'));
    }
    var cap = H.T(svg, 320, 238, '', 'tx tx-s');
    return {
      period: 11, still: 10.5,
      draw: function (t) {
        var k = Math.min(15, Math.floor(H.seg(t, 0.4, 9.6) * 16));
        H.A(win, { x: 20 + (k % 4) * S - 1, y: 34 + Math.floor(k / 4) * S - 1 });
        out.forEach(function (o, i) {
          o.t.textContent = i <= k ? String(vals[i]) : '';
          H.A(o.r, { 'class': i > k ? 'f-surf s-line' : vals[i] > 0 ? 'f-blu-l s-blu' : vals[i] < 0 ? 'f-acc-l s-acc' : 'f-surf s-line' });
        });
        cap.textContent = t < 10 ? 'Slide the filter: multiply the 9 pairs, add them up, write one number' : 'Non-zero only at the left and right edges: the filter is a vertical-edge detector.';
      }
    };
  };

  /* ---------- 5.9 RNN vs attention ---------- */
  F['rnn-vs-attention'] = function (svg, H) {
    H.view(svg, 640, 270);
    var w = ['The', 'cat', 'sat', 'because', 'it', 'was', 'tired'];
    H.T(svg, 320, 18, 'RNN: reads one word at a time, passing a memory along', 'tx tx-s tx-b');
    var rb = w.map(function (s, i) { return H.box(svg, 18 + i * 88, 34, 78, 30, s, 'f-surf s-line', 'tx tx-s tx-b'); });
    var mem = H.E('circle', { r: 7, cy: 82, 'class': 'f-acc' }, svg);
    for (var i = 0; i < 6; i++) H.arrow(svg, 96 + i * 88, 82, 106 + i * 88, 82, 's-mut');
    H.T(svg, 320, 132, 'Attention (transformers): every word looks at every other word at once', 'tx tx-s tx-b');
    var ab = w.map(function (s, i) { return H.box(svg, 18 + i * 88, 212, 78, 30, s, 'f-surf s-line', 'tx tx-s tx-b'); });
    var wts = [0.05, 0.62, 0.08, 0.05, 0, 0.08, 0.12], arcs = [];
    w.forEach(function (s, j) {
      if (j === 4) return;
      var x1 = 57 + 4 * 88, x2 = 57 + j * 88, mid = (x1 + x2) / 2, hgt = 30 + Math.abs(x1 - x2) * 0.18;
      arcs.push({ j: j, n: H.E('path', { d: 'M' + x1 + ',212 Q' + mid + ',' + (212 - hgt * 1.6) + ' ' + x2 + ',212', fill: 'none', 'class': 's-acc', 'stroke-linecap': 'round' }, svg) });
    });
    var note = H.T(svg, 320, 262, '', 'tx tx-s');
    return {
      period: 11, still: 10,
      draw: function (t) {
        var u = H.seg(t, 0.3, 4.8) * 6, k = Math.min(6, Math.floor(u));
        rb.forEach(function (b, i) { H.A(b.r, { 'class': i === k && t < 5 ? 'f-acc-l s-acc' : i < k || t >= 5 ? 'f-blu-l s-blu' : 'f-surf s-line' }); });
        H.A(mem, { cx: 57 + Math.min(6, u) * 88 });
        var v = H.seg(t, 5.5, 7);
        ab.forEach(function (b, i) { H.A(b.r, { 'class': i === 4 && v > 0 ? 'f-acc-l s-acc' : i === 1 && v >= 1 ? 'f-grn-l s-grn' : 'f-surf s-line' }); });
        arcs.forEach(function (a) { H.A(a.n, { 'stroke-width': (0.6 + wts[a.j] * 9).toFixed(2), opacity: (v * (0.25 + wts[a.j])).toFixed(2) }); });
        note.textContent = v >= 1 ? '"it" pays most attention to "cat": that is what "it" refers to' : '';
      }
    };
  };
})();
