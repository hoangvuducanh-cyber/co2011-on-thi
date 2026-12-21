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
  function arrow(p, x1, y1, x2, y2, col, w, sym, dash) {
    var g = E('g', sym ? { 'data-sym': sym } : {}, p), a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), s = Math.sin(a);
    E('line', { x1: x1, y1: y1, x2: x2 - c * 8, y2: y2 - s * 8, style: 'stroke:' + col + ';stroke-width:' + w + (dash ? ';stroke-dasharray:5 4' : '') }, g);
    E('polygon', { points: x2 + ',' + y2 + ' ' + (x2 - c * 11 + s * 5) + ',' + (y2 - s * 11 - c * 5) + ' ' + (x2 - c * 11 - s * 5) + ',' + (y2 - s * 11 + c * 5), style: 'fill:' + col }, g);
    return g;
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
  // mô phỏng thật: L = [[1,4],[0.5,0]], x0 = (2,2)
  var P = [[2, 2]];
  for (var i = 0; i < 12; i++) { var p = P[i]; P.push([p[0] + 4 * p[1], 0.5 * p[0]]); }
  var TOT = P.map(function (p) { return p[0] + p[1]; });
  var RATIO = TOT.slice(1).map(function (v, i) { return v / TOT[i]; });
  function fn(v) { return v.toFixed(1).replace('.', ','); }
  var TRAPS = [
    [{ t: ['cộng cột 1: 1,5', 'tăng 50% mỗi kỳ'], draw: function (g, x, y, w, h) { mini(g, x, y, w, h, RATIO.map(function () { return 1.5; }).slice(0, 8), null, COL.bad); } },
     { t: ['tỉ số tổng thật', 'tiến về trị riêng 2'], draw: function (g, x, y, w, h) { mini(g, x, y, w, h, RATIO.slice(0, 8), 2, COL.ok); } }],
    [{ t: ['trung bình 2 và −1', '= 0,5: tuyệt chủng'], draw: function (g, x, y, w, h) { mini(g, x, y, w, h, TOT.slice(0, 5).map(function (v, i) { return 4 * Math.pow(0.5, i); }), null, COL.bad); } },
     { t: ['tổng thật:', '4, 11, 19, 41, 79'], draw: function (g, x, y, w, h) { mini(g, x, y, w, h, TOT.slice(0, 5), null, COL.ok); } }],
    [{ t: ['det = 1·0 + 4·0,5 = 2', 'λ² − λ + 2: vô nghiệm'], draw: function (g, x, y, w, h) { T(g, x + w / 2, y + h / 2, '?', COL.bad, 'middle', 40); } },
     { t: ['det = ad − bc = −2', 'λ² − λ − 2: 2 và −1'], draw: function (g, x, y, w, h) {
       T(g, x + 8, y + 40, 'λ = 2', COL.r, 'start', 20); T(g, x + 8, y + 80, 'λ = −1', COL.q, 'start', 20); } }]];

  var S = null, OX = 30, OY = 330, SX = 4.3, SY = 13;
  function X(v) { return OX + SX * v; }
  function Y(v) { return OY - SY * v; }

  window.FIG.t15 = {
    mount: function (el, opts) {
      S = { items: [], red: !!(opts && opts.reduced) };
      var svg = E('svg', { viewBox: '0 0 360 380', width: '100%', role: 'img', 'aria-label': 'Mặt phẳng trẻ và trưởng thành, quỹ đạo dồn về hướng vector riêng' }, el);
      S.svg = svg;
      function G(from, to, sym) { var g = E('g', sym ? { 'data-sym': sym } : {}, svg); S.items.push({ g: g, from: from, to: to }); return g; }
      var g0 = G(0, 99);
      E('line', { x1: OX, y1: OY, x2: 348, y2: OY, style: 'stroke:currentColor;opacity:.5' }, g0);
      E('line', { x1: OX, y1: OY, x2: OX, y2: 96, style: 'stroke:currentColor;opacity:.5' }, g0);
      T(g0, 190, 356, 'số cá thể trẻ', null, 'middle', 14);
      T(g0, OX + 6, 112, 'trưởng thành', null, 'start', 14);
      arrow(g0, OX, OY, X(2), Y(2), COL.q, 2.5);
      E('circle', { cx: X(2), cy: Y(2), r: 4.5, style: 'fill:' + COL.q }, g0);
      T(g0, X(2) - 6, Y(2) - 8, 'x₀', COL.q, 'end', 15);
      // bước 1: một bước nhân L, đa thức đặc trưng
      var g1 = G(1, 99);
      arrow(g1, X(2), Y(2), X(10), Y(1), COL.q, 2, null, true);
      E('circle', { cx: X(10), cy: Y(1), r: 4.5, style: 'fill:' + COL.q }, g1);
      T(g1, X(10) + 2, Y(1) + 22, 'x₁', COL.q, 'start', 15);
      T(G(1, 4), 180, 24, 'det(L − λI) = λ² − λ − 2', null, 'middle', 16);
      // bước 2: hai trị riêng
      var g2 = G(2, 4);
      T(g2, 20, 50, 'λ = 2: kéo dài ×2', COL.r, 'start', 15);
      T(g2, 20, 72, 'λ = −1: lật chiều, giữ độ dài', COL.q, 'start', 15);
      // bước 3: vector riêng
      var g3 = G(3, 99);
      E('line', { x1: OX, y1: OY, x2: X(70), y2: Y(17.5), 'data-sym': 'r', style: 'stroke:' + COL.r + ';stroke-width:1.5;stroke-dasharray:6 5;opacity:.8' }, g3);
      arrow(g3, OX, OY, X(24), Y(6), COL.r, 3, 'r');
      arrow(g3, OX, OY, X(12), Y(3), COL.q, 3, 'q');
      T(g3, X(24) + 6, Y(6) - 6, 'Lv = 2v', COL.r, 'start', 15);
      T(g3, X(12) + 4, Y(3) + 18, 'v', COL.q, 'start', 15);
      // bước 4: quỹ đạo dồn về hướng v, tổng nhân dần ×2
      var g4 = G(4, 99);
      for (var n = 1; n <= 4; n++) {
        if (n >= 2) { arrow(g4, X(P[n - 1][0]), Y(P[n - 1][1]), X(P[n][0]), Y(P[n][1]), COL.q, 2, null, true); E('circle', { cx: X(P[n][0]), cy: Y(P[n][1]), r: 4.5, style: 'fill:' + COL.q }, g4); T(g4, X(P[n][0]) - 4, Y(P[n][1]) - 10, 'x' + '₀₁₂₃₄'[n], COL.q, 'end', 15); }
      }
      T(g4, 180, 24, 'tổng: 4 → 11 → 19 → 41 → 79', null, 'middle', 16);
      T(g4, 180, 46, 'tỉ số: ×2,75 ×1,73 ×2,16 ×1,93 → 2', COL.r, 'middle', 15);
      // bước 5
      var g5 = G(5, 99, 'r');
      T(g5, 180, 70, 'mỗi chu kỳ tăng 100%', COL.r, 'middle', 16).setAttribute('font-weight', '700');
      this.step(opts && opts.step != null ? opts.step : 0);
    },
    step: function (i) {
      if (!S) return;
      S.items.forEach(function (it) {
        var on = i >= it.from && i < it.to;
        it.g.style.transition = S.red ? 'none' : 'opacity .4s ease-out';
        it.g.style.opacity = on ? 1 : 0;
      });
    },
    hl: function (sym, on) {
      if (!S) return;
      Array.prototype.forEach.call(S.svg.querySelectorAll('[data-sym="' + sym + '"]'), function (e) { e.classList.toggle('is-hl', !!on); });
    },
    trap: function (el, k) { var t = TRAPS[k % TRAPS.length]; pair(el, t[0], t[1]); },
    vivon: function (el) {
      var svg = E('svg', { viewBox: '0 0 360 200', width: '100%', role: 'img', 'aria-label': 'Tỉ lệ trẻ và trưởng thành giữ nguyên, cả đàn nhân đôi' }, el);
      function stack(x, k, lab) {
        var g = E('g', { 'data-sym': 'q' }, svg);
        E('rect', { x: x, y: 150 - 60 * k, width: 60, height: 48 * k, style: 'fill:' + COL.q + ';opacity:.85' }, g);
        E('rect', { x: x, y: 150 - 12 * k, width: 60, height: 12 * k, style: 'fill:' + COL.b + ';opacity:.85' }, g);
        T(g, x + 30, 172, lab, null, 'middle', 14);
        T(g, x + 64, 150 - 30 * k, 'trẻ ' + 4 * k, COL.q, 'start', 14);
        T(g, x + 64, 148 - 5 * k, 'lớn ' + k, COL.b, 'start', 14);
      }
      stack(8, 1, 'chu kỳ n'); stack(190, 2, 'chu kỳ n + 1');
      var a = arrow(svg, 150, 90, 184, 90, COL.r, 3, 'r'); T(a, 167, 78, '×2', COL.r, 'middle', 15);
      T(svg, 180, 194, 'tỉ lệ 4 : 1 giữ nguyên, cả đàn nhân đôi', null, 'middle', 14);
    }
  };
})();
