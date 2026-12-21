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

  var k = 0.5;
  var X = function (t) { return 44 + t * 50; };
  var Y = function (v) { return 190 - v * 14; };
  var yy = function (y0) { return function (t) { return y0 * Math.exp(-k * t); }; };
  var st = {};

  window.FIG = window.FIG || {};
  window.FIG.t16 = {
    mount: function (el, opts) {
      opts = opts || {}; st.red = !!opts.reduced; el.innerHTML = '';
      var svg = E('svg', { viewBox: '0 0 360 380', width: '100%', role: 'img', 'aria-label': 'Trường hướng của dy/dt = −ky, mọi nghiệm về 0' }); el.appendChild(svg); st.svg = svg; st.g = [];
      E('style', {}, svg, CSS);
      var ax = 'currentColor', g0 = G(svg, 0); st.g.push(g0);
      E('path', { d: 'M44 ' + Y(0) + 'H350M44 ' + Y(-7) + 'V' + Y(11), stroke: ax, 'stroke-opacity': .5, fill: 'none' }, g0);
      T(g0, 350, Y(0) - 8, 't', 'end'); T(g0, 50, 18, 'y');
      for (var t = 0; t <= 6; t++) T(g0, X(t), Y(0) + 18, t, 'middle');
      for (var i = 0; i <= 6; i++) for (var y = -6; y <= 10; y += 2) {
        var sl = -k * y * 14 / 50, n = Math.sqrt(1 + sl * sl), dx = 9 / n, dy = 9 * sl / n, cx = X(i + 0.5), cy = Y(y);
        if (i === 6) continue;
        E('path', { d: 'M' + (cx - dx) + ' ' + (cy - dy) + 'L' + (cx + dx) + ' ' + (cy + dy), stroke: ax, 'stroke-opacity': .4, 'stroke-width': 2, fill: 'none' }, g0);
      }
      var g1 = G(svg, 1); st.g.push(g1);
      E('path', { d: path(yy(8), 0, 6, 60, X, Y), fill: 'none', stroke: 'var(--c-a0)', 'stroke-width': 3.5, 'data-sym': 'a0' }, g1);
      E('circle', { cx: X(0), cy: Y(8), r: 6, fill: 'var(--c-a0)', 'data-sym': 'a0' }, g1);
      T(g1, X(0) + 10, Y(8) - 6, 'y₀ = 8', 'start', 'var(--c-a0)', 'a0');
      var g2 = G(svg, 2); st.g.push(g2);
      [2, 4, 6].forEach(function (t) {
        E('circle', { cx: X(t), cy: Y(yy(8)(t)), r: 5, fill: 'var(--c-r)', 'data-sym': 'r' }, g2);
        T(g2, X(t), Y(yy(8)(t)) - 10, (8 * Math.exp(-k * t)).toFixed(1).replace('.', ','), 'middle', 'var(--c-r)', 'r');
      });
      T(g2, 190, Y(6), 'e^(−kt) co dần', 'start', 'var(--c-r)', 'r');
      var g3 = G(svg, 3); st.g.push(g3);
      [3, -4].forEach(function (y0) {
        E('path', { d: path(yy(y0), 0, 6, 60, X, Y), fill: 'none', stroke: 'var(--c-a0)', 'stroke-width': 3, 'data-sym': 'a0' }, g3);
        E('circle', { cx: X(0), cy: Y(y0), r: 5, fill: 'var(--c-a0)', 'data-sym': 'a0' }, g3);
      });
      T(g3, X(0) + 10, Y(-4) + 20, 'y₀ = −4', 'start', 'var(--c-a0)', 'a0');
      T(g3, X(0) + 10, Y(3) - 8, 'y₀ = 3', 'start', 'var(--c-a0)', 'a0');
      var g4 = G(svg, 4); st.g.push(g4);
      E('path', { d: 'M44 ' + Y(0) + 'H350', stroke: 'var(--c-xs)', 'stroke-width': 4, 'data-sym': 'xs' }, g4);
      T(g4, 346, Y(0) + 40, 'mọi y₀ → 0', 'end', 'var(--c-xs)', 'xs');
      T(g4, 346, Y(0) + 62, 'k chỉ quyết định nhanh hay chậm', 'end', 'var(--c-r)', 'r');
      this.step(opts.step || 0);
    },
    step: function (i) { st.g.forEach(function (g) { vis(g, i, st.red); }); },
    hl: function (sym, on) { var n = st.svg.querySelectorAll('[data-sym="' + sym + '"]'); for (var j = 0; j < n.length; j++) n[j].classList.toggle('is-hl', !!on); },
    trap: function (el, k) {
      var d = [
        [['Sai: về y0', 8, 'giữ nguyên 8', 'rej'], ['Đúng: y(10) khi k = 0,5', 0.05, 'y(10) = 0,05', 'acc'], 9, 'y0 chỉ là giá trị lúc t = 0.'],
        [['Sai: về k', 0.5, 'giới hạn = k = 0,5', 'rej'], ['Đúng: về 0', 0, 'giới hạn = 0', 'acc'], 1, 'k là tốc độ, không phải điểm cân bằng.'],
        [['Sai: y0 âm thì → −∞', 4, 'độ lớn 4 (âm)', 'rej'], ['Đúng: y(10) = −0,027', 0.027, 'về 0 từ dưới', 'acc'], 4.5, 'Dấu của y0 không đổi giới hạn.'],
        [['Sai: dao động', 8, 'lên xuống quanh 0', 'rej'], ['Đúng: giảm đơn điệu', 0.05, 'không đổi chiều', 'acc'], 9, 'Dao động cần số phức, ở đây thì không.']][k];
      cmp(el, [d[0], d[1]], d[2], d[3]);
    },
    vivon: function (el) {
      el.innerHTML = '';
      var s = E('svg', { viewBox: '0 0 360 220', width: '100%', role: 'img' }); el.appendChild(s);
      [10, 7, 4.9, 3.4, 2.4].forEach(function (v, i) {
        var x = 20 + i * 66;
        E('rect', { x: x, y: 150 - v * 10, width: 40, height: v * 10, fill: 'var(--c-a0)', 'fill-opacity': .4 + .12 * (4 - i) / 4, 'data-sym': i ? 'r' : 'a0' }, s);
        T(s, x + 20, 170, i + ' giờ', 'middle');
      });
      T(s, 8, 20, 'lượng cồn trong máu: mỗi giờ còn 70%', 'start', 'var(--c-r)', 'r');
      T(s, 8, 200, 'ban đầu y₀, thải tỉ lệ lượng còn lại, về 0', 'start');
    }
  };
})();
