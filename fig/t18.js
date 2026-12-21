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

  var AL = 0.0005, BE = 0.1, N = 1000, S0 = 990, I0 = 10, XM = 1000, YM = 500, P = { x: 50, y: 20, w: 290, h: 240 };
  var SP = BE / AL, IMAX = I0 + S0 - SP * (1 + Math.log(AL * S0 / BE));
  function X(v) { return P.x + v / XM * P.w; }
  function Y(v) { return P.y + P.h - v / YM * P.h; }
  function f(s) { return [-AL * s[0] * s[1], AL * s[0] * s[1] - BE * s[1]]; }

  window.FIG.t18 = {
    mount: function (el, o) {
      o = o || {};
      var svg = E('svg', { viewBox: '0 0 360 470', width: '100%', role: 'img', 'aria-label': 'Quỹ đạo pha mô hình SIR', style: 'display:block;max-width:100%;height:auto' });
      el.innerHTML = ''; el.appendChild(svg);
      this.el = svg; this.items = []; var items = this.items;
      function G(from, to) { var g = E('g', {}, svg); g.style.transition = o.reduced ? 'none' : 'opacity .4s ease-out'; items.push([g, from, to == null ? 99 : to]); return g; }
      function sym(nd, s) { nd.setAttribute('data-sym', s); return nd; }

      var g0 = G(0), i;
      L(g0, P.x, P.y + P.h, P.x + P.w, P.y + P.h, null, 1.6); L(g0, P.x, P.y, P.x, P.y + P.h, null, 1.6);
      for (i = 0; i <= 5; i++) { L(g0, X(i * 200), Y(0), X(i * 200), Y(0) + 4, null, 1.2); T(g0, X(i * 200), Y(0) + 19, String(i * 200), null, 'middle'); }
      for (i = 1; i <= 5; i++) { L(g0, P.x - 4, Y(i * 100), P.x, Y(i * 100), null, 1.2); T(g0, P.x - 7, Y(i * 100) + 5, String(i * 100), null, 'end'); }
      T(g0, P.x + P.w, 298, 'S: người chưa nhiễm', 'q', 'end'); T(g0, 4, 14, 'I: người nhiễm', 'q');
      L(g0, X(500), Y(500), X(1000), Y(0), null, 1.2, '4 4').setAttribute('stroke-opacity', 0.5);
      T(g0, X(640), Y(330), 'S + I = N', null);
      sym(E('circle', { cx: n(X(S0)), cy: n(Y(I0)), r: 6, style: 'fill:' + C('a0') }, g0), 'a0');
      T(g0, X(S0) - 4, Y(I0) - 12, '(990; 10)', 'a0', 'end');

      var g1 = G(1);
      sym(L(g1, X(SP), Y(0), X(SP), Y(YM), 'xs', 2.2, '6 4'), 'xs');
      T(g1, X(SP) + 6, Y(0) - 8, 'S = β/α = 200', 'xs');
      sym(arr(g1, X(560), Y(95), 0, -1, 28, 'acc', 1), 'acc');
      T(g1, X(560) + 12, Y(95) + 5, 'I tăng', 'acc');
      sym(arr(g1, X(70), Y(95), 0, 1, 28, 'rej', 1), 'rej');
      T(g1, X(70) + 12, Y(95) + 5, 'I giảm', 'rej');

      var g2 = G(2);
      [100, 300, 500, 700, 900].forEach(function (s) {
        [60, 150, 250, 350, 440].forEach(function (iv) {
          if (s + iv > N) return;
          arr(g2, X(s), Y(iv), -1 / XM * P.w, (SP / s - 1) / YM * P.h, 17, null);
        });
      });

      var g3 = G(3), s = [S0, I0], pts = [[X(S0), Y(I0)]], c;
      for (c = 0; c < 4000 && s[1] > 0.05; c++) { s = rk(f, s, 0.05); if (c % 4 === 0) pts.push([X(s[0]), Y(s[1])]); }
      sym(E('path', { d: D(pts), style: 'fill:none;stroke:' + C('a0') + ';stroke-width:2.6' }, g3), 'a0');
      var dot = sym(E('circle', { cx: n(pts[0][0]), cy: n(pts[0][1]), r: 5.5, style: 'fill:' + C('a0') }, g3), 'a0');

      var g4 = G(4);
      sym(E('circle', { cx: n(X(SP)), cy: n(Y(IMAX)), r: 7, style: 'fill:' + C('xs') }, g4), 'xs');
      T(g4, X(SP) + 11, Y(IMAX) + 5, 'đỉnh: I ≈ ' + Math.round(IMAX), 'xs');

      var g5 = G(5);
      function box(x, ch, k) { sym(E('rect', { x: x, y: 355, width: 70, height: 40, rx: 8, style: 'fill:none;stroke:' + C('q') + ';stroke-width:2' }, g5), 'q'); T(g5, x + 35, 382, ch, k || 'q', 'middle').setAttribute('font-size', 18); }
      box(20, 'S'); box(145, 'I'); box(270, 'R');
      sym(arr(g5, 117, 375, 1, 0, 50, 'rej', 1), 'rej'); T(g5, 117, 366, 'αSI', 'rej', 'middle');
      sym(arr(g5, 242, 375, 1, 0, 50, 'acc', 1), 'acc'); T(g5, 242, 366, 'βI', 'acc', 'middle');
      sym(arr(g5, 55, 337, 0, 1, 34, 'b', 1), 'b'); T(g5, 62, 334, 'μN(1−p)', 'b');
      sym(arr(g5, 305, 337, 0, 1, 34, 'r', 1), 'r'); T(g5, 299, 334, 'μNp', 'r', 'end');
      [55, 180, 305].forEach(function (x, j) { sym(arr(g5, x, 413, 0, 1, 34, 'b', 1), 'b'); T(g5, x + 7, 418, 'μ' + 'SIR'[j], 'b'); });
      T(g5, 180, 456, 'dS/dt = μN(1−p) − αSI − μS', 'q', 'middle');

      this.dot = dot; this.pts = pts;
      var self = this;
      if (!o.reduced && typeof requestAnimationFrame === 'function') {
        (function loop(ts) {
          if (svg.isConnected === false) return;
          var u = (ts || 0) / 8000 % 1, q = pts[Math.floor(u * (pts.length - 1))];
          dot.setAttribute('cx', n(q[0])); dot.setAttribute('cy', n(q[1]));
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
