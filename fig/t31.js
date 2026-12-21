/* t31: Bể pha trộn (mixing tank). Sơ đồ bể 5000 L và đồ thị y(t) = 150 - 130*e^(-t/200). */
window.FIG = window.FIG || {};
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var COL = {
    r: 'var(--c-r)', b: 'var(--c-b)', xs: 'var(--c-xs)', n: 'var(--c-n)',
    a0: 'var(--c-a0)', ok: 'var(--c-ok)', bad: 'var(--c-bad)', q: 'var(--c-q)', s: 'var(--c-s)',
    acc: 'var(--c-ok)', rej: 'var(--c-bad)'
  };
  var HALO = ';paint-order:stroke;stroke:Canvas;stroke-width:3.5;stroke-linejoin:round';

  function E(t, a, p, txt) {
    var e = document.createElementNS(NS, t);
    for (var k in a) e.setAttribute(k, a[k]);
    if (txt != null) e.textContent = txt;
    if (p) p.appendChild(e);
    return e;
  }
  function n(v) { return Math.round(v * 10) / 10; }
  function T(p, x, y, s, k, anc, sz) {
    var c = k ? (COL[k] || 'currentColor') : 'currentColor';
    return E('text', {
      x: n(x), y: n(y), 'font-size': sz || 14, 'text-anchor': anc || 'start',
      style: 'fill:' + c + HALO
    }, p, s);
  }
  function L(p, x1, y1, x2, y2, k, w, dash) {
    var c = k ? (COL[k] || 'currentColor') : 'currentColor';
    return E('line', {
      x1: n(x1), y1: n(y1), x2: n(x2), y2: n(y2),
      style: 'stroke:' + c + ';stroke-width:' + (w || 1.5) + (dash ? ';stroke-dasharray:' + dash : '')
    }, p);
  }
  function D(pts) {
    return pts.map(function (q, i) { return (i ? 'L' : 'M') + n(q[0]) + ' ' + n(q[1]); }).join('');
  }
  function arrowR(g, x, y, k) {
    return E('polygon', {
      points: n(x + 9) + ',' + n(y) + ' ' + n(x - 3) + ',' + n(y - 5.5) + ' ' + n(x - 3) + ',' + n(y + 5.5),
      style: 'fill:' + (COL[k] || 'currentColor')
    }, g);
  }

  function yVal(t) { return 150 - 130 * Math.exp(-t / 200); }

  var P = { x: 50, y: 138, w: 292, h: 146 };
  function X(t) { return P.x + (t / 200) * P.w; }
  function Y(v) { return P.y + P.h - (v / 175) * P.h; }

  function curvePts(t1, t2) {
    var pts = [], m = 24, j;
    for (j = 0; j <= m; j++) {
      var t = t1 + (t2 - t1) * (j / m);
      pts.push([X(t), Y(yVal(t))]);
    }
    return pts;
  }

  function pair(el, Lc, Rc) {
    el.innerHTML = '';
    var svg = E('svg', { viewBox: '0 0 340 210', width: '100%', role: 'img', 'aria-label': 'So sánh lỗi sai và cách đúng' }, el);
    [[Lc, 6, 'SAI', 'bad'], [Rc, 176, 'ĐÚNG', 'ok']].forEach(function (c) {
      T(svg, c[1], 20, c[2], c[3], 'start', 15).setAttribute('font-weight', '700');
      c[0].t.forEach(function (l, i) { T(svg, c[1], 42 + i * 18, l, null, 'start', 14); });
      c[0].draw(svg, c[1], 88, 154, 112);
    });
    L(svg, 170, 8, 170, 202, null, 1.2).style.opacity = 0.25;
  }

  var TRAPS = [
    [
      {
        t: ['Bỏ phần chảy ra:', 'y = 20 + 0,75·30 = 42,5'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          var px = function (t) { return x + 16 + (t / 40) * (w - 32); }, py = function (v) { return y + h - 16 - ((v - 15) / 36) * (h - 30); };
          L(g, px(0), py(20), px(36), py(20 + 0.75 * 36), 'bad', 2.4);
          E('circle', { cx: n(px(30)), cy: n(py(42.5)), r: 5, style: 'fill:' + COL.bad }, g);
          T(g, px(30), py(42.5) + 18, '42,5 kg', 'bad', 'end', 14);
        }
      },
      {
        t: ['Có chảy ra −y/200:', 'y(30) = 38,1 kg'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          var px = function (t) { return x + 16 + (t / 40) * (w - 32); }, py = function (v) { return y + h - 16 - ((v - 15) / 36) * (h - 30); };
          var pts = [], j;
          for (j = 0; j <= 16; j++) { var t = 36 * j / 16; pts.push([px(t), py(yVal(t))]); }
          E('path', { d: D(pts), fill: 'none', style: 'stroke:' + COL.ok + ';stroke-width:2.5' }, g);
          E('circle', { cx: n(px(30)), cy: n(py(yVal(30))), r: 5, style: 'fill:' + COL.ok }, g);
          T(g, px(30), py(yVal(30)) + 18, '38,1 kg', 'ok', 'end', 14);
        }
      }
    ],
    [
      {
        t: ['Lấy giới hạn t → ∞:', '150 kg (nhầm mốc)'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          var px = function (t) { return x + 14 + (t / 300) * (w - 28); }, py = function (v) { return y + h - 14 - (v / 170) * (h - 28); };
          L(g, x + 8, py(150), x + w - 8, py(150), 'bad', 2, '4 3');
          E('circle', { cx: n(px(280)), cy: n(py(150)), r: 5, style: 'fill:' + COL.bad }, g);
          T(g, x + w - 12, py(150) + 18, '150 (t lớn)', 'bad', 'end', 14);
        }
      },
      {
        t: ['Đề hỏi sau 30 phút:', 'y(30) = 38,1 kg'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          var px = function (t) { return x + 14 + (t / 300) * (w - 28); }, py = function (v) { return y + h - 14 - (v / 170) * (h - 28); };
          var pts = [], j;
          for (j = 0; j <= 18; j++) { var t = 280 * j / 18; pts.push([px(t), py(yVal(t))]); }
          E('path', { d: D(pts), fill: 'none', style: 'stroke:' + COL.q + ';stroke-width:2.2' }, g);
          L(g, px(30), py(0), px(30), py(yVal(30)), 'ok', 1.8, '3 3');
          E('circle', { cx: n(px(30)), cy: n(py(yVal(30))), r: 5, style: 'fill:' + COL.ok }, g);
          T(g, px(30) + 8, py(yVal(30)) + 16, 't=30: 38,1', 'ok', 'start', 14);
        }
      }
    ],
    [
      {
        t: ['Dùng e^(−t/5000):', 'y(30) = 20,8 kg (quên ×25)'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          var px = function (t) { return x + 16 + (t / 40) * (w - 32); }, py = function (v) { return y + h - 16 - ((v - 15) / 30) * (h - 30); };
          var pts = [], j;
          for (j = 0; j <= 14; j++) { var t = 36 * j / 14; pts.push([px(t), py(150 - 130 * Math.exp(-t / 5000))]); }
          E('path', { d: D(pts), fill: 'none', style: 'stroke:' + COL.bad + ';stroke-width:2.4' }, g);
          E('circle', { cx: n(px(30)), cy: n(py(20.78)), r: 5, style: 'fill:' + COL.bad }, g);
          T(g, px(30), py(20.78) - 10, '20,8 kg', 'bad', 'end', 14);
        }
      },
      {
        t: ['τ = 5000/25 = 200 phút:', 'y(30) = 38,1 kg'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          var px = function (t) { return x + 16 + (t / 40) * (w - 32); }, py = function (v) { return y + h - 16 - ((v - 15) / 30) * (h - 30); };
          var pts = [], j;
          for (j = 0; j <= 14; j++) { var t = 36 * j / 14; pts.push([px(t), py(yVal(t))]); }
          E('path', { d: D(pts), fill: 'none', style: 'stroke:' + COL.ok + ';stroke-width:2.5' }, g);
          E('circle', { cx: n(px(30)), cy: n(py(yVal(30))), r: 5, style: 'fill:' + COL.ok }, g);
          T(g, px(30), py(yVal(30)) + 18, '38,1 kg', 'ok', 'end', 14);
        }
      }
    ]
  ];

  var last = null;
  function mk(el, opts) {
    opts = opts || {};
    el.innerHTML = '';
    var svg = E('svg', {
      viewBox: '0 0 360 326', width: '100%', role: 'img', 'class': 'fig-svg',
      'aria-label': 'Sơ đồ bể pha trộn 5000 L và đồ thị lượng muối y(t)'
    }, el);
    var items = [];
    function G(from, to, sym) {
      var g = E('g', sym ? { 'data-sym': sym } : {}, svg);
      g.style.transition = opts.reduced ? 'none' : 'opacity .4s ease-out';
      items.push([g, from, to == null ? 99 : to]);
      return g;
    }
    function sym(nd, s) { nd.setAttribute('data-sym', s); return nd; }

    // Bước 0: Bể 5000 L với y0 = 20 kg và khung đồ thị y(t)
    var g0 = G(0);
    E('rect', { x: 118, y: 24, width: 124, height: 64, rx: 4, style: 'fill:' + COL.b + ';fill-opacity:.14' }, g0);
    E('path', { d: 'M118 14 V88 H242 V14', fill: 'none', style: 'stroke:currentColor;stroke-width:2.4' }, g0);
    T(g0, 180, 44, 'Bể 5000 L', null, 'middle', 14).setAttribute('font-weight', '700');
    sym(T(g0, 180, 66, 'y₀ = 20 kg', 'a0', 'middle', 14), 'a0').setAttribute('font-weight', '700');
    // cánh khuấy nhỏ
    L(g0, 180, 74, 180, 86, 'n', 1.6);
    L(g0, 166, 82, 194, 82, 'n', 2.2);

    L(g0, P.x, P.y + P.h, P.x + P.w, P.y + P.h, null, 1.6);
    L(g0, P.x, P.y, P.x, P.y + P.h, null, 1.6);
    [0, 30, 100, 200].forEach(function (t) {
      L(g0, X(t), P.y + P.h, X(t), P.y + P.h + 4, null, 1.2);
      T(g0, X(t), P.y + P.h + 19, String(t), 'n', 'middle', 14);
    });
    [20, 150].forEach(function (v) {
      L(g0, P.x - 4, Y(v), P.x, Y(v), null, 1.2);
      T(g0, P.x - 8, Y(v) + 5, String(v), v === 150 ? 'xs' : 'a0', 'end', 14);
    });
    T(g0, P.x + P.w, 318, 't (phút)', 'n', 'end', 14);
    T(g0, 8, 130, 'y (kg)', null, 'start', 14);
    sym(E('circle', { cx: n(X(0)), cy: n(Y(20)), r: 5.5, style: 'fill:' + COL.a0 }, g0), 'a0');

    // Bước 1: Dòng vào (+0,75 kg/p) và dòng ra (-y/200)
    var g1 = G(1);
    sym(L(g1, 14, 42, 106, 42, 'b', 5), 'b');
    sym(arrowR(g1, 106, 42, 'b'), 'b');
    sym(T(g1, 10, 26, 'vào: +0,75 kg/p', 'b', 'start', 14), 'b').setAttribute('font-weight', '700');

    sym(L(g1, 242, 74, 336, 74, 'r', 5), 'r');
    sym(arrowR(g1, 336, 74, 'r'), 'r');
    sym(T(g1, 250, 56, 'ra: −y/200', 'r', 'start', 14), 'r').setAttribute('font-weight', '700');

    // Bước 2: Điểm cân bằng y* = 150 (vào = ra)
    var g2 = G(2);
    sym(L(g2, P.x, Y(150), P.x + P.w, Y(150), 'xs', 2.2, '6 4'), 'xs');
    sym(T(g2, P.x + P.w - 2, Y(150) - 9, 'y* = 150 kg (vào = ra)', 'xs', 'end', 14), 'xs');

    // Bước 3: Nghiệm y(t) = 150 - 130e^(-t/200)
    var g3 = G(3);
    sym(L(g3, X(0) + 6, Y(20), X(0) + 6, Y(150), 'a0', 2.4, '3 3'), 'a0');
    sym(T(g3, X(0) + 12, (Y(20) + Y(150)) / 2 + 4, '130', 'a0', 'start', 14), 'a0');
    sym(E('path', {
      d: D(curvePts(0, 200)), fill: 'none',
      style: 'stroke:' + COL.q + ';stroke-width:2.8;stroke-linecap:round'
    }, g3), 'q');
    sym(T(g3, X(135), Y(118), 'y = 150 − 130e^(−t/200)', 'q', 'middle', 14), 'q');

    // Bước 4: Thế t = 30 phút -> y(30) = 38,1 kg
    var g4 = G(4);
    var y30 = yVal(30);
    sym(L(g4, X(30), P.y + P.h, X(30), Y(y30), 'n', 2, '4 3'), 'n');
    sym(L(g4, P.x, Y(y30), X(30), Y(y30), 'acc', 2, '4 3'), 'acc');
    sym(E('circle', { cx: n(X(30)), cy: n(Y(y30)), r: 6.5, style: 'fill:' + COL.ok }, g4), 'acc');
    sym(T(g4, X(30) + 10, Y(y30) + 20, 'y(30) = 38,1 kg · Chọn B', 'ok', 'start', 14), 'acc').setAttribute('font-weight', '700');

    var inst = {
      step: function (i) {
        items.forEach(function (it) { it[0].style.opacity = (i >= it[1] && i < it[2]) ? 1 : 0; });
      },
      hl: function (s, on) {
        svg.classList.toggle('has-hl', !!on);
        var q = svg.querySelectorAll('[data-sym]');
        for (var k = 0; k < q.length; k++) q[k].classList.toggle('is-hl', !!on && q[k].getAttribute('data-sym') === s);
      }
    };
    inst.step(opts.step != null ? opts.step : 0);
    return inst;
  }

  return (window.FIG.t31 = {
    mount: function (el, opts) { last = mk(el, opts); return last; },
    step: function (i) { if (last) last.step(i); },
    hl: function (s, on) { if (last) last.hl(s, on); },
    trap: function (el, k) {
      var t = TRAPS[(k || 0) % TRAPS.length];
      pair(el, t[0], t[1]);
    },
    vivon: function (el) {
      el.innerHTML = '';
      var svg = E('svg', {
        viewBox: '0 0 360 205', width: '100%', role: 'img', 'class': 'fig-svg',
        'aria-label': 'Bể nước khuấy đều có vòi vào mặn và vòi ra đạt cân bằng khi vào bằng ra'
      }, el);
      var bx = 116, by = 48, bw = 128, bh = 104;
      E('rect', { x: bx, y: by + 22, width: bw, height: bh - 22, style: 'fill:' + COL.b + ';fill-opacity:.18' }, svg);
      E('path', { d: 'M' + bx + ' ' + by + ' V' + (by + bh) + ' H' + (bx + bw) + ' V' + by, fill: 'none', style: 'stroke:currentColor;stroke-width:2.8' }, svg);
      // cánh khuấy
      L(svg, bx + bw / 2, by + 40, bx + bw / 2, by + bh - 12, 'n', 2.2);
      L(svg, bx + 38, by + bh - 18, bx + bw - 38, by + bh - 18, 'n', 3.5);
      T(svg, bx + bw / 2, by + 62, 'khuấy đều: y(t)', 'q', 'middle', 14).setAttribute('font-weight', '700');
      // vòi vào
      L(svg, 12, by + 34, bx - 10, by + 34, 'b', 6);
      arrowR(svg, bx - 10, by + 34, 'b');
      T(svg, 12, by + 16, 'vào: 0,75 kg/p', 'b', 'start', 14).setAttribute('font-weight', '700');
      // vòi ra
      L(svg, bx + bw, by + bh - 24, 340, by + bh - 24, 'r', 6);
      arrowR(svg, 340, by + bh - 24, 'r');
      T(svg, 252, by + bh - 42, 'ra: y/200', 'r', 'start', 14).setAttribute('font-weight', '700');
      // đường cân bằng
      L(svg, bx - 8, by + 22, bx + bw + 90, by + 22, 'xs', 2, '5 4');
      T(svg, bx + bw + 8, by + 14, 'y* = 150 kg', 'xs', 'start', 14).setAttribute('font-weight', '700');
      T(svg, 180, 188, 'Càng nhiều muối ra càng nhanh → dừng ở vào = ra', 'xs', 'middle', 14);
    }
  });
})();
