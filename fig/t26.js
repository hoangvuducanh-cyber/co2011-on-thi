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
  function lg(r) { return function (x) { return r * x * (1 - x); }; }
  function iter(f, x0, n) { var s = [x0]; for (var i = 0; i < n; i++) s.push(f(s[i])); return s; }
  var TRAPS = [
    [{ t: ['−1,2 < 1 nên ổn định,', 'về 0,6875'], draw: function (g, x, y, w, h) { mini(g, x, y, w, h, [0.5, 0.62, 0.66, 0.68, 0.69, 0.6875], 0.6875, COL.bad); } },
     { t: ['|−1,2| > 1: nhảy', '0,513 ↔ 0,799'], draw: function (g, x, y, w, h) { mini(g, x, y, w, h, iter(lg(3.2), 0.5, 12), 0.6875, COL.ok); } }],
    [{ t: ['r = 2,8, f′ = −0,8', 'âm nên bất ổn'], draw: function (g, x, y, w, h) { mini(g, x, y, w, h, [0.5, 0.7, 0.4, 0.8, 0.3, 0.9], 0.6429, COL.bad); } },
     { t: ['|−0,8| < 1: xoay', 'vào 0,643'], draw: function (g, x, y, w, h) { mini(g, x, y, w, h, iter(lg(2.8), 0.3, 12), 9 / 14, COL.ok); } }],
    [{ t: ['r = 3,2, x₀ = 0,05', 'nghĩ sẽ về 0'], draw: function (g, x, y, w, h) { mini(g, x, y, w, h, [0.05, 0.03, 0.02, 0.01, 0.0], 0, COL.bad); } },
     { t: ['f′(0) = r = 3,2 > 1:', '0 đẩy bi ra xa'], draw: function (g, x, y, w, h) { mini(g, x, y, w, h, iter(lg(3.2), 0.05, 6), 0, COL.ok); } }]];

  var S = null, OX = 45, OY = 320, SZ = 290;
  function X(v) { return OX + SZ * v; }
  function Y(v) { return OY - SZ * v; }
  var R = 3.2, F = lg(R), XS = 1 - 1 / R;
  var CA = (R + 1 - Math.sqrt((R + 1) * (R - 3))) / (2 * R), CB = (R + 1 + Math.sqrt((R + 1) * (R - 3))) / (2 * R);
  var SER = iter(F, 0.5, 14);
  function bx(n) { return OX + n * 20.7; }
  function by(v) { return 470 - v * 120; }

  window.FIG.t26 = {
    mount: function (el, opts) {
      S = { items: [], red: !!(opts && opts.reduced) };
      var svg = E('svg', { viewBox: '0 0 360 500', width: '100%', role: 'img', 'aria-label': 'Mạng nhện của logistic rời rạc với r = 3,2 và biểu đồ rẽ nhánh' }, el);
      S.svg = svg;
      function G(from, to, sym) { var g = E('g', sym ? { 'data-sym': sym } : {}, svg); S.items.push({ g: g, from: from, to: to }); return g; }
      var g0 = G(0, 99), i, pts = [];
      E('line', { x1: OX, y1: OY, x2: X(1), y2: OY, style: 'stroke:currentColor;opacity:.5' }, g0);
      E('line', { x1: OX, y1: OY, x2: OX, y2: Y(1), style: 'stroke:currentColor;opacity:.5' }, g0);
      E('line', { x1: OX, y1: OY, x2: X(1), y2: Y(1), style: 'stroke:currentColor;opacity:.45;stroke-dasharray:5 4' }, g0);
      for (i = 0; i <= 50; i++) pts.push(X(i / 50) + ',' + Y(F(i / 50)));
      E('polyline', { points: pts.join(' '), fill: 'none', style: 'stroke:currentColor;stroke-width:2.6' }, g0);
      T(g0, 190, 66, 'f(x) = 3,2·x(1 − x)', null, 'middle', 15);
      T(g0, 308, 88, 'y = x', null, 'start', 15);
      T(g0, OX, 340, '0', null, 'middle', 14); T(g0, X(1), 340, '1', null, 'middle', 14);
      // bước 1: điểm cân bằng
      var g1 = G(1, 99, 'xs');
      E('line', { x1: X(XS), y1: Y(XS), x2: X(XS), y2: OY, style: 'stroke:' + COL.xs + ';stroke-dasharray:3 3' }, g1);
      E('circle', { cx: X(XS), cy: Y(XS), r: 6, style: 'fill:' + COL.xs }, g1);
      T(g1, X(XS), 340, '0,6875', COL.xs, 'middle', 14);
      T(g1, 180, 22, 'x* = 1 − 1/r = 0,6875', COL.xs, 'middle', 16);
      // bước 2: tiếp tuyến dốc −1,2
      var g2 = G(2, 99, 'rej');
      E('line', { x1: X(0.45), y1: Y(XS - 1.2 * (0.45 - XS)), x2: X(0.93), y2: Y(XS - 1.2 * (0.93 - XS)), style: 'stroke:' + COL.bad + ';stroke-width:3' }, g2);
      T(g2, 52, 52, '|f′| = |2 − r| = 1,2 > 1', COL.bad, 'start', 15);
      // bước 3: mạng nhện
      var d = 'M' + X(0.5) + ' ' + Y(0), x = 0.5;
      for (i = 0; i < 40; i++) { var y = F(x); d += ' L' + X(x) + ' ' + Y(y) + ' L' + X(y) + ' ' + Y(y); x = y; }
      var web = E('path', { d: d, pathLength: 1, fill: 'none', 'data-sym': 'q', style: 'stroke:' + COL.q + ';stroke-width:1.6;stroke-dasharray:1;stroke-dashoffset:1;opacity:0' }, svg);
      S.items.push({ g: web, from: 3, to: 99, draw: true });
      var g3 = G(3, 99);
      E('circle', { cx: X(0.5), cy: OY, r: 5, style: 'fill:' + COL.q }, g3);
      T(g3, X(0.5) - 8, 312, 'x₀', COL.q, 'end', 15);
      // bước 4: chu kỳ 2 + dãy theo n
      var g4 = G(4, 99, 'acc');
      E('rect', { x: X(CA), y: Y(CB), width: X(CB) - X(CA), height: Y(CA) - Y(CB), fill: 'none', style: 'stroke:' + COL.ok + ';stroke-width:3' }, g4);
      T(g4, 2, Y(CA) + 5, '0,513', COL.ok, 'start', 14);
      T(g4, 2, Y(CB) + 5, '0,799', COL.ok, 'start', 14);
      var g4b = G(4, 5);
      E('line', { x1: OX, y1: by(0), x2: bx(14), y2: by(0), style: 'stroke:currentColor;opacity:.5' }, g4b);
      E('line', { x1: OX, y1: by(XS), x2: bx(14), y2: by(XS), style: 'stroke:' + COL.xs + ';stroke-dasharray:4 3' }, g4b);
      E('polyline', { points: SER.map(function (v, n) { return bx(n) + ',' + by(v); }).join(' '), fill: 'none', style: 'stroke:' + COL.q + ';stroke-width:2' }, g4b);
      SER.forEach(function (v, n) { E('circle', { cx: bx(n), cy: by(v), r: 3.5, style: 'fill:' + COL.q }, g4b); });
      T(g4b, 180, 496, 'xₙ theo n: nhảy qua lại, không dừng ở 0,6875', null, 'middle', 14);
      // bước 5: biểu đồ rẽ nhánh
      var g5 = G(5, 99), dd = '';
      var rr, k, xx;
      for (rr = 2.6; rr <= 3.6; rr += 0.01) {
        xx = 0.5; for (k = 0; k < 300; k++) xx = rr * xx * (1 - xx);
        for (k = 0; k < 30; k++) { xx = rr * xx * (1 - xx); dd += 'M' + (OX + (rr - 2.6) * 290).toFixed(1) + ' ' + by(xx).toFixed(1) + 'h0.1'; }
      }
      E('path', { d: dd, fill: 'none', style: 'stroke:' + COL.q + ';stroke-width:1.8;stroke-linecap:round' }, g5);
      [[3, 'r = 3', COL.bad], [3.2, 'r = 3,2', COL.ok]].forEach(function (a) {
        var xr = OX + (a[0] - 2.6) * 290;
        E('line', { x1: xr, x2: xr, y1: 352, y2: 470, style: 'stroke:' + a[2] + ';stroke-dasharray:4 3' }, g5);
        T(g5, xr + (a[0] === 3 ? -4 : 4), 362, a[1], a[2], a[0] === 3 ? 'end' : 'start', 14);
      });
      T(g5, OX, 490, '2,6', null, 'middle', 14); T(g5, 335, 490, '3,6', null, 'middle', 14);
      this.step(opts && opts.step != null ? opts.step : 0);
    },
    step: function (i) {
      if (!S) return;
      S.items.forEach(function (it) {
        var on = i >= it.from && i < it.to, s = it.g.style;
        if (it.draw) {
          s.transition = S.red ? 'none' : 'stroke-dashoffset .6s ease-out';
          s.strokeDashoffset = on ? 0 : 1; s.opacity = on ? 1 : 0;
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
      var svg = E('svg', { viewBox: '0 0 360 190', width: '100%', role: 'img', 'aria-label': 'Giá nông sản năm nay quyết định giá năm sau' }, el);
      [[8, 'giá xₙ'], [128, 'gieo theo f'], [248, 'giá xₙ₊₁']].forEach(function (b, i) {
        E('rect', { x: b[0], y: 30, width: 104, height: 44, rx: 8, fill: 'none', style: 'stroke:currentColor;stroke-width:2' }, svg);
        T(svg, b[0] + 52, 58, b[1], null, 'middle', 15);
        if (i < 2) { var a = E('g', {}, svg); E('line', { x1: b[0] + 106, y1: 52, x2: b[0] + 124, y2: 52, style: 'stroke:currentColor;stroke-width:2' }, a); E('polygon', { points: (b[0] + 126) + ',52 ' + (b[0] + 116) + ',47 ' + (b[0] + 116) + ',57', style: 'fill:currentColor' }, a); }
      });
      E('path', { d: 'M300 76 Q300 112 180 112 Q60 112 60 78', fill: 'none', style: 'stroke:' + COL.q + ';stroke-width:2;stroke-dasharray:5 4' }, svg);
      T(svg, 180, 134, 'năm sau lặp lại', COL.q, 'middle', 14);
      var sq = iter(F, 0.5, 5);
      sq.forEach(function (v, n) { E('circle', { cx: 60 + n * 48, cy: 176 - v * 30, r: 4.5, 'data-sym': 'acc', style: 'fill:' + COL.ok }, svg); });
      T(svg, 320, 172, 'cao, thấp, cao…', COL.ok, 'middle', 14);
    }
  };
})();
