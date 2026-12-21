window.FIG = window.FIG || {};
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function E(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function C(k) { return k ? 'var(--c-' + ({ acc: 'ok', rej: 'bad' }[k] || k) + ')' : 'currentColor'; }
  function n(v) { return Math.round(v * 10) / 10; }
  function D(pts) { return pts.map(function (q, i) { return (i ? 'L' : 'M') + n(q[0]) + ' ' + n(q[1]); }).join(''); }
  var HALO = ';paint-order:stroke;stroke:Canvas;stroke-width:4;stroke-linejoin:round';
  function T(p, x, y, s, k, anc) { var e = E('text', { x: n(x), y: n(y), 'font-size': 15, 'text-anchor': anc || 'start', style: 'fill:' + C(k) + HALO }, p); e.textContent = s; return e; }
  function L(p, x1, y1, x2, y2, k, w, dash) { return E('line', { x1: n(x1), y1: n(y1), x2: n(x2), y2: n(y2), style: 'stroke:' + C(k) + ';stroke-width:' + (w || 1.5) + (dash ? ';stroke-dasharray:' + dash : '') }, p); }

  var R = 0.6, B = 100, TH = 6, XM = 36, YM = 300, P = { x: 48, y: 32, w: 296, h: 220 };
  function X(v) { return P.x + v / XM * P.w; }
  function Y(v) { return P.y + P.h - v / YM * P.h; }
  // đường mức thuốc: sau liều a_k, giảm mũ theo hệ số R mỗi TH giờ, rồi cộng B
  function curve(a1, doses) {
    var pts = [], a = a1, k, j;
    for (k = 0; k < doses; k++) {
      var t0 = k * TH;
      pts.push([X(t0), Y(a)]);
      for (j = 1; j <= 12; j++) pts.push([X(t0 + TH * j / 12), Y(a * Math.pow(R, j / 12))]);
      a = R * a + B;
    }
    return pts;
  }
  function peaks(a1, doses) { var o = [], a = a1; for (var k = 0; k < doses; k++) { o.push([k * TH, a]); a = R * a + B; } return o; }

  window.FIG.t29 = {
    mount: function (el, o) {
      o = o || {};
      var svg = E('svg', { viewBox: '0 0 360 300', width: '100%', role: 'img', 'aria-label': 'Mức thuốc trong máu khi uống lặp lại', style: 'display:block;max-width:100%;height:auto' });
      el.innerHTML = ''; el.appendChild(svg);
      this.el = svg; this.items = []; var items = this.items;
      function G(from, to) { var g = E('g', {}, svg); g.style.transition = o.reduced ? 'none' : 'opacity .4s ease-out'; items.push([g, from, to == null ? 99 : to]); return g; }
      function sym(nd, s) { nd.setAttribute('data-sym', s); return nd; }
      function path(g, pts, k, w) { return E('path', { d: D(pts), style: 'fill:none;stroke:' + C(k) + ';stroke-width:' + (w || 2.6) + ';stroke-linejoin:round' }, g); }

      var g0 = G(0), i;
      L(g0, P.x, P.y + P.h, P.x + P.w, P.y + P.h, null, 1.6); L(g0, P.x, P.y, P.x, P.y + P.h, null, 1.6);
      for (i = 0; i <= 6; i++) { L(g0, X(i * 6), Y(0), X(i * 6), Y(0) + 4, null, 1.2); T(g0, X(i * 6), Y(0) + 19, String(i * 6), 'n', 'middle'); }
      for (i = 1; i <= 3; i++) { L(g0, P.x - 4, Y(i * 100), P.x, Y(i * 100), null, 1.2); T(g0, P.x - 7, Y(i * 100) + 5, String(i * 100), null, 'end'); }
      T(g0, P.x + P.w, 288, 't (giờ), mỗi 6 giờ một liều', 'n', 'end'); T(g0, 4, 14, 'mg thuốc trong máu', null);

      // bước 1: liều đầu, rồi giảm còn 60
      var g1 = G(1, 2);
      sym(path(g1, curve(100, 1).concat([[X(6), Y(60)]]), 'q'), 'q');
      sym(L(g1, X(0), Y(0), X(0), Y(100), 'b', 3.2), 'b');
      T(g1, X(0) + 8, Y(50) + 5, '+100', 'b');
      sym(E('circle', { cx: n(X(0)), cy: n(Y(100)), r: 6, style: 'fill:' + C('a0') }, g1), 'a0');
      T(g1, X(3), Y(100 * Math.pow(R, 0.5)) - 12, '×0,6 sau 6 giờ', 'r', 'middle');
      sym(E('circle', { cx: n(X(6)), cy: n(Y(60)), r: 5, style: 'fill:' + C('r') }, g1), 'r');
      T(g1, X(6) + 8, Y(60) + 20, '60', 'r');

      // bước 2: nhiều liều
      var g2 = G(2), g2l = G(2, 5), pk = peaks(100, 6), c = curve(100, 6);
      sym(path(g2, c.concat([[X(36), Y(Math.pow(R, 1) * pk[5][1])]]), 'q'), 'q');
      pk.forEach(function (q, k) {
        sym(E('circle', { cx: n(X(q[0])), cy: n(Y(q[1])), r: 5, style: 'fill:' + C(k ? 'q' : 'a0') }, g2), k ? 'q' : 'a0');
        if (k < 4) T(g2l, X(q[0]) + (k ? 0 : 8), Y(q[1]) - 11, String(Math.round(q[1])), k ? 'q' : 'a0', k ? 'middle' : 'start');
      });

      var g3 = G(3);
      sym(L(g3, P.x, Y(250), P.x + P.w, Y(250), 'xs', 2.2, '7 4'), 'xs');
      T(g3, P.x + P.w - 2, Y(250) - 8, 'a* = 250', 'xs', 'end');

      var g4 = G(4);
      sym(L(g4, P.x, Y(150), P.x + P.w, Y(150), 'r', 2, '3 4'), 'r');
      T(g4, P.x + P.w - 2, Y(150) + 20, 'đáy = 0,6 × 250 = 150', 'r', 'end');

      var g5 = G(5), ld = [], k;
      for (k = 0; k < 6; k++) { var t0 = k * TH; ld.push([X(t0), Y(250)]); for (i = 1; i <= 12; i++) ld.push([X(t0 + TH * i / 12), Y(250 * Math.pow(R, i / 12))]); }
      sym(path(g5, ld, 'acc', 3), 'acc');
      sym(E('circle', { cx: n(X(0)), cy: n(Y(250)), r: 6.5, style: 'fill:' + C('acc') }, g5), 'acc');
      T(g5, X(0) + 12, Y(250) - 9, 'liều nạp 250', 'acc');
      this.step(0);
    },
    step: function (i) { this.items.forEach(function (it) { it[0].style.opacity = (i >= it[1] && i < it[2]) ? 1 : 0; }); },
    hl: function (sym, on) {
      var q = this.el.querySelectorAll('[data-sym="' + sym + '"]');
      for (var k = 0; k < q.length; k++) q[k].classList.toggle('is-hl', !!on);
    }
  };
})();
