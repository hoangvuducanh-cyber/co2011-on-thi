/* t30: Định luật làm nguội Newton. Đồ thị T(t) = 44 + 28*e^(-kt) và bẫy sai thường gặp. */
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
  function fmt(v) { return String(Math.round(v * 10) / 10).replace('.', ','); }

  var TA = 44, T0 = 72, K = 2 * Math.log(28 / 17);
  function temp(t) { return TA + (T0 - TA) * Math.exp(-K * t); }

  var P = { x: 48, y: 24, w: 294, h: 222 };
  function X(t) { return P.x + (t / 2.0) * P.w; }
  function Y(v) { return P.y + P.h - ((v - 36) / 42) * P.h; }

  function curvePts(t1, t2) {
    var pts = [], m = 20, j;
    for (j = 0; j <= m; j++) {
      var t = t1 + (t2 - t1) * (j / m);
      pts.push([X(t), Y(temp(t))]);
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
        t: ['Giảm đều 11° mỗi 0,5h:', '72 → 61 → 50°F'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          var px = function (t) { return x + 16 + t * (w - 32); }, py = function (v) { return y + h - 18 - ((v - 40) / 36) * (h - 32); };
          L(g, px(0), py(72), px(1), py(50), 'bad', 2.4);
          [[0, 72], [0.5, 61], [1, 50]].forEach(function (q) {
            E('circle', { cx: n(px(q[0])), cy: n(py(q[1])), r: 4.5, style: 'fill:' + COL.bad }, g);
          });
          T(g, px(1) - 6, py(50) + 16, '50,0°F', 'bad', 'end', 14);
        }
      },
      {
        t: ['Chênh lệch giảm theo mũ:', '72 → 61 → 54,3°F'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          var px = function (t) { return x + 16 + t * (w - 32); }, py = function (v) { return y + h - 18 - ((v - 40) / 36) * (h - 32); };
          var pts = [], j;
          for (j = 0; j <= 16; j++) { var t = j / 16; pts.push([px(t), py(temp(t))]); }
          E('path', { d: D(pts), fill: 'none', style: 'stroke:' + COL.ok + ';stroke-width:2.5' }, g);
          [[0, 72], [0.5, 61], [1, temp(1)]].forEach(function (q) {
            E('circle', { cx: n(px(q[0])), cy: n(py(q[1])), r: 4.5, style: 'fill:' + COL.ok }, g);
          });
          T(g, px(1) - 6, py(54.3) - 10, '54,3°F', 'ok', 'end', 14);
        }
      }
    ],
    [
      {
        t: ['Quên Ta (T = 72·e^(-kt)):', 'T(1) = 51,7°F (tụt < 44)'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          var px = function (t) { return x + 14 + (t / 2.2) * (w - 28); }, py = function (v) { return y + h - 14 - ((v - 20) / 58) * (h - 28); };
          L(g, x + 8, py(44), x + w - 8, py(44), 'xs', 1.4, '4 3');
          T(g, x + 12, py(44) - 6, 'Ta=44', 'xs', 'start', 14);
          var k0 = 2 * Math.log(72 / 61), pts = [], j;
          for (j = 0; j <= 18; j++) { var t = 2.2 * j / 18; pts.push([px(t), py(72 * Math.exp(-k0 * t))]); }
          E('path', { d: D(pts), fill: 'none', style: 'stroke:' + COL.bad + ';stroke-width:2.4' }, g);
          T(g, px(2.1), py(26), 'cắt 44!', 'bad', 'end', 14);
        }
      },
      {
        t: ['Luôn cộng Ta = 44:', 'T(1) = 54,3°F (≥ Ta)'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          var px = function (t) { return x + 14 + (t / 2.2) * (w - 28); }, py = function (v) { return y + h - 14 - ((v - 20) / 58) * (h - 28); };
          L(g, x + 8, py(44), x + w - 8, py(44), 'xs', 1.4, '4 3');
          T(g, x + 12, py(44) + 15, 'Ta=44', 'xs', 'start', 14);
          var pts = [], j;
          for (j = 0; j <= 18; j++) { var t = 2.2 * j / 18; pts.push([px(t), py(temp(t))]); }
          E('path', { d: D(pts), fill: 'none', style: 'stroke:' + COL.ok + ';stroke-width:2.5' }, g);
          E('circle', { cx: n(px(1)), cy: n(py(temp(1))), r: 4.5, style: 'fill:' + COL.ok }, g);
          T(g, px(2.1), py(58), '54,3°F', 'ok', 'end', 14);
        }
      }
    ],
    [
      {
        t: ['Lấy tỉ số 61/72:', 'T(1) = 64,1°F (quá cao)'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          var px = function (t) { return x + 18 + t * (w - 36); }, py = function (v) { return y + h - 16 - ((v - 44) / 32) * (h - 32); };
          E('circle', { cx: n(px(0.5)), cy: n(py(61)), r: 4.5, style: 'fill:' + COL.a0 }, g);
          E('circle', { cx: n(px(1)), cy: n(py(64.1)), r: 5.5, style: 'fill:' + COL.bad }, g);
          L(g, px(0.5), py(61), px(1), py(64.1), 'bad', 2.2, '4 3');
          T(g, px(1) - 4, py(64.1) - 10, '64,1°F (>61!)', 'bad', 'end', 14);
        }
      },
      {
        t: ['Tỉ số của (T − Ta):', '17/28 → T(1) = 54,3°F'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          var px = function (t) { return x + 18 + t * (w - 36); }, py = function (v) { return y + h - 16 - ((v - 44) / 32) * (h - 32); };
          E('circle', { cx: n(px(0.5)), cy: n(py(61)), r: 4.5, style: 'fill:' + COL.a0 }, g);
          E('circle', { cx: n(px(1)), cy: n(py(54.3)), r: 5.5, style: 'fill:' + COL.ok }, g);
          L(g, px(0.5), py(61), px(1), py(54.3), 'ok', 2.4);
          T(g, px(1) - 4, py(54.3) + 18, '54,3°F', 'ok', 'end', 14);
        }
      }
    ]
  ];

  var last = null;
  function mk(el, opts) {
    opts = opts || {};
    el.innerHTML = '';
    var svg = E('svg', {
      viewBox: '0 0 360 300', width: '100%', role: 'img', 'class': 'fig-svg',
      'aria-label': 'Đồ thị định luật làm nguội Newton T(t) = 44 + 28e^(-kt)'
    }, el);
    var items = [];
    function G(from, to, sym) {
      var g = E('g', sym ? { 'data-sym': sym } : {}, svg);
      g.style.transition = opts.reduced ? 'none' : 'opacity .4s ease-out';
      items.push([g, from, to == null ? 99 : to]);
      return g;
    }
    function sym(nd, s) { nd.setAttribute('data-sym', s); return nd; }

    // Bước 0: hệ trục và nhiệt độ đầu 72°F
    var g0 = G(0);
    L(g0, P.x, P.y + P.h, P.x + P.w, P.y + P.h, null, 1.6);
    L(g0, P.x, P.y, P.x, P.y + P.h, null, 1.6);
    [0, 0.5, 1, 1.5, 2].forEach(function (t) {
      L(g0, X(t), P.y + P.h, X(t), P.y + P.h + 4, null, 1.2);
      T(g0, X(t), P.y + P.h + 20, fmt(t), 'n', 'middle', 14);
    });
    [44, 60, 72].forEach(function (v) {
      L(g0, P.x - 4, Y(v), P.x, Y(v), null, 1.2);
      T(g0, P.x - 8, Y(v) + 5, String(v), v === 44 ? 'xs' : null, 'end', 14);
    });
    T(g0, P.x + P.w, 291, 't (giờ)', 'n', 'end', 14);
    T(g0, 8, 16, 'T (°F)', null, 'start', 14);
    sym(E('circle', { cx: n(X(0)), cy: n(Y(72)), r: 6, style: 'fill:' + COL.a0 }, g0), 'a0');
    sym(T(g0, X(0) + 10, Y(72) - 8, 'T₀ = 72°F', 'a0', 'start', 14), 'a0');

    // Bước 1: Tiệm cận Ta = 44, chênh lệch đầu ΔT0 = 28, đường dẫn hướng mờ
    var g1 = G(1);
    sym(L(g1, P.x, Y(44), P.x + P.w, Y(44), 'xs', 2.2, '6 4'), 'xs');
    sym(T(g1, P.x + P.w - 2, Y(44) + 19, 'Ta = 44°F (tiệm cận)', 'xs', 'end', 14), 'xs');
    sym(L(g1, X(0) + 6, Y(44), X(0) + 6, Y(72), 'a0', 3.2), 'a0');
    sym(T(g1, X(0) + 13, (Y(44) + Y(72)) / 2 + 5, 'ΔT₀ = 28', 'a0', 'start', 14), 'a0');
    var guide = sym(E('path', {
      d: D(curvePts(0, 2)), fill: 'none',
      style: 'stroke:' + COL.r + ';stroke-width:1.8;stroke-dasharray:4 4;opacity:.45'
    }, g1), 'r');
    guide.setAttribute('data-sym', 'r');

    // Bước 2: Sau 0,5h còn 61°F -> ΔT1 = 17, hệ số 17/28
    var g2 = G(2);
    sym(E('path', {
      d: D(curvePts(0, 0.5)), fill: 'none',
      style: 'stroke:' + COL.r + ';stroke-width:3.2;stroke-linecap:round'
    }, g2), 'r');
    sym(L(g2, X(0.5), Y(44), X(0.5), Y(61), 'r', 2.8), 'r');
    sym(E('circle', { cx: n(X(0.5)), cy: n(Y(61)), r: 5.5, style: 'fill:' + COL.r }, g2), 'r');
    sym(T(g2, X(0.5) + 6, Y(61) - 10, '61°F', 'r', 'start', 14), 'r');
    sym(T(g2, X(0.5) + 6, (Y(44) + Y(61)) / 2 + 5, '17', 'r', 'start', 14), 'r');
    sym(T(g2, X(0.28), Y(69) - 12, '×17/28', 'r', 'middle', 14), 'r');

    // Bước 3: Sau 1h (hai nửa giờ) -> ΔT2 = 10,3, T(1) = 54,3°F
    var g3 = G(3);
    sym(E('path', {
      d: D(curvePts(0.5, 1.0)), fill: 'none',
      style: 'stroke:' + COL.ok + ';stroke-width:3.4;stroke-linecap:round'
    }, g3), 'acc');
    sym(L(g3, X(1.0), Y(44), X(1.0), Y(temp(1.0)), 'acc', 2.8), 'acc');
    sym(E('circle', { cx: n(X(1.0)), cy: n(Y(temp(1.0))), r: 6.5, style: 'fill:' + COL.ok }, g3), 'acc');
    sym(T(g3, X(1.0) + 8, Y(temp(1.0)) - 10, '54,3°F', 'ok', 'start', 15), 'acc');
    sym(T(g3, X(1.0) + 8, (Y(44) + Y(temp(1.0))) / 2 + 5, '10,3', 'ok', 'start', 14), 'acc');
    sym(T(g3, X(0.76), Y(58) - 14, '×17/28', 'r', 'middle', 14), 'r');

    // Bước 4: Đuôi tiệm cận và chốt kết quả
    var g4 = G(4);
    sym(E('path', {
      d: D(curvePts(1.0, 2.0)), fill: 'none',
      style: 'stroke:' + COL.xs + ';stroke-width:2.8;stroke-linecap:round'
    }, g4), 'xs');
    sym(T(g4, P.x + P.w - 4, 42, '28 → 17 → 10,3 · Chọn C', 'ok', 'end', 15), 'acc').setAttribute('font-weight', '700');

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

  return (window.FIG.t30 = {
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
        viewBox: '0 0 360 195', width: '100%', role: 'img', 'class': 'fig-svg',
        'aria-label': 'Tách trà nóng nguội nhanh lúc đầu rồi chậm dần về nhiệt độ phòng'
      }, el);
      // Tách trà bên trái
      E('path', { d: 'M34 86 H110 V142 Q110 158 72 158 Q34 158 34 142 Z', style: 'fill:' + COL.a0 + ';fill-opacity:.22;stroke:currentColor;stroke-width:2.5' }, svg);
      E('path', { d: 'M110 98 Q128 98 128 118 Q128 136 110 136', fill: 'none', style: 'stroke:currentColor;stroke-width:2.5' }, svg);
      E('path', { d: 'M54 74 Q48 56 56 42 M72 74 Q66 54 74 38 M90 74 Q84 56 92 42', fill: 'none', style: 'stroke:' + COL.r + ';stroke-width:2.2;stroke-linecap:round' }, svg);
      T(svg, 72, 126, 'Trà T₀', 'a0', 'middle', 15).setAttribute('font-weight', '700');
      T(svg, 72, 180, 'Phòng Ta (hằng số)', 'xs', 'middle', 14);
      // Đồ thị co chênh lệch bên phải
      var gx = 166, gy = 148, gw = 176, gh = 112;
      L(svg, gx, gy, gx + gw, gy, null, 1.5);
      L(svg, gx, gy - gh, gx, gy, null, 1.5);
      L(svg, gx, gy - 24, gx + gw, gy - 24, 'xs', 1.8, '5 4');
      T(svg, gx + gw, gy - 6, 'Ta', 'xs', 'end', 14);
      var pts = [], j;
      for (j = 0; j <= 18; j++) {
        var u = j / 18;
        pts.push([gx + u * gw, gy - 24 - 84 * Math.exp(-3.1 * u)]);
      }
      E('path', { d: D(pts), fill: 'none', style: 'stroke:' + COL.r + ';stroke-width:2.8' }, svg);
      T(svg, gx + 48, 38, 'nguội nhanh', 'r', 'start', 14);
      T(svg, gx + 104, 106, 'chậm dần', 'xs', 'start', 14);
      T(svg, 254, 180, 'chênh T − Ta co theo e^(−kt)', 'r', 'middle', 14);
    }
  });
})();
