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

  // dx/dt = -b y, dy/dt = -a x; a x^2 - b y^2 = hằng số
  var A = 0.1, B = 0.4, XM = 720, YM = 600, P = { x: 50, y: 22, w: 296, h: 250 };
  function X(v) { return P.x + v / XM * P.w; }
  function Y(v) { return P.y + P.h - v / YM * P.h; }

  window.FIG.t35 = {
    mount: function (el, o) {
      o = o || {};
      var svg = E('svg', { viewBox: '0 0 360 320', width: '100%', role: 'img', 'aria-label': 'Quỹ đạo giao chiến theo luật bình phương Lanchester', style: 'display:block;max-width:100%;height:auto' });
      el.innerHTML = ''; el.appendChild(svg);
      this.el = svg; this.items = []; var items = this.items;
      function G(from, to) { var g = E('g', {}, svg); g.style.transition = o.reduced ? 'none' : 'opacity .4s ease-out'; items.push([g, from, to == null ? 99 : to]); return g; }
      function sym(nd, s) { nd.setAttribute('data-sym', s); return nd; }
      function dot(g, x, y, k, r) { return sym(E('circle', { cx: n(X(x)), cy: n(Y(y)), r: r || 6, style: 'fill:' + C(k) }, g), k); }

      var g0 = G(0), i;
      L(g0, P.x, P.y + P.h, P.x + P.w, P.y + P.h, null, 1.6); L(g0, P.x, P.y, P.x, P.y + P.h, null, 1.6);
      for (i = 0; i <= 600; i += 200) { L(g0, X(i), Y(0), X(i), Y(0) + 4, null, 1.2); T(g0, X(i), Y(0) + 19, String(i), null, 'middle'); }
      for (i = 200; i <= 600; i += 200) { L(g0, P.x - 4, Y(i), P.x, Y(i), null, 1.2); T(g0, P.x - 7, Y(i) + 5, String(i), null, 'end'); }
      T(g0, P.x + P.w, 314, 'x: số quân X', 'q', 'end'); T(g0, 4, 14, 'y: số quân Y', 'b');
      dot(g0, 600, 500, 'a0', 6.5); T(g0, X(600) - 9, Y(500) - 12, '(600; 500)', 'a0', 'end');

      var g1 = G(1);
      [100, 240, 380, 520, 660].forEach(function (x) {
        [80, 200, 320, 440, 560].forEach(function (y) { arr(g1, X(x), Y(y), -B * y / XM * P.w, A * x / YM * P.h, 17, null); });
      });

      var g2 = G(2), pts = [], x, y;
      for (x = 600; x >= 0; x -= 10) { y = Math.sqrt((A * x * x + 64000) / B); pts.push([X(x), Y(y)]); }
      sym(E('path', { d: D(pts), style: 'fill:none;stroke:' + C('a0') + ';stroke-width:2.6' }, g2), 'a0');
      var mv = dot(g2, 600, 500, 'a0', 5.5);

      var g3 = G(3);
      sym(L(g3, X(0), Y(0), X(720), Y(360), 'xs', 2.2, '7 4'), 'xs');
      T(g3, X(715), Y(360) - 10, 'a·x² = b·y²: hòa', 'xs', 'end');
      T(g3, X(20), Y(540), 'Y thắng', 'b'); T(g3, X(330), Y(40), 'X thắng', 'q', 'middle');

      var g4 = G(4);
      dot(g4, 0, 400, 'acc', 7.5); T(g4, X(0) + 11, Y(400) - 8, 'Y còn 400', 'acc');

      var g5 = G(5), p2 = [];
      for (y = 200; y >= 0; y -= 5) { x = Math.sqrt((33000 + B * y * y) / A); p2.push([X(x), Y(y)]); }
      sym(E('path', { d: D(p2), style: 'fill:none;stroke:' + C('a0') + ';stroke-width:2.6' }, g5), 'a0');
      dot(g5, 700, 200, 'a0', 5.5); T(g5, X(700) - 8, Y(200) - 12, '(700; 200)', 'a0', 'end');
      dot(g5, 574.5, 0, 'acc', 7.5); T(g5, X(574.5), Y(0) - 14, 'X còn 574', 'acc', 'middle');

      this.mv = mv;
      var self = this;
      if (!o.reduced && typeof requestAnimationFrame === 'function') {
        (function loop(ts) {
          if (svg.isConnected === false) return;
          var u = (ts || 0) / 6000 % 1, q = pts[Math.floor(u * (pts.length - 1))];
          mv.setAttribute('cx', n(q[0])); mv.setAttribute('cy', n(q[1]));
          self.raf = requestAnimationFrame(loop);
        })(0);
      }
      this.step(0);
    },
    step: function (i) { this.items.forEach(function (it) { it[0].style.opacity = (i >= it[1] && i < it[2]) ? 1 : 0; }); },
    hl: function (sym, on) {
      var q = this.el.querySelectorAll('[data-sym="' + sym + '"]');
      for (var k = 0; k < q.length; k++) q[k].classList.toggle('is-hl', !!on);
    }
  };
})();
