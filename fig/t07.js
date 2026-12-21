(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function E(t, a, p, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; if (p) p.appendChild(e); return e; }
  function T(p, x, y, s, an, c, sym) { var e = E('text', { x: x, y: y, 'font-size': 15, 'text-anchor': an || 'start', fill: c || 'currentColor' }, p, s); if (sym) e.setAttribute('data-sym', sym); return e; }
  function path(f, a, b, n, X, Y) { var d = ''; for (var i = 0; i <= n; i++) { var x = a + (b - a) * i / n; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); } return d; }
  function G(svg, from, to) { var g = E('g', { 'data-from': from }, svg); if (to != null) g.setAttribute('data-to', to); return g; }
  function vis(g, i, red) { var f = +g.getAttribute('data-from'), t = g.getAttribute('data-to'); t = t === null ? 99 : +t; g.style.transition = red ? 'none' : 'opacity .35s ease-out'; g.style.opacity = (i >= f && i <= t) ? 1 : 0; }
  var CSS = '.is-hl{stroke-width:4.5 !important;font-weight:700}';
  function cmp(el, rows, mx, note) {
    var s = E('svg', { viewBox: '0 0 360 190', width: '100%', role: 'img' }); el.innerHTML = ''; el.appendChild(s);
    rows.forEach(function (r, i) {
      var y = 20 + i * 70, c = r[3] === 'rej' ? 'var(--c-bad)' : 'var(--c-ok)';
      T(s, 8, y, r[0], 'start', c);
      E('rect', { x: 8, y: y + 8, width: Math.max(4, 320 * r[1] / mx), height: 24, rx: 4, fill: c, 'data-sym': r[3] }, s);
      T(s, 12, y + 26, r[2], 'start', 'currentColor');
    });
    T(s, 8, 176, note, 'start', 'currentColor');
  }

  var K = 25000, P0 = 1500, A = (K - P0) / P0, R = Math.log(47 / 12) / 5, TT = Math.log(A / 0.25) / R;
  var P = function (t) { return K / (1 + A * Math.exp(-R * t)); };
  var L = function (p) { return Math.log(p / (K - p)); };
  var X = function (t) { return 44 + t * 11.8; };
  var YP = function (v) { return 190 - v * 0.0066; };
  var YL = function (v) { return 360 - v * 17; };
  var st = {};

  window.FIG = window.FIG || {};
  window.FIG.t07 = {
    mount: function (el, opts) {
      opts = opts || {}; st.red = !!opts.reduced; el.innerHTML = '';
      var svg = E('svg', { viewBox: '0 0 360 450', width: '100%', role: 'img', 'aria-label': 'Đường logistic và đường thẳng ln(P/(K−P))' }); el.appendChild(svg); st.svg = svg; st.g = [];
      E('style', {}, svg, CSS);
      var ax = 'currentColor', g0 = G(svg, 0); st.g.push(g0);
      E('path', { d: 'M44 190H350M44 190V14', stroke: ax, 'stroke-opacity': .5, fill: 'none' }, g0);
      T(g0, 350, 226, 't (năm)', 'end'); T(g0, 48, 14, 'P');
      for (var t = 0; t <= 25; t += 5) { E('path', { d: 'M' + X(t) + ' 190v4', stroke: ax, 'stroke-opacity': .5 }, g0); T(g0, X(t), 208, t, 'middle'); }
      E('path', { d: 'M44 ' + YP(K) + 'H350', stroke: 'var(--c-xs)', 'stroke-dasharray': '6 4', 'stroke-width': 2, 'data-sym': 'xs' }, g0);
      T(g0, 350, YP(K) - 5, 'K = 25000', 'end', 'var(--c-xs)', 'xs');
      E('circle', { cx: X(0), cy: YP(P0), r: 6, fill: 'var(--c-a0)', 'data-sym': 'a0' }, g0);
      E('circle', { cx: X(5), cy: YP(5000), r: 6, fill: 'var(--c-a0)', 'data-sym': 'a0' }, g0);
      T(g0, X(5) + 10, YP(5000) + 18, '5 năm: 5000', 'start', 'var(--c-a0)', 'a0');
      E('path', { d: 'M44 ' + YP(20000) + 'H350', stroke: 'currentColor', 'stroke-opacity': .5, 'stroke-dasharray': '3 4' }, g0);
      T(g0, 350, YP(20000) - 5, '20000: t = ?', 'end');
      // phan duoi
      E('path', { d: 'M44 250V424M44 ' + YL(0) + 'H350', stroke: ax, 'stroke-opacity': .5, fill: 'none' }, g0);
      T(g0, 48, 246, 'ln( P / (K − P) )');
      for (t = 0; t <= 25; t += 5) { E('path', { d: 'M' + X(t) + ' ' + YL(0) + 'v4', stroke: ax, 'stroke-opacity': .5 }, g0); T(g0, X(t), 442, t, 'middle'); }
      // buoc 1: thanh A
      var g1 = G(svg, 1); st.g.push(g1);
      E('rect', { x: 50, y: YP(P0), width: 14, height: 190 - YP(P0), fill: 'var(--c-a0)', 'data-sym': 'a0' }, g1);
      E('rect', { x: 50, y: YP(K), width: 14, height: YP(P0) - YP(K), fill: 'var(--c-xs)', 'fill-opacity': .55, 'data-sym': 'xs' }, g1);
      T(g1, 70, 78, 'K−P₀ = 23500', 'start', 'var(--c-xs)', 'xs');
      T(g1, 70, 96, 'P₀ = 1500', 'start', 'var(--c-a0)', 'a0');
      T(g1, 70, 114, 'A = 47/3', 'start', 'currentColor');
      // buoc 2: duong cong + r
      var g2 = G(svg, 2); st.g.push(g2);
      E('path', { d: path(P, 0, 25, 100, X, YP), fill: 'none', stroke: 'var(--c-r)', 'stroke-width': 3.5, 'data-sym': 'r' }, g2);
      T(g2, X(18), YP(K) + 55, 'r = 0,273', 'start', 'var(--c-r)', 'r');
      E('path', { d: 'M' + X(0) + ' ' + YL(L(P0)) + 'L' + X(25) + ' ' + YL(L(P(25))), stroke: 'var(--c-r)', 'stroke-width': 3, fill: 'none', 'data-sym': 'r' }, g2);
      E('circle', { cx: X(0), cy: YL(L(P0)), r: 5, fill: 'var(--c-a0)', 'data-sym': 'a0' }, g2);
      E('circle', { cx: X(5), cy: YL(L(5000)), r: 5, fill: 'var(--c-a0)', 'data-sym': 'a0' }, g2);
      T(g2, X(7), YL(L(5000)) + 22, 'đường thẳng, độ dốc r', 'start', 'var(--c-r)', 'r');
      // buoc 3: muc 20000
      var g3 = G(svg, 3); st.g.push(g3);
      E('path', { d: 'M44 ' + YP(20000) + 'H350', stroke: 'var(--c-ok)', 'stroke-width': 3, 'data-sym': 'acc' }, g3);
      T(g3, 48, YP(20000) - 6, '1 + A·e^(−rt) = 1,25', 'start', 'var(--c-ok)', 'acc');
      // buoc 4: t
      var g4 = G(svg, 4); st.g.push(g4);
      E('path', { d: 'M' + X(TT) + ' ' + YP(20000) + 'V190M' + X(TT) + ' ' + YL(L(20000)) + 'V' + YL(0), stroke: 'var(--c-ok)', 'stroke-dasharray': '4 3', fill: 'none', 'data-sym': 'acc' }, g4);
      E('circle', { cx: X(TT), cy: YP(20000), r: 6, fill: 'var(--c-ok)', 'data-sym': 'acc' }, g4);
      E('circle', { cx: X(TT), cy: YL(L(20000)), r: 6, fill: 'var(--c-ok)', 'data-sym': 'acc' }, g4);
      T(g4, X(TT) + 8, 172, 't ≈ 15,15', 'start', 'var(--c-ok)', 'acc');
      T(g4, X(TT) - 8, YL(L(20000)) - 10, '= ln 4', 'end', 'var(--c-ok)', 'acc');
      this.step(opts.step || 0);
    },
    step: function (i) { st.g.forEach(function (g) { vis(g, i, st.red); }); },
    hl: function (sym, on) { var n = st.svg.querySelectorAll('[data-sym="' + sym + '"]'); for (var k = 0; k < n.length; k++) n[k].classList.toggle('is-hl', !!on); },
    trap: function (el, k) {
      var d = [
        [['Sai: r bằng log10', 34.9, 't ≈ 34,9 năm', 'rej'], ['Đúng: ln cả hai bước', 15.15, 't ≈ 15,15 năm', 'acc'], 36, 'Máy tính: ln, không bấm log.'],
        [['Sai: K = 1000', 1000, 'giới hạn 1000', 'rej'], ['Đúng: K = 3000', 3000, 'P(3 − P/1000) = 3P(1 − P/3000)', 'acc'], 3000, 'Đưa về dạng rP(1 − P/K) trước.'],
        [['Sai: A = K/P₀ = 16,67', 14.7, 't ≈ 14,7 năm', 'rej'], ['Đúng: A = (K − P₀)/P₀', 15.15, 't ≈ 15,15 năm', 'acc'], 16, 'Gần đáp án nên khó tự bắt lỗi.'],
        [['Sai: quên số 1 ở mẫu', 9.25, 't ≈ 9,25 năm', 'rej'], ['Đúng: 1 + A·e^(−rt) = 1,25', 15.15, 't ≈ 15,15 năm', 'acc'], 16, 'Mẫu số luôn có số 1.']][k];
      cmp(el, [d[0], d[1]], d[2], d[3]);
    },
    vivon: function (el) {
      el.innerHTML = '';
      var s = E('svg', { viewBox: '0 0 360 250', width: '100%', role: 'img' }); el.appendChild(s);
      var n = 30, kn = 8;
      for (var i = 0; i < n; i++) {
        var cx = 30 + (i % 6) * 28, cy = 40 + Math.floor(i / 6) * 28, know = i < kn;
        E('circle', { cx: cx, cy: cy, r: 10, fill: know ? 'var(--c-a0)' : 'none', stroke: know ? 'var(--c-a0)' : 'currentColor', 'stroke-opacity': know ? 1 : .5, 'stroke-width': 2, 'data-sym': know ? 'a0' : 'xs' }, s);
      }
      T(s, 8, 20, 'cả lớp = K = 30 người', 'start', 'var(--c-xs)', 'xs');
      T(s, 200, 70, '● đã biết tin = P', 'start', 'var(--c-a0)', 'a0');
      T(s, 200, 96, '○ chưa biết = K − P', 'start', 'currentColor');
      T(s, 200, 130, 'tin lan nhanh nhất', 'start', 'var(--c-r)', 'r');
      T(s, 200, 150, 'khi biết ≈ chưa biết', 'start', 'var(--c-r)', 'r');
      T(s, 8, 214, 'tốc độ ∝ P · (K − P)', 'start', 'var(--c-r)', 'r');
      T(s, 8, 238, 'P ≈ 0 hoặc P ≈ K: ít cặp để lan', 'start');
    },
    dx: function (el, j) { // cac buoc dan xuat cong thuc dong, hinh theo K = 1
      el.innerHTML = '';
      var s = E('svg', { viewBox: '0 0 360 260', width: '100%', role: 'img' }); el.appendChild(s);
      var ax = 'currentColor', Xp = function (p) { return 40 + 300 * p; };
      var g = function (p) { return 1 / (p * (1 - p)); }, Yg = function (v) { return 200 - v * 12; };
      var p0 = 0.1, p1 = 0.65;
      E('path', { d: 'M40 200H345M40 200V14', stroke: ax, 'stroke-opacity': .5, fill: 'none' }, s);
      T(s, 345, 222, 'P / K', 'end');
      if (j <= 2) {
        E('path', { d: 'M' + Xp(p0) + ' 200V' + Yg(g(p0)) + 'M' + Xp(p1) + ' 200V' + Yg(g(p1)), stroke: ax, 'stroke-opacity': .4, 'stroke-dasharray': '3 3' }, s);
        T(s, Xp(p0), 222, 'P₀', 'middle'); T(s, Xp(p1), 222, 'P', 'middle');
      }
      if (j === 0) {
        E('path', { d: path(g, p0, p1, 40, Xp, Yg) + 'L' + Xp(p1) + ' 200L' + Xp(p0) + ' 200Z', fill: 'var(--c-r)', 'fill-opacity': .3, 'data-sym': 'r' }, s);
        E('path', { d: path(g, 0.09, 0.91, 80, Xp, Yg), fill: 'none', stroke: 'var(--c-r)', 'stroke-width': 3, 'data-sym': 'r' }, s);
        T(s, 160, 150, 'diện tích = r·t', 'start', 'var(--c-r)', 'r');
        T(s, 44, 30, '1 / (P(1 − P/K))', 'start');
      } else if (j === 1) {
        E('path', { d: path(function (p) { return 1 / p; }, 0.09, 0.91, 80, Xp, Yg), fill: 'none', stroke: 'var(--c-a0)', 'stroke-width': 3, 'data-sym': 'a0' }, s);
        E('path', { d: path(function (p) { return 1 / (1 - p); }, 0.09, 0.91, 80, Xp, Yg), fill: 'none', stroke: 'var(--c-b)', 'stroke-width': 3, 'data-sym': 'b' }, s);
        E('path', { d: path(g, 0.09, 0.91, 80, Xp, Yg), fill: 'none', stroke: ax, 'stroke-dasharray': '6 4', 'stroke-width': 2.5 }, s);
        E('rect', { x: Xp(0.5) - 7, y: Yg(2), width: 14, height: 2 * 12, fill: 'var(--c-a0)', 'fill-opacity': .8 }, s);
        E('rect', { x: Xp(0.5) - 7, y: Yg(4), width: 14, height: 2 * 12, fill: 'var(--c-b)', 'fill-opacity': .8 }, s);
        T(s, 60, 28, '1/P', 'start', 'var(--c-a0)', 'a0'); T(s, 270, 28, '1/(K−P)', 'start', 'var(--c-b)', 'b');
        T(s, Xp(0.5) + 12, Yg(4) + 4, '2 + 2 = 4', 'start'); T(s, 120, 60, 'đứt nét: tổng', 'start');
      } else if (j === 2) {
        var Lg = function (p) { return Math.log(p / (1 - p)); }, YL2 = function (v) { return 120 - v * 38; };
        E('path', { d: 'M40 120H345', stroke: ax, 'stroke-opacity': .4 }, s);
        E('path', { d: path(Lg, 0.09, 0.91, 80, Xp, YL2), fill: 'none', stroke: 'var(--c-xs)', 'stroke-width': 3, 'data-sym': 'xs' }, s);
        E('path', { d: 'M' + (Xp(p1) + 10) + ' ' + YL2(Lg(p0)) + 'V' + YL2(Lg(p1)), stroke: 'var(--c-r)', 'stroke-width': 4, 'data-sym': 'r' }, s);
        T(s, Xp(p1) + 16, (YL2(Lg(p0)) + YL2(Lg(p1))) / 2 + 5, 'chênh = r·t', 'start', 'var(--c-r)', 'r');
        T(s, 44, 30, 'ln P − ln(K−P) = ln(P/(K−P))', 'start', 'var(--c-xs)', 'xs');
      } else if (j === 3) {
        var T0 = Math.log(p0 / (1 - p0)), sl = 0.5, Xt = function (t) { return 40 + t * 18; }, Yl = function (v) { return 150 - v * 20; };
        E('path', { d: 'M40 ' + Yl(0) + 'H345', stroke: ax, 'stroke-opacity': .4 }, s);
        E('path', { d: 'M' + Xt(0) + ' ' + Yl(T0) + 'L' + Xt(16) + ' ' + Yl(T0 + sl * 16), stroke: 'var(--c-r)', 'stroke-width': 3.5, 'data-sym': 'r' }, s);
        E('circle', { cx: Xt(0), cy: Yl(T0), r: 6, fill: 'var(--c-a0)', 'data-sym': 'a0' }, s);
        T(s, Xt(0) + 10, Yl(T0) + 6, 'ln(P₀/(K−P₀))', 'start', 'var(--c-a0)', 'a0');
        T(s, 120, 60, 'đường thẳng, độ dốc r', 'start', 'var(--c-r)', 'r'); T(s, 345, 222, 't', 'end');
        T(s, 44, 28, 'ln(P/(K−P)) = ln(P₀/(K−P₀)) + r·t', 'start');
      } else {
        var Xs = function (t) { return 40 + t * 18; }, Ys = function (v) { return 200 - v * 170; }, Ps = function (t) { return 1 / (1 + 9 * Math.exp(-0.5 * t)); };
        E('path', { d: 'M40 ' + Ys(1) + 'H345', stroke: 'var(--c-xs)', 'stroke-dasharray': '6 4', 'stroke-width': 2, 'data-sym': 'xs' }, s);
        T(s, 345, Ys(1) - 5, 'K', 'end', 'var(--c-xs)', 'xs');
        E('path', { d: path(Ps, 0, 16, 80, Xs, Ys), fill: 'none', stroke: 'var(--c-r)', 'stroke-width': 3.5, 'data-sym': 'r' }, s);
        E('circle', { cx: Xs(0), cy: Ys(0.1), r: 6, fill: 'var(--c-a0)', 'data-sym': 'a0' }, s);
        T(s, 100, 150, 'P = K / (1 + A·e^(−rt))', 'start', 'currentColor');
        T(s, Xs(0) + 10, Ys(0.1) - 8, 'P₀', 'start', 'var(--c-a0)', 'a0'); T(s, 345, 222, 't', 'end');
      }
    }
  };
})();
