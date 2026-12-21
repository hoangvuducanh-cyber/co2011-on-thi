window.FIG = window.FIG || {};
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var COL = {
    r: 'var(--c-r)', b: 'var(--c-b)', xs: 'var(--c-xs)', n: 'var(--c-n)',
    a0: 'var(--c-a0)', ok: 'var(--c-ok)', bad: 'var(--c-bad)', q: 'var(--c-q)', s: 'var(--c-s)'
  };
  var HALO = ';paint-order:stroke;stroke:Canvas;stroke-width:3.5;stroke-linejoin:round';

  function E(t, a, p, txt) {
    var e = document.createElementNS(NS, t);
    for (var k in a) e.setAttribute(k, a[k]);
    if (txt != null) e.textContent = txt;
    if (p) p.appendChild(e);
    return e;
  }
  function T(p, x, y, s, col, anc, sz) {
    return E('text', {
      x: x, y: y, 'font-size': sz || 14, 'text-anchor': anc || 'start',
      style: 'fill:' + (col || 'currentColor') + HALO
    }, p, s);
  }
  function L(p, x1, y1, x2, y2, col, w, dash) {
    return E('line', {
      x1: x1, y1: y1, x2: x2, y2: y2,
      style: 'stroke:' + (col || 'currentColor') + ';stroke-width:' + (w || 1.6) + (dash ? ';stroke-dasharray:' + dash : '')
    }, p);
  }
  function poly(g, pts, col, w, dash) {
    return E('polyline', {
      points: pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '),
      fill: 'none',
      style: 'stroke:' + (col || 'currentColor') + ';stroke-width:' + (w || 2) + (dash ? ';stroke-dasharray:' + dash : '')
    }, g);
  }
  function arrowH(g, x, y, dir, col) {
    var dx = dir > 0 ? 11 : -11;
    E('polygon', {
      points: (x + dx) + ',' + y + ' ' + (x - dx * 0.5) + ',' + (y - 6) + ' ' + (x - dx * 0.5) + ',' + (y + 6),
      style: 'fill:' + (col || 'currentColor')
    }, g);
  }
  function f(y) { return y * (y - 2) * (4 - y); }
  function rk4(y0, dt, steps) {
    var out = [[0, y0]], y = y0, t = 0, k;
    for (k = 0; k < steps; k++) {
      var k1 = f(y), k2 = f(y + 0.5 * dt * k1), k3 = f(y + 0.5 * dt * k2), k4 = f(y + dt * k3);
      y += dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4);
      t += dt;
      if (y < -0.6) y = -0.6;
      if (y > 4.6) y = 4.6;
      out.push([t, y]);
    }
    return out;
  }
  function pair(el, Lc, Rc) {
    el.innerHTML = '';
    var svg = E('svg', { viewBox: '0 0 340 210', width: '100%', role: 'img', 'aria-label': 'So sánh lỗi sai và cách đúng' }, el);
    [[Lc, 6, 'SAI', COL.bad], [Rc, 176, 'ĐÚNG', COL.ok]].forEach(function (c) {
      T(svg, c[1], 20, c[2], c[3], 'start', 16).setAttribute('font-weight', '700');
      c[0].t.forEach(function (l, i) { T(svg, c[1], 42 + i * 18, l, null, 'start', 14); });
      c[0].draw(svg, c[1], 92, 154, 108);
    });
    L(svg, 170, 8, 170, 202, 'currentColor', 1.2).style.opacity = 0.25;
  }

  var TRAPS = [
    [
      {
        t: ['Thấy |f′(0)| = 8 > 1', 'đoán bất ổn (nhầm)'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          L(g, x + 14, y + 54, x + w - 14, y + 54, 'currentColor', 1.6);
          arrowH(g, x + 42, y + 54, -1, COL.bad); arrowH(g, x + w - 42, y + 54, 1, COL.bad);
          E('circle', { cx: x + w / 2, cy: y + 54, r: 6, style: 'fill:Canvas;stroke:' + COL.bad + ';stroke-width:2.5' }, g);
          T(g, x + w / 2, y + 90, '|f′| < 1 (sai quy tắc)', COL.bad, 'middle', 14);
        }
      },
      {
        t: ['ODE xét f′(0) = −8 < 0:', 'hút chặt về y = 0'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          L(g, x + 14, y + 54, x + w - 14, y + 54, 'currentColor', 1.6);
          arrowH(g, x + 38, y + 54, 1, COL.ok); arrowH(g, x + w - 38, y + 54, -1, COL.ok);
          E('circle', { cx: x + w / 2, cy: y + 54, r: 6, style: 'fill:' + COL.ok }, g);
          T(g, x + w / 2, y + 90, 'f′ < 0 là ổn định', COL.ok, 'middle', 14);
        }
      }
    ],
    [
      {
        t: ['y(0)=1,5 gần 2 hơn:', 'đoán tiến tới 2'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          poly(g, [[x + 12, y + 72], [x + 70, y + 34], [x + w - 12, y + 26]], COL.bad, 2.2);
          T(g, x + 18, y + 24, 'y=2', COL.bad, 'start', 14);
          T(g, x + 18, y + 92, 'y=0', null, 'start', 14);
        }
      },
      {
        t: ['f(1,5) < 0 kéo xuống:', 'y(t) trôi hẳn về 0'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          poly(g, [[x + 12, y + 40], [x + 70, y + 82], [x + w - 12, y + 94]], COL.ok, 2.4);
          T(g, x + 18, y + 24, 'y=2', null, 'start', 14);
          T(g, x + 18, y + 92, 'y=0', COL.ok, 'start', 14);
        }
      }
    ],
    [
      {
        t: ['dy/dt = (y−3)²:', 'f′(3) = 0 nghĩ ổn định'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          E('circle', { cx: x + w / 2, cy: y + 54, r: 7, style: 'fill:' + COL.bad }, g);
          T(g, x + w / 2, y + 90, 'Không kiểm 2 bên', COL.bad, 'middle', 14);
        }
      },
      {
        t: ['Cả hai bên đều dương:', 'bán ổn định (→•→)'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          L(g, x + 14, y + 54, x + w - 14, y + 54, 'currentColor', 1.6);
          arrowH(g, x + 38, y + 54, 1, COL.ok); arrowH(g, x + w - 38, y + 54, 1, COL.ok);
          E('circle', { cx: x + w / 2, cy: y + 54, r: 6, style: 'fill:Canvas;stroke:' + COL.q + ';stroke-width:2.5' }, g);
          T(g, x + w / 2, y + 90, 'Hút trái, đẩy phải', COL.ok, 'middle', 14);
        }
      }
    ]
  ];

  var S = null;
  window.FIG.t33 = {
    mount: function (el, opts) {
      el.innerHTML = '';
      S = { items: [], red: !!(opts && opts.reduced) };
      var svg = E('svg', {
        viewBox: '0 0 360 448', width: '100%', role: 'img',
        'aria-label': 'Đồ thị f(y), đường pha và họ nghiệm của dy/dt = y(y-2)(4-y)'
      }, el);
      S.svg = svg;
      function G(from, to, sym) {
        var g = E('g', sym ? { 'data-sym': sym } : {}, svg);
        g.style.transition = S.red ? 'none' : 'opacity .4s ease-out';
        S.items.push({ g: g, from: from, to: to == null ? 99 : to });
        return g;
      }

      // Khung trên: đồ thị f(y) với y trong [-0.5, 4.5]
      var x0 = 36, pw = 300, cy = 86;
      function YX(y) { return x0 + ((y + 0.5) / 5.0) * pw; }
      function FY(v) { return cy - v * 9.5; }

      var g0 = G(0);
      L(g0, x0, cy, x0 + pw, cy, 'currentColor', 1.4).style.opacity = 0.45;
      L(g0, YX(0), 22, YX(0), 146, 'currentColor', 1.4).style.opacity = 0.45;
      var pts = [], yv;
      for (yv = -0.45; yv <= 4.45; yv += 0.1) pts.push([YX(yv), FY(f(yv))]);
      poly(g0, pts, 'currentColor', 2.4);
      T(g0, YX(0) + 8, 22, 'f(y) = y(y−2)(4−y)', null, 'start', 15);
      T(g0, x0 + pw, cy + 17, 'y', null, 'end', 14);

      // Bước 1: 3 điểm cân bằng 0, 2, 4
      var g1 = G(1, 99, 'xs');
      [0, 2, 4].forEach(function (r) {
        E('circle', { cx: YX(r), cy: cy, r: 5.5, style: 'fill:' + COL.xs }, g1);
        L(g1, YX(r), cy + 8, YX(r), 184, COL.xs, 1.2, '3 3').style.opacity = 0.5;
        T(g1, YX(r), cy + 20, String(r), COL.xs, 'middle', 14);
      });

      // Bước 2: Dấu f(y) trên 4 khoảng
      var g2 = G(2, 99, 'q');
      [[-0.28, '+', 52], [1.0, '−', 126], [3.0, '+', 46], [4.28, '−', 126]].forEach(function (it) {
        T(g2, YX(it[0]), it[2], it[1], COL.q, 'middle', 16).setAttribute('font-weight', '700');
      });

      // Khung giữa: Đường pha tại y = 186
      var g3 = G(3, 99, 'r');
      T(g3, 18, 166, 'Đường pha:', null, 'start', 14);
      L(g3, x0, 186, x0 + pw, 186, 'currentColor', 2.2);
      [[-0.28, 1], [0.7, -1], [1.4, -1], [2.6, 1], [3.4, 1], [4.28, -1]].forEach(function (a) {
        arrowH(g3, YX(a[0]), 186, a[1], COL.r);
      });

      // Bước 4: Đánh dấu ổn định (0, 4) và bất ổn (2)
      var g4 = G(4, 99);
      [[0, 'ổn định', COL.ok, true, 'acc'], [2, 'bất ổn', COL.bad, false, 'rej'], [4, 'ổn định', COL.ok, true, 'acc']].forEach(function (e) {
        var cx = YX(e[0]);
        E('circle', {
          cx: cx, cy: 186, r: 6.5, 'data-sym': e[4],
          style: e[3] ? ('fill:' + e[2]) : ('fill:Canvas;stroke:' + e[2] + ';stroke-width:2.8')
        }, g4);
        T(g4, cx, 212, e[1], e[2], 'middle', 14);
      });

      // Khung dưới: Họ nghiệm y(t) (t: 0..2.2, y: -0.5..4.5)
      var tx0 = 44, ty0 = 406, tw = 292, th = 152;
      function TX(t) { return tx0 + (t / 2.2) * tw; }
      function TY(y) { return ty0 - ((y + 0.5) / 5.0) * th; }

      var g5 = G(5, 99, 'a0');
      L(g5, tx0, ty0, tx0 + tw, ty0, 'currentColor', 1.4).style.opacity = 0.5;
      L(g5, tx0, ty0 - th, tx0, ty0, 'currentColor', 1.4).style.opacity = 0.5;
      T(g5, tx0 + tw, ty0 + 22, 't (thời gian)', null, 'end', 14);
      T(g5, 10, ty0 - th + 12, 'y(t)', null, 'start', 14);
      [0, 2, 4].forEach(function (yv) {
        L(g5, tx0, TY(yv), tx0 + tw, TY(yv), yv === 2 ? COL.bad : COL.ok, 1.4, '5 4').style.opacity = 0.7;
        T(g5, tx0 - 8, TY(yv) + 5, String(yv), yv === 2 ? COL.bad : COL.ok, 'end', 14);
      });
      [[-0.4, COL.ok], [1.5, COL.a0], [2.5, COL.a0], [4.4, COL.ok]].forEach(function (c) {
        var tr = rk4(c[0], 0.04, 55);
        poly(g5, tr.map(function (q) { return [TX(q[0]), TY(q[1])]; }), c[1], 2.2);
        E('circle', { cx: TX(0), cy: TY(c[0]), r: 4, style: 'fill:' + c[1] }, g5);
      });
      T(g5, TX(0.35), TY(1.1), 'y₀=1,5 → 0', COL.a0, 'start', 14);
      T(g5, TX(0.35), TY(3.45), 'y₀=2,5 → 4', COL.a0, 'start', 14);

      this.step(opts && opts.step != null ? opts.step : 0);
    },
    step: function (i) {
      if (!S) return;
      S.items.forEach(function (it) {
        it.g.style.opacity = (i >= it.from && i < it.to) ? 1 : 0;
      });
    },
    hl: function (sym, on) {
      if (!S) return;
      Array.prototype.forEach.call(S.svg.querySelectorAll('[data-sym="' + sym + '"]'), function (e) {
        e.classList.toggle('is-hl', !!on);
      });
    },
    trap: function (el, k) {
      var t = TRAPS[(k || 0) % TRAPS.length];
      pair(el, t[0], t[1]);
    },
    vivon: function (el) {
      el.innerHTML = '';
      var svg = E('svg', { viewBox: '0 0 360 190', width: '100%', role: 'img', 'aria-label': 'Viên bi trên đồi và thung lũng' }, el);
      var path = 'M16,52 Q68,144 120,104 Q176,40 232,106 Q284,146 344,52';
      E('path', { d: path, fill: 'none', style: 'stroke:currentColor;stroke-width:2.5' }, svg);
      E('circle', { cx: 68, cy: 112, r: 7, style: 'fill:' + COL.ok }, svg);
      T(svg, 68, 140, 'Thung lũng (ổn định)', COL.ok, 'middle', 14);
      E('circle', { cx: 176, cy: 52, r: 7, style: 'fill:Canvas;stroke:' + COL.bad + ';stroke-width:2.5' }, svg);
      T(svg, 176, 30, 'Đỉnh đồi (bất ổn)', COL.bad, 'middle', 14);
      E('circle', { cx: 284, cy: 112, r: 7, style: 'fill:' + COL.ok }, svg);
      T(svg, 284, 140, 'Thung lũng (ổn định)', COL.ok, 'middle', 14);
      T(svg, 180, 174, 'Lệch khỏi đỉnh thì lăn xuống thung lũng gần nhất', COL.q, 'middle', 14);
    }
  };
})();
