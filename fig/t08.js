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

  var k = Math.log(2.5), TY = Math.log(10) / k;
  var P = function (t) { return 1000 * Math.exp(k * t); };
  var X = function (t) { return 44 + t * 100; };
  var YP = function (v) { return 190 - v * 0.0138; };
  var PM = function (m) { return 1000 * Math.pow(2.5, m / 12); };
  var YB = function (v) { return 430 - (v - 9000) * 0.06; };
  var st = {};

  window.FIG = window.FIG || {};
  window.FIG.t08 = {
    mount: function (el, opts) {
      opts = opts || {}; st.red = !!opts.reduced; el.innerHTML = '';
      var svg = E('svg', { viewBox: '0 0 360 456', width: '100%', role: 'img', 'aria-label': 'Đường mũ P(t) và kiểm mốc tháng 30, 31' }); el.appendChild(svg); st.svg = svg; st.g = [];
      E('style', {}, svg, CSS);
      var ax = 'currentColor', g0 = G(svg, 0); st.g.push(g0);
      E('path', { d: 'M44 190H350M44 190V14', stroke: ax, 'stroke-opacity': .5, fill: 'none' }, g0);
      T(g0, 350, 226, 't (năm)', 'end'); T(g0, 48, 14, 'số cá');
      for (var t = 0; t <= 3; t++) { E('path', { d: 'M' + X(t) + ' 190v4', stroke: ax, 'stroke-opacity': .5 }, g0); T(g0, X(t), 208, t, 'middle'); }
      E('circle', { cx: X(0), cy: YP(1000), r: 6, fill: 'var(--c-a0)', 'data-sym': 'a0' }, g0);
      E('circle', { cx: X(1), cy: YP(2500), r: 6, fill: 'var(--c-a0)', 'data-sym': 'a0' }, g0);
      T(g0, X(0) + 10, YP(1000) - 8, '1000', 'start', 'var(--c-a0)', 'a0');
      T(g0, X(1) + 10, YP(2500) + 20, '1 năm: 2500', 'start', 'var(--c-a0)', 'a0');
      E('path', { d: 'M44 ' + YP(10000) + 'H350', stroke: ax, 'stroke-opacity': .5, 'stroke-dasharray': '3 4' }, g0);
      T(g0, 350, YP(10000) - 5, '10000: t = ?', 'end');
      var g1 = G(svg, 1); st.g.push(g1);
      E('path', { d: path(P, 0, 2.7, 80, X, YP), fill: 'none', stroke: 'var(--c-r)', 'stroke-width': 3.5, 'data-sym': 'r' }, g1);
      T(g1, 52, 80, 'k = ln 2,5 ≈ 0,916', 'start', 'var(--c-r)', 'r');
      var g2 = G(svg, 2); st.g.push(g2);
      E('path', { d: 'M44 ' + YP(10000) + 'H350', stroke: 'var(--c-ok)', 'stroke-width': 3, 'data-sym': 'acc' }, g2);
      T(g2, 52, YP(10000) - 6 + 36, 'e^(kt) = 10', 'start', 'var(--c-ok)', 'acc');
      var g3 = G(svg, 3); st.g.push(g3);
      E('path', { d: 'M' + X(TY) + ' ' + YP(10000) + 'V190', stroke: 'var(--c-n)', 'stroke-dasharray': '4 3', 'stroke-width': 2.5, fill: 'none', 'data-sym': 'n' }, g3);
      E('circle', { cx: X(TY), cy: YP(10000), r: 6, fill: 'var(--c-n)', 'data-sym': 'n' }, g3);
      T(g3, X(TY) - 8, 168, 't = 2,513 năm', 'end', 'var(--c-n)', 'n');
      T(g3, X(TY) - 8, 186, '= 30,16 tháng', 'end', 'var(--c-n)', 'n');
      var g4 = G(svg, 4); st.g.push(g4);
      E('path', { d: 'M44 430H350M44 430V254', stroke: ax, 'stroke-opacity': .5, fill: 'none' }, g4);
      T(g4, 48, 256, 'số cá theo tháng (trục cắt từ 9000)', 'start');
      for (var i = 0; i < 5; i++) {
        var m = 28 + i, v = PM(m), ok = v >= 10000, cx = 80 + i * 56, c = ok ? 'var(--c-ok)' : 'var(--c-bad)';
        E('rect', { x: cx - 18, y: YB(v), width: 36, height: 430 - YB(v), fill: c, 'fill-opacity': .75, 'data-sym': ok ? 'acc' : 'rej' }, g4);
        T(g4, cx, YB(v) - 6, Math.round(v), 'middle', c, ok ? 'acc' : 'rej'); T(g4, cx, 448, 'tháng ' + m, 'middle');
      }
      E('path', { d: 'M44 ' + YB(10000) + 'H350', stroke: ax, 'stroke-dasharray': '5 4', 'stroke-width': 2 }, g4);
      T(g4, 350, YB(10000) + 18, '10000', 'end');
      this.step(opts.step || 0);
    },
    step: function (i) { st.g.forEach(function (g) { vis(g, i, st.red); }); },
    hl: function (sym, on) { var n = st.svg.querySelectorAll('[data-sym="' + sym + '"]'); for (var j = 0; j < n.length; j++) n[j].classList.toggle('is-hl', !!on); },
    trap: function (el, k) {
      var d = [
        [['Sai: làm tròn xuống', 30, '30 tháng: chỉ 9882 con', 'rej'], ['Đúng: làm tròn lên', 31, '31 tháng: 10666 con', 'acc'], 32, 'Hỏi lúc "đạt": mốc phải đủ ngưỡng.'],
        [['Sai: k = 1,5 (150%)', 18.4, 't ≈ 18,4 tháng', 'rej'], ['Đúng: k = ln 2,5', 30.2, 't ≈ 30,2 tháng', 'acc'], 32, 'Nhân 2,5 lần mỗi năm nghĩa là e^k = 2,5.'],
        [['Sai: đọc gấp ba thành gấp đôi', 20, 'gấp đôi sau 20 năm', 'rej'], ['Đúng: k = ln3/20', 12.6, 'gấp đôi sau 12,6 năm', 'acc'], 22, 'Gấp ba thì ln 3, không phải ln 2.'],
        [['Sai: bỏ ln', 13.3, '0,4/0,03 = 13,3 ngày', 'rej'], ['Đúng: có ln', 30.5, 'ln(0,4)/(−0,03) = 30,5 ngày', 'acc'], 32, '13,3 là đáp án nhiễu trong đề.']][k];
      cmp(el, [d[0], d[1]], d[2], d[3]);
    },
    vivon: function (el) {
      el.innerHTML = '';
      var s = E('svg', { viewBox: '0 0 360 270', width: '100%', role: 'img' }); el.appendChild(s);
      for (var row = 0; row < 5; row++) {
        var n = Math.pow(2, row), gap = 300 / n, y = 28 + row * 34;
        for (var i = 0; i < n; i++) E('circle', { cx: 30 + gap * (i + .5), cy: y, r: 8, fill: row === 0 ? 'var(--c-a0)' : 'var(--c-r)', 'fill-opacity': row === 0 ? 1 : .75, 'data-sym': row === 0 ? 'a0' : 'r' }, s);
        if (row) E('path', { d: 'M336 ' + (y - 34) + 'v26', stroke: 'currentColor', 'stroke-opacity': .5, fill: 'none' }, s);
      }
      T(s, 346, 100, '×2', 'middle', 'var(--c-r)', 'r');
      T(s, 8, 214, 'hàng đầu = P₀', 'start', 'var(--c-a0)', 'a0');
      T(s, 8, 234, 'mỗi hàng cách nhau ln2/k, số tế bào ×2', 'start', 'var(--c-r)', 'r');
      T(s, 8, 254, 'cần P: đếm số hàng = ln(P/P₀)/ln 2', 'start');
    }
  };
})();
