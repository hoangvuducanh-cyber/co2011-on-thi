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
  function arr(p, x1, y1, x2, y2, col, w, dash) {
    L(p, x1, y1, x2, y2, col, w || 2, dash);
    var dx = x2 - x1, dy = y2 - y1, m = Math.hypot(dx, dy) || 1;
    dx /= m; dy /= m;
    var h = 7;
    E('polygon', {
      points: [
        [x2, y2],
        [x2 - dx * h - dy * h * 0.45, y2 - dy * h + dx * h * 0.45],
        [x2 - dx * h + dy * h * 0.45, y2 - dy * h - dx * h * 0.45]
      ].map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '),
      style: 'fill:' + (col || 'currentColor')
    }, p);
  }
  function pair(el, Lc, Rc) {
    el.innerHTML = '';
    var svg = E('svg', { viewBox: '0 0 340 215', width: '100%', role: 'img', 'aria-label': 'So sánh sai và đúng' }, el);
    [[Lc, 6, 'SAI', COL.bad], [Rc, 176, 'ĐÚNG', COL.ok]].forEach(function (c) {
      T(svg, c[1], 20, c[2], c[3], 'start', 16).setAttribute('font-weight', '700');
      c[0].t.forEach(function (l, i) { T(svg, c[1], 42 + i * 18, l, null, 'start', 14); });
      c[0].draw(svg, c[1], 92, 154, 112);
    });
    L(svg, 170, 8, 170, 208, 'currentColor', 1.2).style.opacity = 0.25;
  }

  var A = [[1.1, 0.4], [0.2, 0.9]];
  function mul(v) { return [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]]; }
  var SEQ = [[30, 0]];
  for (var k = 0; k < 5; k++) SEQ.push(mul(SEQ[k]));

  var TRAPS = [
    [
      {
        t: ['Lấy đường chéo:', '1,1 và 0,9 (sai!)'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          T(g, x + w / 2, y + 40, 'λ = 1,1 ?', COL.bad, 'middle', 15);
          T(g, x + w / 2, y + 72, '1,1ⁿ tăng quá chậm', COL.bad, 'middle', 14);
        }
      },
      {
        t: ['Giải det(A−λI)=0:', 'λ₁=1,3 và λ₂=0,7'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          T(g, x + w / 2, y + 40, 'λ₁ = 1,3', COL.ok, 'middle', 15);
          T(g, x + w / 2, y + 72, 'tr=2,0 | det=0,91', COL.ok, 'middle', 14);
        }
      }
    ],
    [
      {
        t: ['Thấy λ₂=0,7 < 1:', 'nghĩ hệ đứng yên'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          arr(g, x + 20, y + 84, x + 80, y + 54, COL.bad, 2);
          E('circle', { cx: x + 82, cy: y + 53, r: 4, style: 'fill:' + COL.bad }, g);
          T(g, x + 88, y + 46, 'dừng?', COL.bad, 'start', 14);
        }
      },
      {
        t: ['λ₁=1,3 > 1 kéo ra', 'vô hạn theo v₁'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          arr(g, x + 16, y + 92, x + 138, y + 26, COL.ok, 2.5);
          T(g, x + 20, y + 32, '1,3ⁿ → ∞', COL.ok, 'start', 14);
        }
      }
    ],
    [
      {
        t: ['Sai dấu vết tr(A):', 'λ² + 2λ + 0,91 = 0'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          T(g, x + w / 2, y + 44, 'λ = −1,3 (âm!)', COL.bad, 'middle', 14);
          T(g, x + w / 2, y + 76, 'đổi dấu liên tục', COL.bad, 'middle', 14);
        }
      },
      {
        t: ['Đúng: trừ tr(A):', 'λ² − 2λ + 0,91 = 0'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          T(g, x + w / 2, y + 44, 'λ₁=1,3; λ₂=0,7', COL.ok, 'middle', 14);
          T(g, x + w / 2, y + 76, 'cùng dấu dương', COL.ok, 'middle', 14);
        }
      }
    ]
  ];

  var S = null;
  window.FIG.t28 = {
    mount: function (el, opts) {
      el.innerHTML = '';
      S = { items: [], red: !!(opts && opts.reduced) };
      var svg = E('svg', {
        viewBox: '0 0 360 440', width: '100%', role: 'img',
        'aria-label': 'Quỹ đạo hệ sai phân 2 chiều áp sát tia vector riêng trội'
      }, el);
      S.svg = svg;
      function G(from, to, sym) {
        var g = E('g', sym ? { 'data-sym': sym } : {}, svg);
        g.style.transition = S.red ? 'none' : 'opacity .4s ease-out';
        S.items.push({ g: g, from: from, to: to == null ? 99 : to });
        return g;
      }

      // Hệ tọa độ (x, y) cho x in [0, 80], y in [-15, 45]
      var ox = 40, oy = 250, sx = 3.8, sy = 4.2;
      function X(vx) { return ox + vx * sx; }
      function Y(vy) { return oy - vy * sy; }

      var g0 = G(0);
      L(g0, ox, oy, 344, oy, 'currentColor', 1.4).style.opacity = 0.5;
      L(g0, ox, 32, ox, 320, 'currentColor', 1.4).style.opacity = 0.5;
      T(g0, 344, oy + 18, 'xₙ', null, 'end', 14);
      T(g0, ox - 8, 28, 'yₙ', null, 'end', 14);
      T(g0, 180, 22, 'Xₙ₊₁ = A·Xₙ trên mặt phẳng pha', null, 'middle', 15);
      [20, 40, 60].forEach(function (v) {
        L(g0, X(v), oy - 3, X(v), oy + 3, 'currentColor', 1.2).style.opacity = 0.45;
        T(g0, X(v), oy + 18, String(v), null, 'middle', 14);
      });
      [20, 40].forEach(function (v) {
        L(g0, ox - 3, Y(v), ox + 3, Y(v), 'currentColor', 1.2).style.opacity = 0.45;
        T(g0, ox - 8, Y(v) + 5, String(v), null, 'end', 14);
      });

      // Bước 1: Đặc trưng & vết, định thức
      var g1 = G(1, 99, 'r');
      E('rect', { x: 46, y: 38, width: 294, height: 34, rx: 6, fill: 'none', style: 'stroke:' + COL.r + ';stroke-width:1.5' }, g1);
      T(g1, 193, 60, 'λ² − 2λ + 0,91 = 0  (tr=2, det=0,91)', COL.r, 'middle', 14);

      // Bước 2: Hai trị riêng λ1 = 1,3 và λ2 = 0,7
      var g2 = G(2, 99, 'b');
      T(g2, 50, 92, 'λ₁ = 1,3 (trội, phóng to)', COL.r, 'start', 14);
      T(g2, 50, 112, 'λ₂ = 0,7 (thu nhỏ dần)', COL.b, 'start', 14);

      // Bước 3: Hai tia vector riêng v1 = (2, 1) và v2 = (1, -1)
      var g3 = G(3, 99, 'q');
      L(g3, X(0), Y(0), X(78), Y(39), COL.q, 2, '6 4');
      T(g3, X(76), Y(39) - 10, 'tia v₁=(2;1)', COL.q, 'end', 14);
      L(g3, X(0), Y(0), X(18), Y(-18), COL.b, 2, '4 4');
      T(g3, X(20), Y(-14), 'tia v₂=(1;−1)', COL.b, 'start', 14);

      // Bước 4: Phân tích X0 = (30, 0) = 10 v1 + 10 v2
      var g4 = G(4, 99, 'a0');
      arr(g4, X(0), Y(0), X(20), Y(10), COL.q, 2.2);
      arr(g4, X(20), Y(10), X(30), Y(0), COL.b, 2.2, '4 2');
      E('circle', { cx: X(30), cy: Y(0), r: 6, style: 'fill:' + COL.a0 }, g4);
      T(g4, X(30) + 8, Y(0) + 18, 'X₀=(30;0)', COL.a0, 'start', 14);
      T(g4, X(10) - 4, Y(5) - 8, '10v₁', COL.q, 'end', 14);
      T(g4, X(26) + 8, Y(5) - 4, '10v₂', COL.b, 'start', 14);

      // Bước 5: Quỹ đạo X_0 -> X_5 áp sát tia v_1 và thanh kết luận
      var g5 = G(5, 99, 'acc');
      var pts = SEQ.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ');
      E('polyline', { points: pts, fill: 'none', style: 'stroke:' + COL.ok + ';stroke-width:2.6' }, g5);
      SEQ.forEach(function (p, idx) {
        if (idx === 0) return;
        E('circle', { cx: X(p[0]).toFixed(1), cy: Y(p[1]).toFixed(1), r: 4.5, style: 'fill:' + COL.ok }, g5);
        if (idx === 1 || idx === 3 || idx === 5) {
          T(g5, X(p[0]) + (idx === 5 ? -4 : 6), Y(p[1]) + (idx === 5 ? -10 : 16), 'X' + '₀₁₂₃₄₅'[idx], COL.ok, idx === 5 ? 'end' : 'start', 14);
        }
      });
      E('rect', { x: 16, y: 342, width: 328, height: 84, rx: 8, fill: 'none', style: 'stroke:' + COL.ok + ';stroke-width:1.8' }, g5);
      T(g5, 180, 368, 'n lớn: thành phần 0,7ⁿ tắt, còn 1,3ⁿ·v₁', COL.ok, 'middle', 14);
      T(g5, 180, 392, 'Tốc độ tiến tới 1,3 (+30%/kỳ)', COL.r, 'middle', 14);
      T(g5, 180, 414, 'Tỉ lệ dài hạn xₙ : yₙ → 2 : 1', COL.q, 'middle', 14);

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
      var svg = E('svg', { viewBox: '0 0 360 190', width: '100%', role: 'img', 'aria-label': 'Hai đoàn tàu chạy theo hai trị riêng' }, el);
      T(svg, 180, 22, 'X₀ chia hành khách lên hai đoàn tàu riêng', null, 'middle', 14);
      arr(svg, 30, 74, 326, 42, COL.ok, 3);
      T(svg, 178, 46, 'Tàu v₁: tốc độ λ₁ = 1,3 (tăng nhanh)', COL.ok, 'middle', 14);
      arr(svg, 30, 120, 150, 120, COL.b, 2, '5 3');
      T(svg, 162, 125, 'Tàu v₂: tốc độ λ₂ = 0,7 (tụt lại)', COL.b, 'start', 14);
      T(svg, 180, 168, 'Sau nhiều bước, mọi người chủ yếu ở hướng v₁', COL.q, 'middle', 14);
    }
  };
})();
