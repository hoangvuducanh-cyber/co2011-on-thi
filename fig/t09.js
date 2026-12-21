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

  var r = 0.5, K = 100, m = 0.1, PS = K * (1 - m / r);
  var f1 = function (P) { return r * P * (1 - P / K); };
  var fm = function (P) { return m * P; };
  var fn = function (P) { return f1(P) - fm(P); };
  var X = function (P) { return 44 + P * 1.9; };
  var Y = function (v) { return 150 - v * 6; };
  var OPT = [['A', 75], ['B', 50], ['D', 100], ['C', 150]];
  var st = {};

  window.FIG = window.FIG || {};
  window.FIG.t09 = {
    mount: function (el, opts) {
      opts = opts || {}; st.red = !!opts.reduced; el.innerHTML = '';
      var svg = E('svg', { viewBox: '0 0 360 372', width: '100%', role: 'img', 'aria-label': 'Tốc độ đẻ, tốc độ vớt và điểm cân bằng' }); el.appendChild(svg); st.svg = svg; st.g = [];
      E('style', {}, svg, CSS);
      var cp = E('clipPath', { id: 't09clip' }, svg); E('rect', { x: 44, y: 20, width: 306, height: 250 }, cp);
      var ax = 'currentColor', g0 = G(svg, 0); st.g.push(g0);
      E('path', { d: 'M44 ' + Y(0) + 'H350M44 270V14', stroke: ax, 'stroke-opacity': .5, fill: 'none' }, g0);
      T(g0, 350, Y(0) - 8, 'P', 'end'); T(g0, 50, 18, 'dP/dt');
      for (var p = 0; p <= 150; p += 50) { E('path', { d: 'M' + X(p) + ' ' + Y(0) + 'v4', stroke: ax, 'stroke-opacity': .5 }, g0); T(g0, X(p), Y(0) + 20, p, 'middle'); }
      // dai dap an
      E('path', { d: 'M44 330H350', stroke: ax, 'stroke-opacity': .5 }, g0);
      T(g0, 44, 316, 'đáp án', 'start');
      OPT.forEach(function (o) {
        E('path', { d: 'M' + X(o[1]) + ' 324v12', stroke: ax }, g0);
        T(g0, X(o[1]), 356, o[0] + ' ' + o[1], 'middle');
      });
      var g1 = G(svg, 1); st.g.push(g1);
      var c1 = E('g', { 'clip-path': 'url(#t09clip)' }, g1);
      E('path', { d: path(f1, 0, 150, 100, X, Y), fill: 'none', stroke: 'var(--c-r)', 'stroke-width': 3, 'data-sym': 'r' }, c1);
      E('path', { d: path(fm, 0, 150, 2, X, Y), fill: 'none', stroke: 'var(--c-b)', 'stroke-width': 3, 'data-sym': 'b' }, c1);
      T(g1, X(8), Y(f1(8)) - 70, 'đẻ: rP(1 − P/K)', 'start', 'var(--c-r)', 'r');
      T(g1, X(95), Y(fm(95)) - 40, 'vớt: mP', 'start', 'var(--c-b)', 'b');
      var g2 = G(svg, 2); st.g.push(g2);
      var c2 = E('g', { 'clip-path': 'url(#t09clip)' }, g2);
      E('path', { d: path(fn, 0, 150, 100, X, Y), fill: 'none', stroke: 'var(--c-ok)', 'stroke-width': 4, 'data-sym': 'acc' }, c2);
      T(g2, X(104), Y(0) + 62, 'đẻ − vớt', 'start', 'var(--c-ok)', 'acc');
      E('circle', { cx: X(0), cy: Y(0), r: 6, fill: 'var(--c-xs)', 'data-sym': 'xs' }, g2);
      E('circle', { cx: X(PS), cy: Y(0), r: 7, fill: 'var(--c-xs)', 'data-sym': 'xs' }, g2);
      T(g2, X(0) + 8, Y(0) + 34, 'P = 0', 'start', 'var(--c-xs)', 'xs');
      var g3 = G(svg, 3); st.g.push(g3);
      E('path', { d: 'M' + X(PS) + ' ' + Y(0) + 'V324', stroke: 'var(--c-xs)', 'stroke-dasharray': '4 3', fill: 'none', 'data-sym': 'xs' }, g3);
      T(g3, X(PS) - 4, Y(0) - 14, 'P* = K(1 − m/r) = 80', 'end', 'var(--c-xs)', 'xs');
      E('path', { d: 'M' + X(8) + ' ' + (Y(0) - 22) + 'H' + X(PS - 12) + 'm-8 -6l8 6l-8 6', stroke: 'var(--c-ok)', 'stroke-width': 3, fill: 'none' }, g3);
      var g4 = G(svg, 4); st.g.push(g4);
      OPT.forEach(function (o, i) {
        var best = o[0] === 'A', c = best ? 'var(--c-ok)' : 'var(--c-bad)', a = X(PS), b = X(o[1]), y = 284 + i * 7;
        E('path', { d: 'M' + a + ' ' + y + 'H' + b, stroke: c, 'stroke-width': best ? 4 : 2.5, 'data-sym': best ? 'acc' : 'rej' }, g4);
      });
      T(g4, X(PS) - 8, 276, 'A: lệch 5, nhỏ nhất', 'end', 'var(--c-ok)', 'acc');
      this.step(opts.step || 0);
    },
    step: function (i) { st.g.forEach(function (g) { vis(g, i, st.red); }); },
    hl: function (sym, on) { var n = st.svg.querySelectorAll('[data-sym="' + sym + '"]'); for (var j = 0; j < n.length; j++) n[j].classList.toggle('is-hl', !!on); },
    trap: function (el, k) {
      var d = [
        [['Sai: quên di cư, K = 100', 100, 'chọn D = 100', 'rej'], ['Đúng: K(1 − m/r)', 80, 'P* = 80', 'acc'], 110, 'Có −mP thì sức chứa hiệu dụng nhỏ đi.'],
        [['Sai: chọn 50 (đang có)', 50, 'chọn B = 50', 'rej'], ['Đúng: tính P*', 80, 'dP/dt(50) = 7,5 > 0', 'acc'], 90, '50 là điểm xuất phát, không đứng yên.'],
        [['Sai: 1 − P/K = m', 90, 'P = 100(1 − 0,1) = 90', 'rej'], ['Đúng: 1 − P/K = m/r', 80, 'P = 100(1 − 0,2) = 80', 'acc'], 100, 'Chia cho r trước khi giải P.'],
        [['Sai: m = 0,6 > r, P* = −20', 20, 'số âm vô nghĩa', 'rej'], ['Đúng: chỉ còn P = 0', 0, 'quần thể sập về 0', 'acc'], 25, 'Nghiệm 0 luôn có, đừng bỏ.']][k];
      cmp(el, [d[0], d[1]], d[2], d[3]);
    },
    vivon: function (el) {
      el.innerHTML = '';
      var s = E('svg', { viewBox: '0 0 360 250', width: '100%', role: 'img' }); el.appendChild(s);
      E('path', { d: 'M110 70v130h140V70', stroke: 'currentColor', 'stroke-width': 3, fill: 'none' }, s);
      E('rect', { x: 113, y: 120, width: 134, height: 78, fill: 'var(--c-xs)', 'fill-opacity': .35, 'data-sym': 'xs' }, s);
      E('path', { d: 'M110 84h140', stroke: 'var(--c-xs)', 'stroke-dasharray': '5 4', 'data-sym': 'xs' }, s);
      for (var i = 0; i < 4; i++) E('ellipse', { cx: 140 + i * 28, cy: 160 + (i % 2) * 14, rx: 10, ry: 5, fill: 'var(--c-a0)', 'data-sym': 'a0' }, s);
      E('path', { d: 'M180 30v38', stroke: 'var(--c-r)', 'stroke-width': 4, 'stroke-dasharray': '6 5', 'data-sym': 'r' }, s);
      E('path', { d: 'M250 160h60', stroke: 'var(--c-b)', 'stroke-width': 4, 'stroke-dasharray': '6 5', 'data-sym': 'b' }, s);
      T(s, 190, 40, 'cá đẻ thêm', 'start', 'var(--c-r)', 'r');
      T(s, 254, 148, 'vớt mP', 'start', 'var(--c-b)', 'b');
      T(s, 8, 82, 'K = 100', 'start', 'var(--c-xs)', 'xs');
      T(s, 8, 120, 'cá hiện có P', 'start', 'var(--c-a0)', 'a0');
      T(s, 8, 232, 'đẻ = vớt: số cá đứng yên ở 80', 'start');
    }
  };
})();
