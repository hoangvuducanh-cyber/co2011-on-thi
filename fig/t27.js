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
  function miniSeq(g, x, y, w, h, seq, col) {
    var lo = Math.min.apply(null, seq.concat([0])), hi = Math.max.apply(null, seq.concat([0]));
    if (hi === lo) { hi += 1; lo -= 1; }
    var pd = (hi - lo) * 0.14; lo -= pd; hi += pd;
    function px(i) { return x + i * w / (seq.length - 1); }
    function py(v) { return y + h - (v - lo) / (hi - lo) * h; }
    E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
    L(g, x, py(0), x + w, py(0), 'currentColor', 1, '3 3').style.opacity = 0.35;
    poly(g, seq.map(function (v, i) { return [px(i), py(v)]; }), col, 2);
    seq.forEach(function (v, i) { E('circle', { cx: px(i).toFixed(1), cy: py(v).toFixed(1), r: 3.5, style: 'fill:' + col }, g); });
  }
  function pair(el, Lc, Rc) {
    el.innerHTML = '';
    var svg = E('svg', { viewBox: '0 0 340 220', width: '100%', role: 'img', 'aria-label': 'So sánh lỗi sai và cách đúng' }, el);
    [[Lc, 6, 'SAI', COL.bad], [Rc, 176, 'ĐÚNG', COL.ok]].forEach(function (c) {
      T(svg, c[1], 20, c[2], c[3], 'start', 16).setAttribute('font-weight', '700');
      c[0].t.forEach(function (l, i) { T(svg, c[1], 42 + i * 18, l, null, 'start', 14); });
      c[0].draw(svg, c[1], 92, 154, 114);
    });
    L(svg, 170, 8, 170, 212, 'currentColor', 1.2).style.opacity = 0.25;
  }

  var TRAPS = [
    [
      {
        t: ['Giữ dấu: λ²+5λ−6=0', 'λ=1, −6 (a₂=−14?)'],
        draw: function (g, x, y, w, h) { miniSeq(g, x, y, w, h, [1, 4, -14, 94], COL.bad); }
      },
      {
        t: ['Đổi vế: λ²−5λ+6=0', 'λ=2, 3 (a₂=14)'],
        draw: function (g, x, y, w, h) { miniSeq(g, x, y, w, h, [1, 4, 14, 46], COL.ok); }
      }
    ],
    [
      {
        t: ['Nghiệm kép thiếu n:', 'C·2ⁿ không khớp a₀,a₁'],
        draw: function (g, x, y, w, h) { miniSeq(g, x, y, w, h, [1, 2, 4, 8], COL.bad); }
      },
      {
        t: ['Nhân thêm n:', '(1+2n)·2ⁿ khớp 1,6,20'],
        draw: function (g, x, y, w, h) { miniSeq(g, x, y, w, h, [1, 6, 20, 56], COL.ok); }
      }
    ],
    [
      {
        t: ['Lấy a₁,a₂ thay n=0,1:', '−2·2ⁿ+6·3ⁿ (a₀=4!)'],
        draw: function (g, x, y, w, h) { miniSeq(g, x, y, w, h, [4, 14, 46, 146], COL.bad); }
      },
      {
        t: ['Thay đúng n=1, n=2:', '2·3ⁿ−2ⁿ (a₀=1, a₁=4)'],
        draw: function (g, x, y, w, h) { miniSeq(g, x, y, w, h, [1, 4, 14, 46], COL.ok); }
      }
    ]
  ];

  var S = null;
  window.FIG.t27 = {
    mount: function (el, opts) {
      el.innerHTML = '';
      S = { items: [], red: !!(opts && opts.reduced) };
      var svg = E('svg', {
        viewBox: '0 0 360 468', width: '100%', role: 'img',
        'aria-label': 'Phương trình đặc trưng và nghiệm sai phân bậc 2'
      }, el);
      S.svg = svg;
      function G(from, to, sym) {
        var g = E('g', sym ? { 'data-sym': sym } : {}, svg);
        g.style.transition = S.red ? 'none' : 'opacity .4s ease-out';
        S.items.push({ g: g, from: from, to: to == null ? 99 : to });
        return g;
      }

      // Khung trên: Parabol P(λ) = λ² - 5λ + 6 (x: 42..338, y: 24..148)
      var px0 = 42, pw = 296, py0 = 114;
      function LX(lam) { return px0 + (lam / 4.2) * pw; }
      function LY(val) { return py0 - val * 14; }

      var g0 = G(0);
      L(g0, px0, py0, px0 + pw, py0, 'currentColor', 1.4).style.opacity = 0.5;
      L(g0, px0, 22, px0, 152, 'currentColor', 1.4).style.opacity = 0.5;
      var curve = [], lam;
      for (lam = 0.2; lam <= 4.15; lam += 0.1) curve.push([LX(lam), LY(lam * lam - 5 * lam + 6)]);
      poly(g0, curve, 'currentColor', 2.4);
      T(g0, px0 + 6, 22, 'P(λ) = λ² − 5λ + 6', null, 'start', 15);
      T(g0, px0 + pw, py0 + 18, 'λ', null, 'end', 14);
      [0, 1, 2, 3, 4].forEach(function (k) {
        L(g0, LX(k), py0 - 3, LX(k), py0 + 3, 'currentColor', 1.2).style.opacity = 0.5;
        T(g0, LX(k), py0 + 18, String(k), null, 'middle', 14);
      });

      // Bước 1: Hai nghiệm đặc trưng λ1 = 2, λ2 = 3
      var g1 = G(1, 99, 'r');
      [2, 3].forEach(function (r, idx) {
        E('circle', { cx: LX(r), cy: py0, r: 6, style: 'fill:' + COL.r }, g1);
        T(g1, LX(r) + (idx === 0 ? -12 : 12), py0 - 12, 'λ' + (idx + 1) + '=' + r, COL.r, idx === 0 ? 'end' : 'start', 15);
      });
      T(g1, 336, 44, 'Δ = 1 > 0: 2 nghiệm', COL.r, 'end', 14);

      // Khung giữa: Giá trị a_n = 2·3^n - 2^n (n = 0..3)
      var bx0 = 42, by0 = 312, bw = 296, bh = 122;
      function BX(n) { return bx0 + 36 + n * 74; }
      function BY(v) { return by0 - (v / 50) * bh; }

      var g2 = G(2, 99, 'q');
      L(g2, bx0, by0, bx0 + bw, by0, 'currentColor', 1.4).style.opacity = 0.5;
      L(g2, bx0, by0 - bh - 6, bx0, by0, 'currentColor', 1.4).style.opacity = 0.5;
      T(g2, bx0 + 8, 184, 'Tổ hợp mũ: c₁·2ⁿ + c₂·3ⁿ', COL.q, 'start', 15);
      // Đường nét đứt 2^n và 2*3^n
      var p2 = [], p3 = [], n;
      for (n = 0; n <= 3; n += 0.25) {
        p2.push([BX(n), BY(Math.pow(2, n))]);
        p3.push([BX(n), BY(2 * Math.pow(3, n))]);
      }
      poly(g2, p2, COL.r, 1.8, '4 3');
      poly(g2, p3, COL.q, 2, '5 3');
      T(g2, BX(3) + 6, BY(8) + 4, '2ⁿ', COL.r, 'start', 14);
      T(g2, BX(2.7), BY(40) - 6, '2·3ⁿ', COL.q, 'end', 14);
      [0, 1, 2, 3].forEach(function (k) { T(g2, BX(k), by0 + 18, 'n=' + k, null, 'middle', 14); });

      // Bước 3: Điều kiện đầu a0 = 1, a1 = 4
      var g3 = G(3, 99, 'a0');
      [[0, 1], [1, 4]].forEach(function (p) {
        var x = BX(p[0]), y = BY(p[1]);
        L(g3, x, by0, x, y, COL.a0, 10);
        E('circle', { cx: x, cy: y, r: 5, style: 'fill:' + COL.a0 }, g3);
        T(g3, x, y - 10, 'a' + (p[0] === 0 ? '₀' : '₁') + '=' + p[1], COL.a0, 'middle', 14);
      });
      T(g3, 336, 206, 'c₁=−1, c₂=2', COL.a0, 'end', 15);

      // Bước 4: Khớp a2 = 14, a3 = 46
      var g4 = G(4, 99, 'acc');
      [[2, 14], [3, 46]].forEach(function (p) {
        var x = BX(p[0]), y = BY(p[1]);
        L(g4, x, by0, x, y, COL.ok, 10);
        E('circle', { cx: x, cy: y, r: 5, style: 'fill:' + COL.ok }, g4);
        T(g4, x, y - 10, 'a' + (p[0] === 2 ? '₂' : '₃') + '=' + p[1], COL.ok, 'middle', 14);
      });
      T(g4, 188, 348, 'aₙ = 2·3ⁿ − 2ⁿ', COL.ok, 'middle', 15);

      // Bước 5: 3 trường hợp nghiệm Δ > 0, Δ = 0, Δ < 0
      var g5 = G(5, 99, 'n');
      var cards = [
        { x: 10, tit: 'Δ>0 (2,3)', seq: [1, 4, 14, 46], col: COL.ok },
        { x: 126, tit: 'Δ=0 (×n)', seq: [1, 6, 20, 56], col: COL.n },
        { x: 242, tit: 'Δ<0 (1±i)', seq: [1, 1, 0, -2, -4], col: COL.q }
      ];
      cards.forEach(function (c) {
        T(g5, c.x + 54, 376, c.tit, c.col, 'middle', 14);
        miniSeq(g5, c.x, 384, 108, 74, c.seq, c.col);
      });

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
      var svg = E('svg', { viewBox: '0 0 360 190', width: '100%', role: 'img', 'aria-label': 'Hai thế hệ trước ghép nhịp thành thế hệ sau' }, el);
      [[10, 'aₙ₋₂', COL.a0], [10, 'aₙ₋₁', COL.a0], [140, 'Đa thức λ', COL.r], [262, 'Tổng 2 nhịp', COL.ok]].forEach(function (b, idx) {
        var y = idx === 0 ? 18 : idx === 1 ? 84 : 50;
        var w = idx < 2 ? 78 : 88;
        E('rect', { x: b[0], y: y, width: w, height: 42, rx: 8, fill: 'none', style: 'stroke:' + b[2] + ';stroke-width:2' }, svg);
        T(svg, b[0] + w / 2, y + 26, b[1], b[2], 'middle', 14);
      });
      L(svg, 90, 39, 138, 68, 'currentColor', 2);
      L(svg, 90, 105, 138, 76, 'currentColor', 2);
      L(svg, 230, 71, 260, 71, 'currentColor', 2);
      T(svg, 180, 152, 'Δ>0: hai nhịp mũ | Δ=0: nhân n | Δ<0: quay', COL.q, 'middle', 14);
      T(svg, 180, 174, 'Nhịp lớn hơn quyết định tốc độ về lâu dài', COL.ok, 'middle', 14);
    }
  };
})();
