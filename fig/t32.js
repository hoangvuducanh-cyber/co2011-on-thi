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
  function fmt(v) { return String(Math.round(v * 100) / 100).replace('.', ','); }

  // y' = y - t, y(0) = 2; nghiệm đúng y = t + 1 + e^t
  var XM = 1.3, YMIN = 1, YMAX = 5.5, P = { x: 50, y: 20, w: 290, h: 230 };
  function X(v) { return P.x + v / XM * P.w; }
  function Y(v) { return P.y + P.h - (v - YMIN) / (YMAX - YMIN) * P.h; }
  function f(t, y) { return y - t; }
  function euler(h, steps) { var pts = [[0, 2]], t = 0, y = 2; for (var i = 0; i < steps; i++) { y += h * f(t, y); t += h; pts.push([t, y]); } return pts; }
  function px(q) { return [X(q[0]), Y(q[1])]; }

  window.FIG.t32 = {
    mount: function (el, o) {
      o = o || {};
      var svg = E('svg', { viewBox: '0 0 360 300', width: '100%', role: 'img', 'aria-label': 'Phương pháp Euler so với nghiệm đúng', style: 'display:block;max-width:100%;height:auto' });
      el.innerHTML = ''; el.appendChild(svg);
      this.el = svg; this.items = []; var items = this.items;
      function G(from, to) { var g = E('g', {}, svg); g.style.transition = o.reduced ? 'none' : 'opacity .4s ease-out'; items.push([g, from, to == null ? 99 : to]); return g; }
      function sym(nd, s) { nd.setAttribute('data-sym', s); return nd; }
      function dotAt(g, q, k, r) { return sym(E('circle', { cx: n(X(q[0])), cy: n(Y(q[1])), r: r || 5.5, style: 'fill:' + C(k) }, g), k); }
      function seg(g, a, b, k, w) { return sym(L(g, X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), k, w || 3), k); }

      var e1 = euler(0.5, 2), e2 = euler(0.25, 4), i;
      var g0 = G(0);
      L(g0, P.x, P.y + P.h, P.x + P.w, P.y + P.h, null, 1.6); L(g0, P.x, P.y, P.x, P.y + P.h, null, 1.6);
      [0, 0.5, 1].forEach(function (t) { L(g0, X(t), Y(YMIN), X(t), Y(YMIN) + 4, null, 1.2); T(g0, X(t), Y(YMIN) + 19, fmt(t), 'n', 'middle'); if (t) L(g0, X(t), Y(YMIN), X(t), P.y, null, 1, '2 5').setAttribute('stroke-opacity', 0.5); });
      for (i = 2; i <= 5; i++) { L(g0, P.x - 4, Y(i), P.x, Y(i), null, 1.2); T(g0, P.x - 7, Y(i) + 5, String(i), null, 'end'); }
      T(g0, P.x + P.w, 288, 't', 'n', 'end'); T(g0, 4, 14, 'y', null);
      dotAt(g0, [0, 2], 'a0', 6.5); T(g0, X(0) + 9, Y(2) + 20, '(0; 2)', 'a0');

      var g1 = G(1, 2);
      sym(L(g1, X(0), Y(2), X(0.5), Y(3), 'r', 1.8, '5 4'), 'r');
      T(g1, X(0.25) + 8, Y(2.5) + 22, 'dốc f = 2', 'r');

      var g2 = G(2);
      seg(g2, e1[0], e1[1], 'r');
      L(g2, X(0), Y(YMIN) - 10, X(0.5), Y(YMIN) - 10, 'n', 2.4); T(g2, X(0.25), Y(YMIN) - 15, 'h = 0,5', 'n', 'middle');
      dotAt(g2, e1[1], 'a0'); T(g2, X(0.5) + 9, Y(3) + 20, '(0,5; 3)', 'a0');

      var g3 = G(3);
      seg(g3, e1[1], e1[2], 'r'); dotAt(g3, e1[2], 'a0', 6.5);
      T(g3, X(0.75) + 8, Y(3.6) + 22, 'dốc f = 2,5', 'r');
      T(g3, X(1) + 9, Y(4.25) + 18, 'Euler 4,25', 'a0');

      var g4 = G(4), ex = [], t;
      for (t = 0; t <= 1.15001; t += 0.025) ex.push(px([t, t + 1 + Math.exp(t)]));
      sym(E('path', { d: D(ex), style: 'fill:none;stroke:' + C('q') + ';stroke-width:2.2;stroke-dasharray:6 4' }, g4), 'q');
      dotAt(g4, [1, 2 + Math.E], 'q', 5);
      sym(L(g4, X(1) + 5, Y(4.25), X(1) + 5, Y(2 + Math.E), 'rej', 3.2), 'rej');
      T(g4, X(1) + 12, Y(4.5) + 5, 'sai số 0,47', 'rej');
      T(g4, X(1) + 9, Y(2 + Math.E) - 8, 'đúng 4,72', 'q');

      var g5 = G(5);
      sym(E('path', { d: D(e2.map(px)), style: 'fill:none;stroke:' + C('acc') + ';stroke-width:2.6' }, g5), 'acc');
      e2.forEach(function (q) { dotAt(g5, q, 'acc', 4); });
      T(g5, X(0.5) - 8, Y(2.1) + 24, 'h = 0,25: 4,44 (gần hơn)', 'acc');
      this.step(0);
    },
    step: function (i) { this.items.forEach(function (it) { it[0].style.opacity = (i >= it[1] && i < it[2]) ? 1 : 0; }); },
    hl: function (sym, on) {
      var q = this.el.querySelectorAll('[data-sym="' + sym + '"]');
      for (var k = 0; k < q.length; k++) q[k].classList.toggle('is-hl', !!on);
    }
  };
})();
