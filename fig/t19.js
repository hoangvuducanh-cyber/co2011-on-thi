window.FIG = window.FIG || {};
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var COL = { r: 'var(--c-r)', b: 'var(--c-b)', xs: 'var(--c-xs)', n: 'var(--c-n)', a0: 'var(--c-a0)', ok: 'var(--c-ok)', bad: 'var(--c-bad)', q: 'var(--c-q)', s: 'var(--c-s)' };
  function E(t, a, p, txt) {
    var e = document.createElementNS(NS, t);
    for (var k in a) e.setAttribute(k, a[k]);
    if (txt != null) e.textContent = txt;
    if (p) p.appendChild(e);
    return e;
  }
  function T(p, x, y, s, col, anc, sz) {
    return E('text', { x: x, y: y, 'font-size': sz || 15, 'text-anchor': anc || 'start', style: 'fill:' + (col || 'currentColor') }, p, s);
  }
  function mini(g, x, y, w, h, seq, ref, col) {
    if (!seq.length) return;
    var all = ref == null ? seq : seq.concat([ref]), lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
    if (hi === lo) { hi += 1; lo -= 1; }
    var pd = (hi - lo) * 0.12; lo -= pd; hi += pd;
    function px(i) { return x + (seq.length > 1 ? i * w / (seq.length - 1) : w / 2); }
    function py(v) { return y + h - (v - lo) / (hi - lo) * h; }
    E('rect', { x: x, y: y, width: w, height: h, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
    if (ref != null) E('line', { x1: x, x2: x + w, y1: py(ref), y2: py(ref), style: 'stroke:var(--c-xs);stroke-dasharray:4 3' }, g);
    E('polyline', { points: seq.map(function (v, i) { return px(i) + ',' + py(v); }).join(' '), fill: 'none', style: 'stroke:' + col + ';stroke-width:2' }, g);
    seq.forEach(function (v, i) { E('circle', { cx: px(i), cy: py(v), r: 3.5, style: 'fill:' + col }, g); });
  }
  function pair(el, L, R) {
    var svg = E('svg', { viewBox: '0 0 340 215', width: '100%', role: 'img' }, el);
    [[L, 8, 'SAI', COL.bad], [R, 176, 'ĐÚNG', COL.ok]].forEach(function (c) {
      T(svg, c[1], 20, c[2], c[3], 'start', 16).setAttribute('font-weight', '700');
      c[0].t.forEach(function (l, i) { T(svg, c[1], 42 + i * 18, l, null, 'start', 14); });
      c[0].draw(svg, c[1], 96, 156, 110);
    });
    E('line', { x1: 170, x2: 170, y1: 8, y2: 208, style: 'stroke:currentColor;opacity:.25' }, svg);
    return svg;
  }
  function iter(f, x0, n) { var s = [x0]; for (var i = 0; i < n; i++) s.push(f(s[i])); return s; }
  var F1 = function (x) { return (x * x + 2) / 3; };
  var F2 = function (x) { return -1.5 * x + 2.5; };
  var F3 = function (x) { return x + x * x; };
  var TRAPS = [
    [{ t: ['f(2) = 2 đúng nên', '2 ổn định: dãy về 2'], draw: function (g, x, y, w, h) { mini(g, x, y, w, h, [2.1, 2.05, 2.03, 2.01, 2.0], 2, COL.bad); } },
     { t: ['|f′(2)| = 4/3 > 1:', 'dãy rời xa 2'], draw: function (g, x, y, w, h) { mini(g, x, y, w, h, iter(F1, 2.1, 4), 2, COL.ok); } }],
    [{ t: ['f′ = −1,5 < 1', 'nên ổn định'], draw: function (g, x, y, w, h) { mini(g, x, y, w, h, [1.1, 1.05, 1.02, 1.01, 1.0, 1.0], 1, COL.bad); } },
     { t: ['|−1,5| > 1: dãy', 'văng, xoay quanh 1'], draw: function (g, x, y, w, h) { mini(g, x, y, w, h, iter(F2, 1.1, 5), 1, COL.ok); } }],
    [{ t: ['|f′(0)| = 1 nên', 'ổn định: về 0'], draw: function (g, x, y, w, h) { mini(g, x, y, w, h, [0.1, 0.07, 0.04, 0.02, 0.0], 0, COL.bad); } },
     { t: ['x₀ = 0,1 rời đi,', 'x₀ = −0,1 về 0: biên'], draw: function (g, x, y, w, h) { mini(g, x, y, w, h, iter(F3, 0.1, 6), 0, COL.ok); } }]];

  var S = null, OX = 40, OY = 330, SC = 105;
  function X(v) { return OX + SC * v; }
  function Y(v) { return OY - SC * v; }
  function web(f, x0, ymax, n) {
    var d = 'M' + X(x0) + ' ' + Y(0), x = x0, last = [x0, 0];
    for (var i = 0; i < n; i++) {
      var y = f(x);
      if (y > ymax) break;
      d += ' L' + X(x) + ' ' + Y(y) + ' L' + X(y) + ' ' + Y(y); x = y; last = [y, y];
    }
    return { d: d, end: last };
  }

  window.FIG.t19 = {
    mount: function (el, opts) {
      S = { items: [], red: !!(opts && opts.reduced) };
      var svg = E('svg', { viewBox: '0 0 360 380', width: '100%', role: 'img', 'aria-label': 'Đồ thị f, đường chéo, hai điểm cân bằng và mạng nhện' }, el);
      S.svg = svg;
      function G(from, to, sym) { var g = E('g', sym ? { 'data-sym': sym } : {}, svg); S.items.push({ g: g, from: from, to: to }); return g; }
      function D(from, to, d, col, sym) {
        var p = E('path', { d: d, pathLength: 1, fill: 'none', 'data-sym': sym || '', style: 'stroke:' + col + ';stroke-width:2.2;stroke-dasharray:1;stroke-dashoffset:1;opacity:0' }, svg);
        S.items.push({ g: p, from: from, to: to, draw: true });
      }
      var g0 = G(0, 99);
      E('line', { x1: OX, y1: OY, x2: X(3), y2: OY, style: 'stroke:currentColor;opacity:.5' }, g0);
      E('line', { x1: OX, y1: OY, x2: OX, y2: Y(3), style: 'stroke:currentColor;opacity:.5' }, g0);
      E('line', { x1: OX, y1: OY, x2: X(3), y2: Y(3), style: 'stroke:currentColor;opacity:.45;stroke-dasharray:5 4' }, g0);
      var pts = []; for (var x = 0; x <= 2.64; x += 0.04) pts.push(X(x) + ',' + Y(F1(x)));
      E('polyline', { points: pts.join(' '), fill: 'none', style: 'stroke:currentColor;stroke-width:2.6' }, g0);
      T(g0, 230, 30, 'y = f(x)', null, 'start', 15);
      T(g0, 318, 70, 'y = x', null, 'start', 15);
      [0, 1, 2, 3].forEach(function (v) { T(g0, X(v), 350, String(v), null, 'middle', 14); });
      // bước 1: hai điểm cân bằng
      var g1 = G(1, 99, 'xs');
      [1, 2].forEach(function (v) {
        E('line', { x1: X(v), y1: Y(v), x2: X(v), y2: OY, style: 'stroke:' + COL.xs + ';stroke-dasharray:3 3' }, g1);
        E('circle', { cx: X(v), cy: Y(v), r: 6, style: 'fill:' + COL.xs }, g1);
      });
      T(g1, X(1) + 8, Y(1) + 26, 'x* = 1', COL.xs, 'start', 15);
      T(g1, X(2) + 8, Y(2) + 26, 'x* = 2', COL.xs, 'start', 15);
      // bước 2: tiếp tuyến (độ dốc f′)
      var g2 = G(2, 3, 'r');
      [[1, 2 / 3, 0.45, 1.55], [2, 4 / 3, 1.55, 2.45]].forEach(function (a) {
        E('line', { x1: X(a[2]), y1: Y(a[0] + a[1] * (a[2] - a[0])), x2: X(a[3]), y2: Y(a[0] + a[1] * (a[3] - a[0])), style: 'stroke:' + COL.r + ';stroke-width:3' }, g2);
      });
      T(g2, 50, 70, 'tiếp tuyến = độ dốc f′', COL.r, 'start', 15);
      // bước 3: giá trị |f′| tô màu
      var g3 = G(3, 99, 'r');
      E('line', { x1: X(0.45), y1: Y(1 + 2 / 3 * -0.55), x2: X(1.55), y2: Y(1 + 2 / 3 * 0.55), style: 'stroke:' + COL.ok + ';stroke-width:3' }, g3);
      E('line', { x1: X(1.55), y1: Y(2 + 4 / 3 * -0.45), x2: X(2.45), y2: Y(2 + 4 / 3 * 0.45), style: 'stroke:' + COL.bad + ';stroke-width:3' }, g3);
      E('circle', { cx: X(1), cy: Y(1), r: 7, style: 'fill:' + COL.ok }, g3);
      E('circle', { cx: X(2), cy: Y(2), r: 7, style: 'fill:' + COL.bad }, g3);
      T(g3, 50, 70, '|f′(1)| = 2/3 < 1: ổn định', COL.ok, 'start', 15);
      T(g3, 50, 92, '|f′(2)| = 4/3 > 1: không', COL.bad, 'start', 15);
      // bước 4, 5: mạng nhện
      var A = web(F1, 1.5, 3, 8), B = web(F1, 2.1, 3, 8);
      D(4, 99, A.d, COL.ok, 'acc');
      D(5, 99, B.d, COL.bad, 'rej');
      var g4 = G(4, 99);
      E('circle', { cx: X(1.5), cy: OY, r: 5, style: 'fill:' + COL.ok }, g4);
      T(g4, X(1.5), 372, 'x₀ = 1,5', COL.ok, 'middle', 14);
      var g5 = G(5, 99);
      E('circle', { cx: X(2.1), cy: OY, r: 5, style: 'fill:' + COL.bad }, g5);
      T(g5, X(2.1) + 6, 372, 'x₀ = 2,1', COL.bad, 'middle', 14);
      this.step(opts && opts.step != null ? opts.step : 0);
    },
    step: function (i) {
      if (!S) return;
      S.items.forEach(function (it) {
        var on = i >= it.from && i < it.to, s = it.g.style;
        if (it.draw) {
          s.transition = S.red ? 'none' : 'stroke-dashoffset .6s ease-out';
          s.strokeDashoffset = on ? 0 : 1;
          s.opacity = on ? 1 : 0;
        } else {
          s.transition = S.red ? 'none' : 'opacity .4s ease-out';
          s.opacity = on ? 1 : 0;
        }
      });
    },
    hl: function (sym, on) {
      if (!S) return;
      Array.prototype.forEach.call(S.svg.querySelectorAll('[data-sym="' + sym + '"]'), function (e) { e.classList.toggle('is-hl', !!on); });
    },
    trap: function (el, k) { var t = TRAPS[k % TRAPS.length]; pair(el, t[0], t[1]); },
    vivon: function (el) {
      var svg = E('svg', { viewBox: '0 0 360 200', width: '100%', role: 'img', 'aria-label': 'Viên bi ở đáy thung lũng và trên đỉnh đồi' }, el);
      // đáy thung lũng: y = 70 + 40u², đỉnh đồi: y = 110 − 40u² (u từ −1 đến 1)
      var v = [], h = [], i, u;
      for (i = 0; i <= 20; i++) { u = -1 + i / 10; v.push((80 + u * 70) + ',' + (70 + 40 * u * u)); h.push((280 + u * 70) + ',' + (110 - 40 * u * u)); }
      E('polyline', { points: v.join(' '), fill: 'none', 'data-sym': 'acc', style: 'stroke:' + COL.ok + ';stroke-width:3' }, svg);
      E('polyline', { points: h.join(' '), fill: 'none', 'data-sym': 'rej', style: 'stroke:' + COL.bad + ';stroke-width:3' }, svg);
      E('circle', { cx: 40, cy: 83, r: 7, style: 'fill:' + COL.ok }, svg);
      E('circle', { cx: 280 + 14, cy: 110 - 40 * 0.04, r: 7, style: 'fill:' + COL.bad }, svg);
      T(svg, 80, 150, '|f′| < 1', COL.ok, 'middle', 15); T(svg, 80, 170, 'bi về đáy', COL.ok, 'middle', 14);
      T(svg, 280, 150, '|f′| > 1', COL.bad, 'middle', 15); T(svg, 280, 170, 'bi rơi xa', COL.bad, 'middle', 14);
    }
  };
})();
