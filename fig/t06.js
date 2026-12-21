(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function E(t, a, p, txt) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; if (p) p.appendChild(e); return e; }
  function T(p, x, y, s, an, c, sym) { var e = E('text', { x: x, y: y, 'font-size': 15, 'text-anchor': an || 'start', fill: c || 'currentColor' }, p, s); if (sym) e.setAttribute('data-sym', sym); return e; }
  function path(f, a, b, n, X, Y) { var d = ''; for (var i = 0; i <= n; i++) { var x = a + (b - a) * i / n; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); } return d; }
  function G(svg, from, to) { var g = E('g', { 'data-from': from }, svg); if (to != null) g.setAttribute('data-to', to); return g; }
  function vis(g, i, red) { var f = +g.getAttribute('data-from'), t = g.getAttribute('data-to'); t = t === null ? 99 : +t; g.style.transition = red ? 'none' : 'opacity .35s ease-out'; g.style.opacity = (i >= f && i <= t) ? 1 : 0; }
  var CSS = '.is-hl{stroke-width:4.5 !important;font-weight:700}';
  function cmp(el, rows, mx, note) { // hai cot: sai | dung, thanh ngang
    var s = E('svg', { viewBox: '0 0 360 190', width: '100%', role: 'img' }); el.innerHTML = ''; el.appendChild(s);
    rows.forEach(function (r, i) {
      var y = 20 + i * 70;
      T(s, 8, y, r[0], 'start', r[3] === 'rej' ? 'var(--c-bad)' : 'var(--c-ok)');
      E('rect', { x: 8, y: y + 8, width: Math.max(4, 320 * r[1] / mx), height: 24, rx: 4, fill: r[3] === 'rej' ? 'var(--c-bad)' : 'var(--c-ok)', 'data-sym': r[3] }, s);
      T(s, 12, y + 26, r[2], 'start', 'currentColor');
    });
    T(s, 8, 176, note, 'start', 'currentColor');
  }

  // cac duong cong
  var f = function (t) { return 3 * Math.sqrt(t) + 2; };
  var K = function (t, C) { return 2 * Math.pow(t, 1.5) + 2 * t + C; };
  var X = function (t) { return 40 + 60 * t; };
  var YF = function (v) { return 170 - v * 150 / 9; };
  var YK = function (v) { return 410 - v * 190 / 75; };
  var st = {};

  window.FIG = window.FIG || {};
  window.FIG.t06 = {
    mount: function (el, opts) {
      opts = opts || {}; st.red = !!opts.reduced; el.innerHTML = '';
      var svg = E('svg', { viewBox: '0 0 360 440', width: '100%', role: 'img', 'aria-label': 'Đồ thị dK/dt và K(t)' }); el.appendChild(svg); st.svg = svg; st.g = [];
      E('style', {}, svg, CSS);
      var g0 = G(svg, 0); st.g.push(g0);
      // truc tren
      E('path', { d: 'M40 170H345M40 170V14', stroke: 'currentColor', 'stroke-opacity': .5, fill: 'none' }, g0);
      T(g0, 345, 188, 't', 'end'); T(g0, 44, 20, 'dK/dt = f(t)');
      for (var t = 1; t <= 5; t++) { E('path', { d: 'M' + X(t) + ' 170v4', stroke: 'currentColor', 'stroke-opacity': .5 }, g0); T(g0, X(t), 188, t, 'middle'); }
      E('path', { d: path(f, 0, 5, 60, X, YF), fill: 'none', stroke: 'var(--c-r)', 'stroke-width': 3, 'data-sym': 'r' }, g0);
      // truc duoi
      E('path', { d: 'M40 410H345M40 410V214', stroke: 'currentColor', 'stroke-opacity': .5, fill: 'none' }, g0);
      T(g0, 345, 430, 't', 'end'); T(g0, 44, 226, 'K(t)');
      for (t = 1; t <= 5; t++) { E('path', { d: 'M' + X(t) + ' 410v4', stroke: 'currentColor', 'stroke-opacity': .5 }, g0); T(g0, X(t), 430, t, 'middle'); }
      // buoc 1: ho nghiem
      var g1 = G(svg, 1, 1); st.g.push(g1);
      [0, 21, 40].forEach(function (C) { E('path', { d: path(function (t) { return K(t, C); }, 0, 5, 50, X, YK), fill: 'none', stroke: 'currentColor', 'stroke-opacity': .45, 'stroke-dasharray': '5 4', 'stroke-width': 2 }, g1); });
      T(g1, 346, YK(K(5, 40)) + 4, 'C = 40', 'end'); T(g1, 346, YK(K(5, 21)) + 22, 'C = 21', 'end'); T(g1, 346, YK(K(5, 0)) + 4, 'C = 0', 'end');
      T(g1, 50, 250, 'K = F(t) + C', 'start', 'var(--c-b)', 'b');
      // buoc >=2: duong da chon + diem K(1)
      var g2 = G(svg, 2); st.g.push(g2);
      E('path', { d: path(function (t) { return K(t, 21); }, 0, 5, 50, X, YK), fill: 'none', stroke: 'var(--c-b)', 'stroke-width': 3.5, 'data-sym': 'b' }, g2);
      E('circle', { cx: X(1), cy: YK(25), r: 6, fill: 'var(--c-a0)', 'data-sym': 'a0' }, g2);
      T(g2, 46, 318, 'K(1) = 25', 'start', 'var(--c-a0)', 'a0'); T(g2, 46, 334, 'C = 21', 'start', 'var(--c-b)', 'b');
      // buoc >=3: K(4)
      var g3 = G(svg, 3); st.g.push(g3);
      E('path', { d: 'M' + X(4) + ' 410V' + YK(45) + 'H40', stroke: 'var(--c-ok)', 'stroke-dasharray': '4 3', fill: 'none', 'data-sym': 'acc' }, g3);
      E('circle', { cx: X(4), cy: YK(45), r: 6, fill: 'var(--c-ok)', 'data-sym': 'acc' }, g3);
      T(g3, 46, YK(45) - 8, 'K(4) = 45', 'start', 'var(--c-ok)', 'acc');
      // buoc >=4: dien tich = do tang
      var g4 = G(svg, 4); st.g.push(g4);
      E('path', { d: path(f, 1, 4, 40, X, YF) + 'L' + X(4) + ' 170L' + X(1) + ' 170Z', fill: 'var(--c-r)', 'fill-opacity': .28, stroke: 'none', 'data-sym': 'r' }, g4);
      T(g4, (X(1) + X(4)) / 2, 150, 'diện tích = 20', 'middle', 'currentColor');
      E('path', { d: 'M' + (X(4) + 12) + ' ' + YK(25) + 'V' + YK(45) + 'M' + (X(4) + 6) + ' ' + YK(25) + 'h12M' + (X(4) + 6) + ' ' + YK(45) + 'h12', stroke: 'var(--c-r)', 'stroke-width': 2.5, fill: 'none', 'data-sym': 'r' }, g4);
      T(g4, X(4) + 20, (YK(25) + YK(45)) / 2 + 5, '+20', 'start', 'var(--c-r)', 'r');
      this.step(opts.step || 0);
    },
    step: function (i) { st.cur = i; st.g.forEach(function (g) { vis(g, i, st.red); }); },
    hl: function (sym, on) { var n = st.svg.querySelectorAll('[data-sym="' + sym + '"]'); for (var k = 0; k < n.length; k++) n[k].classList.toggle('is-hl', !!on); },
    trap: function (el, k) {
      var data = [
        [['Sai: quên C', 24, 'K(4) = 24', 'rej'], ['Đúng: có C = 21', 45, 'K(4) = 45', 'acc'], 50, 'Thiếu 21 vì bỏ điều kiện K(1) = 25.'],
        [['Sai: ∫3√t = 3t^1,5', 52, 'K(4) = 52', 'rej'], ['Đúng: ∫3√t = 2t^1,5', 45, 'K(4) = 45', 'acc'], 55, 'Nhớ chia cho số mũ mới 3/2.'],
        [['Sai: thế vào đề', 8, 'f(4) = 8', 'rej'], ['Đúng: tích phân rồi thế', 45, 'K(4) = 45', 'acc'], 50, 'Vế phải là tốc độ, không phải lượng.'],
        [['Sai: C = 25', 49, 'K(4) = 49', 'rej'], ['Đúng: C = 21', 45, 'K(4) = 45', 'acc'], 55, '25 là vốn lúc t = 1, không phải lúc t = 0.']][k];
      cmp(el, [data[0], data[1]], data[2], data[3]);
    },
    vivon: function (el) {
      el.innerHTML = '';
      var s = E('svg', { viewBox: '0 0 360 240', width: '100%', role: 'img' }); el.appendChild(s);
      E('rect', { x: 130, y: 90, width: 110, height: 130, rx: 6, fill: 'none', stroke: 'currentColor', 'stroke-width': 3 }, s);
      E('rect', { x: 133, y: 150, width: 104, height: 67, fill: 'var(--c-xs)', 'fill-opacity': .35, 'data-sym': 'xs' }, s);
      E('path', { d: 'M133 150h104', stroke: 'var(--c-b)', 'stroke-width': 2, 'stroke-dasharray': '5 3', 'data-sym': 'b' }, s);
      E('path', { d: 'M50 40h110v30', stroke: 'currentColor', 'stroke-width': 8, fill: 'none', 'stroke-linejoin': 'round' }, s);
      E('path', { d: 'M160 76v38', stroke: 'var(--c-r)', 'stroke-width': 4, 'stroke-dasharray': '6 6', 'data-sym': 'r' }, s);
      T(s, 8, 26, 'vòi: lưu lượng f(t)', 'start', 'var(--c-r)', 'r');
      T(s, 246, 190, 'nước = K(t)', 'start', 'var(--c-xs)', 'xs');
      T(s, 246, 146, 'sẵn có = C', 'start', 'var(--c-b)', 'b');
      T(s, 8, 236, 'nước vào từ giờ 1 đến 4 = diện tích dưới f', 'start');
    }
  };
})();
