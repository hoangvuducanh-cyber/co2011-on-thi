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

  var A = 1, B = 0.5, Cc = 0.75, Dd = 0.25, XM = 7, YM = 5, P = { x: 44, y: 22, w: 300, h: 215 };
  function X(v) { return P.x + v / XM * P.w; }
  function Y(v) { return P.y + P.h - v / YM * P.h; }
  function f(s) { return [A * s[0] - B * s[0] * s[1], -Cc * s[1] + Dd * s[0] * s[1]]; }
  function dirAt(x, y) { var v = f([x, y]); return [v[0] / XM * P.w, -v[1] / YM * P.h]; }

  window.FIG.t17 = {
    mount: function (el, o) {
      o = o || {};
      var svg = E('svg', { viewBox: '0 0 360 356', width: '100%', role: 'img', 'aria-label': 'Mặt phẳng pha Lotka–Volterra', style: 'display:block;max-width:100%;height:auto' });
      el.innerHTML = ''; el.appendChild(svg);
      this.el = svg; this.items = []; var items = this.items;
      function G(from, to) { var g = E('g', {}, svg); g.style.transition = o.reduced ? 'none' : 'opacity .4s ease-out'; items.push([g, from, to == null ? 99 : to]); return g; }
      function sym(nd, s) { nd.setAttribute('data-sym', s); return nd; }

      var g0 = G(0);
      L(g0, P.x, P.y + P.h, P.x + P.w, P.y + P.h, null, 1.6); L(g0, P.x, P.y, P.x, P.y + P.h, null, 1.6);
      for (var i = 0; i <= XM; i++) { L(g0, X(i), Y(0), X(i), Y(0) + 4, null, 1.2); T(g0, X(i), Y(0) + 19, String(i), null, 'middle'); }
      for (var j = 1; j <= YM; j++) { L(g0, P.x - 4, Y(j), P.x, Y(j), null, 1.2); T(g0, P.x - 8, Y(j) + 5, String(j), null, 'end'); }
      T(g0, P.x + P.w, 272, 'x: số con mồi', 'q', 'end'); T(g0, 4, 16, 'y: số thú săn', 'q');
      sym(T(g0, 8, 296, 'ax: mồi sinh sôi', 'r'), 'r');
      sym(T(g0, 8, 314, '−bxy: mồi bị thú ăn', 'rej'), 'rej');
      sym(T(g0, 8, 332, '−cy: thú tự chết đói', 'rej'), 'rej');
      sym(T(g0, 8, 350, '+dxy: thú sinh nhờ ăn mồi', 'b'), 'b');

      var g1 = G(1);
      var xs = [0.6, 1.7, 2.8, 3.9, 5.0, 6.1], ys = [0.4, 1.35, 2.3, 3.25, 4.2];
      xs.forEach(function (x) { ys.forEach(function (y) { var d = dirAt(x, y); arr(g1, X(x), Y(y), d[0], d[1], 17, null); }); });
      [1.2, 2.6, 4.0].forEach(function (y) { sym(arr(g1, X(0), Y(y), 0, 1, 18, 'rej', 1), 'rej'); });
      T(g1, X(0) + 8, Y(4.6), 'x = 0: thú chỉ giảm', 'rej');

      var g2 = G(2);
      sym(L(g2, P.x, Y(A / B), P.x + P.w, Y(A / B), 'q', 2, '6 4'), 'q');
      T(g2, P.x + P.w - 2, Y(A / B) - 7, 'dx/dt=0: y=a/b=2', 'q', 'end');
      var g3 = G(3);
      sym(L(g3, X(Cc / Dd), P.y, X(Cc / Dd), P.y + P.h, 'q', 2, '2 4'), 'q');
      T(g3, X(Cc / Dd) + 7, P.y + 15, 'dy/dt=0: x=c/d=3', 'q');

      var g4 = G(4);
      sym(E('circle', { cx: n(X(3)), cy: n(Y(2)), r: 6.5, style: 'fill:' + C('xs') }, g4), 'xs');
      T(g4, X(3) + 10, Y(2) + 22, '(c/d, a/b)=(3; 2)', 'xs');
      sym(E('circle', { cx: n(X(0)), cy: n(Y(0)), r: 5.5, style: 'fill:' + C('xs') }, g4), 'xs');
      T(g4, X(0) + 9, Y(0) - 8, '(0; 0)', 'xs');

      var g5 = G(5);
      var s = [2, 1], pts = [[s[0], s[1]]], orb = [], t = 0, dt = 0.02, c;
      for (c = 0; c < 4000; c++) { s = rk(f, s, dt); t += dt; pts.push([s[0], s[1]]); if (t > 2 && Math.hypot(s[0] - 2, s[1] - 1) < 0.08) break; }
      pts.push([2, 1]); orb = pts.map(function (q) { return [X(q[0]), Y(q[1])]; });
      sym(E('path', { d: D(orb.filter(function (_, i) { return i % 4 === 0; })) + 'Z', style: 'fill:none;stroke:' + C('a0') + ';stroke-width:2.4' }, g5), 'a0');
      var dot = sym(E('circle', { cx: n(orb[0][0]), cy: n(orb[0][1]), r: 6, style: 'fill:' + C('a0') }, g5), 'a0');
      T(g5, X(2) + 8, Y(1) + 22, 'bắt đầu (2; 1)', 'a0');
      this.dot = dot; this.orb = orb;
      var self = this;
      if (!o.reduced && typeof requestAnimationFrame === 'function') {
        (function loop(ts) {
          if (svg.isConnected === false) return;
          var u = (ts || 0) / 7000 % 1; var q = orb[Math.floor(u * (orb.length - 1))];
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
