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
  // mũi tên nghiệm: vals = các nghiệm, hi = chỉ số nghiệm được tô, claim = số bị chọn nhầm (nét đứt)
  function roots(vals, hi, col, claim) {
    return function (g, x, y, w, h) {
      var cx = x + w / 2, sc = w / 2 / 9, rows = vals.length + (claim != null ? 1 : 0), dy = h / rows;
      E('line', { x1: cx, x2: cx, y1: y, y2: y + h, style: 'stroke:currentColor;opacity:.3' }, g);
      vals.forEach(function (v, i) {
        var yy = y + dy * (i + 0.5), on = i === hi;
        arrow(g, cx, yy, cx + v * sc, yy, on ? col : 'currentColor', on ? 4 : 2, null, false).style.opacity = on ? 1 : 0.4;
        T(g, cx + v * sc + (v >= 0 ? 6 : -6), yy + 5, String(v).replace('-', '−'), on ? col : null, v >= 0 ? 'start' : 'end', 14);
      });
      if (claim != null) {
        var yc = y + dy * (vals.length + 0.5);
        arrow(g, cx, yc, cx + claim * sc, yc, COL.bad, 3, null, true);
        T(g, cx + claim * sc - 6, yc + 5, 'hệ số ' + claim, COL.bad, 'end', 14);
      }
    };
  }
  var TRAPS = [
    [{ t: ['trội = hệ số lớn nhất', 'của đề: 7'], draw: roots([1, 2, -3], null, COL.bad, 7) },
     { t: ['P = λ³ − 7λ + 6', 'trội = −3'], draw: roots([1, 2, -3], 2, COL.ok) }],
    [{ t: ['P = λ² + λ − 2', '(quên đổi dấu): trội −2'], draw: roots([1, -2], 1, COL.bad) },
     { t: ['P = λ² − λ − 2', 'nghiệm 2, −1: trội 2'], draw: roots([2, -1], 0, COL.ok) }],
    [{ t: ['nghiệm 3 và −5:', 'lấy 3 vì 3 > −5'], draw: roots([3, -5], 0, COL.bad) },
     { t: ['so |3| với |−5|:', 'trội là −5'], draw: roots([3, -5], 1, COL.ok) }]];

  var X = [1, 0, 4, 6, 16, 30, 64, 126], BASE = 340, SC = 140 / 126, S = null;
  function CX(n) { return 28 + n * 44; }

  window.FIG.t14 = {
    mount: function (el, opts) {
      S = { items: [], red: !!(opts && opts.reduced) };
      var svg = E('svg', { viewBox: '0 0 360 400', width: '100%', role: 'img', 'aria-label': 'Dãy xₙ, ba nghiệm đặc trưng và phần 2ⁿ áp đảo' }, el);
      S.svg = svg;
      function G(from, to, sym) { var g = E('g', sym ? { 'data-sym': sym } : {}, svg); S.items.push({ g: g, from: from, to: to }); return g; }
      var g0 = G(0, 99);
      T(g0, 6, 188, 'xₙ theo n', null, 'start', 15);
      X.forEach(function (v, n) {
        E('rect', { x: CX(n) - 14, y: BASE - v * SC, width: 28, height: Math.max(v * SC, 0.6), style: 'fill:currentColor;opacity:.3' }, g0);
        T(g0, CX(n), BASE - v * SC - 5, String(v), null, 'middle', 14);
        T(g0, CX(n), 358, String(n), null, 'middle', 14);
      });
      E('line', { x1: 8, x2: 352, y1: BASE, y2: BASE, style: 'stroke:currentColor;opacity:.5' }, g0);
      // bước 1: đa thức đặc trưng
      T(G(1, 99), 180, 22, 'P(λ) = λ³ − 2λ² − λ + 2 = 0', null, 'middle', 16);
      // bước 2: ba nghiệm là ba mũi tên kéo giãn
      var g2 = G(2, 99);
      E('line', { x1: 180, x2: 180, y1: 36, y2: 148, style: 'stroke:currentColor;opacity:.3' }, g2);
      [[2, 'r', 62, COL.r, 4.5], [1, 'q', 95, COL.q, 3], [-1, 'q', 128, COL.q, 3]].forEach(function (a) {
        var x2 = 180 + a[0] * 40, g = arrow(g2, 180, a[2], x2, a[2], a[3], a[4], a[1]);
        T(g, x2 + (a[0] > 0 ? 8 : -8), a[2] + 5, 'λ = ' + String(a[0]).replace('-', '−'), a[3], a[0] > 0 ? 'start' : 'end', 15);
      });
      // bước 3: ba phần của xₙ, chỉ 2ⁿ nhìn thấy
      var g3 = G(3, 99), p2 = X.map(function (v, n) { return CX(n) + ',' + (BASE - SC * Math.pow(2, n)); }).join(' ');
      E('polyline', { points: p2, fill: 'none', 'data-sym': 'r', style: 'stroke:' + COL.r + ';stroke-width:3' }, g3);
      var pq = X.map(function (v, n) { return CX(n) + ',' + (BASE + SC * (n % 2 ? 2 : 0)); }).join(' ');
      E('polyline', { points: pq, fill: 'none', 'data-sym': 'q', style: 'stroke:' + COL.q + ';stroke-width:3' }, g3);
      T(g3, 6, 212, '2ⁿ áp đảo, hai phần kia ≈ 0', COL.r, 'start', 14);
      // bước 4: so độ lớn
      T(G(4, 99), 180, 154, '|2| > |1| = |−1|', COL.r, 'middle', 16);
      // bước 5: tỉ số tiến về 2
      var g5 = G(5, 99, 'r');
      T(g5, 6, 382, 'tỉ số', null, 'start', 14);
      for (var n = 2; n < 7; n++) T(g5, CX(n + 1), 382, (X[n + 1] / X[n]).toFixed(1).replace('.', ','), COL.r, 'middle', 14);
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
      var svg = E('svg', { viewBox: '0 0 360 190', width: '100%', role: 'img', 'aria-label': 'Ba tài khoản cộng lại' }, el);
      [['TK1 nhân 2', [1, 2, 4, 8], COL.r, 'r'], ['TK2 nhân 1', [1, 1, 1, 1], COL.q, 'q'], ['TK3 nhân −1', [1, -1, 1, -1], COL.q, 'q']].forEach(function (a, i) {
        var y0 = 45 + i * 50, g = E('g', { 'data-sym': a[3] }, svg);
        T(g, 4, y0 + 5, a[0], a[2], 'start', 14);
        a[1].forEach(function (v, n) {
          var h = v * 4.5;
          E('rect', { x: 130 + n * 52, y: h > 0 ? y0 - h : y0, width: 30, height: Math.abs(h), style: 'fill:' + a[2] + ';opacity:.8' }, g);
        });
        E('line', { x1: 125, x2: 345, y1: y0, y2: y0, style: 'stroke:currentColor;opacity:.4' }, g);
      });
      T(svg, 130, 182, 'n = 0, 1, 2, 3. Tổng xₙ ≈ TK1.', null, 'start', 14);
    }
  };
})();
