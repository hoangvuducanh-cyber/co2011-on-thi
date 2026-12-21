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
  function arr(p, px, py, dx, dy, len, k, op) {
    var m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
    var x1 = px - dx * len / 2, y1 = py - dy * len / 2, x2 = px + dx * len / 2, y2 = py + dy * len / 2, h = 5;
    var d = D([[x1, y1], [x2, y2]]) + D([[x2 - dx * h - dy * h * 0.6, y2 - dy * h + dx * h * 0.6], [x2, y2], [x2 - dx * h + dy * h * 0.6, y2 - dy * h - dx * h * 0.6]]);
    return E('path', { d: d, 'stroke-opacity': op || 0.6, style: 'fill:none;stroke:' + C(k) + ';stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round' }, p);
  }
  function rk(f, s, h) {
    var k1 = f(s), k2 = f([s[0] + h / 2 * k1[0], s[1] + h / 2 * k1[1]]), k3 = f([s[0] + h / 2 * k2[0], s[1] + h / 2 * k2[1]]), k4 = f([s[0] + h * k3[0], s[1] + h * k3[1]]);
    return [s[0] + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), s[1] + h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
  }

  // dx/dt = x(10 - 2x - y), dy/dt = y(8 - x - y)
  var XM = 8, YM = 10, P = { x: 46, y: 22, w: 300, h: 250 };
  function X(v) { return P.x + v / XM * P.w; }
  function Y(v) { return P.y + P.h - v / YM * P.h; }
  function f(s) { return [s[0] * (10 - 2 * s[0] - s[1]), s[1] * (8 - s[0] - s[1])]; }

  window.FIG.t34 = {
    mount: function (el, o) {
      o = o || {};
      var svg = E('svg', { viewBox: '0 0 360 320', width: '100%', role: 'img', 'aria-label': 'Mặt phẳng pha hai loài cạnh tranh', style: 'display:block;max-width:100%;height:auto' });
      el.innerHTML = ''; el.appendChild(svg);
      this.el = svg; this.items = []; var items = this.items;
      function G(from, to) { var g = E('g', {}, svg); g.style.transition = o.reduced ? 'none' : 'opacity .4s ease-out'; items.push([g, from, to == null ? 99 : to]); return g; }
      function sym(nd, s) { nd.setAttribute('data-sym', s); return nd; }
      function dot(g, x, y, k, r) { return sym(E('circle', { cx: n(X(x)), cy: n(Y(y)), r: r || 6, style: 'fill:' + C(k) }, g), k); }

      var g0 = G(0), i;
      L(g0, P.x, P.y + P.h, P.x + P.w, P.y + P.h, null, 1.6); L(g0, P.x, P.y, P.x, P.y + P.h, null, 1.6);
      for (i = 0; i <= 8; i += 2) { L(g0, X(i), Y(0), X(i), Y(0) + 4, null, 1.2); T(g0, X(i), Y(0) + 19, String(i), null, 'middle'); }
      for (i = 2; i <= 10; i += 2) { L(g0, P.x - 4, Y(i), P.x, Y(i), null, 1.2); T(g0, P.x - 7, Y(i) + 5, String(i), null, 'end'); }
      T(g0, P.x + P.w, 314, 'x: loài X', 'q', 'end'); T(g0, 4, 14, 'y: loài Y', 'b');

      var g1 = G(1);
      sym(L(g1, X(0), Y(10), X(5), Y(0), 'q', 2.4, '7 4'), 'q');
      T(g1, X(0.55), Y(9.75), "x' = 0: 2x + y = 10", 'q');

      var g2 = G(2);
      sym(L(g2, X(0), Y(8), X(8), Y(0), 'b', 2.4, '2 4'), 'b');
      T(g2, X(8), Y(3.0), "y' = 0: x + y = 8", 'b', 'end');

      var g3 = G(3, 4);
      [[0, 0, '(0; 0)', 8, -8], [5, 0, '(5; 0)', 0, -12], [0, 8, '(0; 8)', 10, 5], [2, 6, '(2; 6)', 10, 22]].forEach(function (q) {
        dot(g3, q[0], q[1], 'xs', q[0] === 2 ? 7 : 5.5); T(g3, X(q[0]) + q[3], Y(q[1]) + q[4], q[2], 'xs', q[2] === '(5; 0)' ? 'middle' : 'start');
      });

      var g4 = G(4);
      [0.8, 2.4, 4.0, 5.6, 7.2].forEach(function (x) {
        [1, 3, 5, 7, 9].forEach(function (y) { var v = f([x, y]); arr(g4, X(x), Y(y), v[0] / XM * P.w, -v[1] / YM * P.h, 17, null); });
      });
      dot(g4, 2, 6, 'acc', 7.5); T(g4, X(2) + 10, Y(6) + 22, 'bền', 'acc');
      dot(g4, 0, 0, 'rej', 6); dot(g4, 5, 0, 'rej', 6); dot(g4, 0, 8, 'rej', 6);
      T(g4, X(5), Y(0) - 12, 'yên ngựa', 'rej', 'middle'); T(g4, X(0) + 10, Y(8) - 8, 'yên ngựa', 'rej');

      var g5 = G(5);
      [[0.5, 1], [6.5, 1.2], [3.5, 9], [0.5, 5], [7.2, 0.4]].forEach(function (s0) {
        var s = s0, pts = [[X(s[0]), Y(s[1])]];
        for (var c = 0; c < 700; c++) { s = rk(f, s, 0.015); if (c % 3 === 0) pts.push([X(s[0]), Y(s[1])]); }
        sym(E('path', { d: D(pts), style: 'fill:none;stroke:' + C('a0') + ';stroke-width:2.2' }, g5), 'a0');
        dot(g5, s0[0], s0[1], 'a0', 4.5);
      });
      T(g5, X(8), Y(8.6), 'mọi đường đều về (2; 6)', 'a0', 'end');
      this.step(0);
    },
    step: function (i) { this.items.forEach(function (it) { it[0].style.opacity = (i >= it[1] && i < it[2]) ? 1 : 0; }); },
    hl: function (sym, on) {
      var q = this.el.querySelectorAll('[data-sym="' + sym + '"]');
      for (var k = 0; k < q.length; k++) q[k].classList.toggle('is-hl', !!on);
    }
  };
})();
