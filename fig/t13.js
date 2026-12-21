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

  var K = 5000, q = 7 / 27;
  var xt = function (t) { return K / (1 + 9 * Math.pow(q, t)); };
  var X = function (t) { return 60 + t * 50; };
  var Yx = function (v) { return 190 - v * 0.032; };
  var Yo = function (v) { return 425 - v * 16; };
  var st = {};

  window.FIG = window.FIG || {};
  window.FIG.t13 = {
    mount: function (el, opts) {
      opts = opts || {}; st.red = !!opts.reduced; el.innerHTML = '';
      var svg = E('svg', { viewBox: '0 0 360 456', width: '100%', role: 'img', 'aria-label': 'Số cá theo năm và odds co lại' }); el.appendChild(svg); st.svg = svg; st.g = [];
      E('style', {}, svg, CSS);
      var ax = 'currentColor', g0 = G(svg, 0); st.g.push(g0);
      E('path', { d: 'M44 190H350M44 190V14', stroke: ax, 'stroke-opacity': .5, fill: 'none' }, g0);
      T(g0, 48, 14, 'số cá x'); T(g0, 350, 226, 'năm t', 'end');
      for (var t = 0; t <= 5; t++) { T(g0, X(t), 208, t, 'middle'); }
      E('path', { d: 'M44 ' + Yx(K) + 'H350', stroke: 'var(--c-xs)', 'stroke-dasharray': '6 4', 'stroke-width': 2, 'data-sym': 'xs' }, g0);
      T(g0, 350, Yx(K) - 5, 'K = 5000', 'end', 'var(--c-xs)', 'xs');
      [0, 1].forEach(function (i) {
        E('circle', { cx: X(i), cy: Yx(xt(i)), r: 6, fill: 'var(--c-a0)', 'data-sym': 'a0' }, g0);
        T(g0, X(i) + 8, Yx(xt(i)) + 22, Math.round(xt(i)), 'start', 'var(--c-a0)', 'a0');
      });
      E('path', { d: 'M44 425H350M44 425V250', stroke: ax, 'stroke-opacity': .5, fill: 'none' }, g0);
      T(g0, 48, 250, 'odds = (K − x)/x', 'start');
      for (t = 0; t <= 5; t++) T(g0, X(t), 445, t, 'middle');
      var g1 = G(svg, 1); st.g.push(g1);
      E('rect', { x: X(0) - 14, y: Yo(9), width: 28, height: 9 * 16, fill: 'var(--c-a0)', 'fill-opacity': .7, 'data-sym': 'a0' }, g1);
      T(g1, X(0) + 20, Yo(9) + 16, '9', 'start', 'var(--c-a0)', 'a0');
      var g2 = G(svg, 2); st.g.push(g2);
      E('rect', { x: X(1) - 14, y: Yo(7 / 3), width: 28, height: 7 / 3 * 16, fill: 'var(--c-a0)', 'fill-opacity': .7, 'data-sym': 'a0' }, g2);
      T(g2, X(1) + 18, Yo(7 / 3) + 6, '7/3', 'start', 'var(--c-a0)', 'a0');
      T(g2, X(1) + 18, 300, '× q = 7/27', 'start', 'var(--c-r)', 'r');
      E('path', { d: 'M' + (X(0) + 18) + ' 310H' + (X(1) + 14) + 'm-8 -6l8 6l-8 6', stroke: 'var(--c-r)', 'stroke-width': 3, fill: 'none', 'data-sym': 'r' }, g2);
      var g3 = G(svg, 3); st.g.push(g3);
      for (t = 2; t <= 5; t++) E('rect', { x: X(t) - 14, y: Yo(9 * Math.pow(q, t)), width: 28, height: 9 * Math.pow(q, t) * 16, fill: 'var(--c-r)', 'fill-opacity': .8, 'data-sym': 'r' }, g3);
      T(g3, X(2) + 6, 395, 'mỗi năm × q', 'start', 'var(--c-r)', 'r');
      var g4 = G(svg, 4); st.g.push(g4);
      E('path', { d: path(xt, 0, 5.4, 60, X, Yx), fill: 'none', stroke: 'var(--c-ok)', 'stroke-width': 3, 'data-sym': 'acc' }, g4);
      for (t = 2; t <= 5; t++) {
        E('circle', { cx: X(t), cy: Yx(xt(t)), r: 6, fill: 'var(--c-ok)', 'data-sym': 'acc' }, g4);
        T(g4, X(t), Yx(xt(t)) + 24, Math.round(xt(t)), 'middle', 'var(--c-ok)', 'acc');
      }
      this.step(opts.step || 0);
    },
    step: function (i) { st.g.forEach(function (g) { vis(g, i, st.red); }); },
    hl: function (sym, on) { var n = st.svg.querySelectorAll('[data-sym="' + sym + '"]'); for (var j = 0; j < n.length; j++) n[j].classList.toggle('is-hl', !!on); },
    trap: function (el, k) {
      var d = [
        [['Sai: nhân 3 mỗi năm', 4500, 'x(2) = 4500', 'rej'], ['Đúng: odds co 7/27', 3115, 'x(2) = 3115', 'acc'], 4600, 'Cá không vượt được K = 5000.'],
        [['Sai: q = 7/9', 625, 'x(1) = 625, lệch đề', 'rej'], ['Đúng: q = 7/27', 1500, 'x(1) = 1500', 'acc'], 1600, 'Luôn kiểm x(1) = 1500.'],
        [['Sai: r·x(1 − x/K)', 3500, 'x(2) = 3500', 'rej'], ['Đúng: nghiệm đóng', 3115, 'x(2) = 3115', 'acc'], 3600, 'Hai mô hình khác nhau.']][k];
      cmp(el, [d[0], d[1]], d[2], d[3]);
    },
    vivon: function (el) {
      el.innerHTML = '';
      var s = E('svg', { viewBox: '0 0 360 230', width: '100%', role: 'img' }); el.appendChild(s);
      [[0, 9, '9'], [1, 7 / 3, '7/3'], [2, 0.65, '0,65']].forEach(function (r, i) {
        var y = 20 + i * 62;
        E('rect', { x: 10, y: y, width: 30, height: 30, fill: 'var(--c-a0)', 'data-sym': 'a0' }, s);
        E('rect', { x: 40, y: y, width: 30 * r[1], height: 30, fill: 'var(--c-xs)', 'fill-opacity': .5, 'data-sym': 'xs' }, s);
        T(s, 10, y + 50, 'năm ' + r[0] + ': trống / cá = ' + r[2], 'start');
      });
      T(s, 345, 40, 'cá', 'end', 'var(--c-a0)', 'a0');
      T(s, 345, 62, 'chỗ trống', 'end', 'var(--c-xs)', 'xs');
    }
  };
})();
