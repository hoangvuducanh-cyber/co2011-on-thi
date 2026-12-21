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
      x: x, y: y, 'font-size': sz || 14, 'text-anchor': anc || 'middle',
      style: 'fill:' + (col || 'currentColor') + HALO
    }, p, s);
  }
  function arrowHead(p, x2, y2, dx, dy, col) {
    var m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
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
  function edgePath(p, d, endX, endY, dx, dy, col, w, dash) {
    E('path', {
      d: d, fill: 'none',
      style: 'stroke:' + (col || 'currentColor') + ';stroke-width:' + (w || 1.8) + (dash ? ';stroke-dasharray:' + dash : '')
    }, p);
    arrowHead(p, endX, endY, dx, dy, col);
  }
  function node(p, x, y, r, label, col, fillOpacity) {
    var g = E('g', {}, p);
    E('circle', { cx: x, cy: y, r: r, style: 'fill:' + (col || COL.q) + ';fill-opacity:' + (fillOpacity || 0.12) + ';stroke:' + (col || COL.q) + ';stroke-width:2.2' }, g);
    T(g, x, y + 5, label, 'currentColor', 'middle', 14);
    return g;
  }
  function pair(el, Lc, Rc) {
    el.innerHTML = '';
    var svg = E('svg', { viewBox: '0 0 340 205', width: '100%', role: 'img', 'aria-label': 'So sánh lỗi sai và cách đúng' }, el);
    [[Lc, 6, 'SAI', COL.bad], [Rc, 176, 'ĐÚNG', COL.ok]].forEach(function (c) {
      T(svg, c[1], 20, c[2], c[3], 'start', 16).setAttribute('font-weight', '700');
      c[0].t.forEach(function (l, i) { T(svg, c[1], 42 + i * 18, l, null, 'start', 14); });
      c[0].draw(svg, c[1], 90, 154, 102);
    });
    E('line', { x1: 170, x2: 170, y1: 8, y2: 198, style: 'stroke:currentColor;opacity:.25' }, svg);
  }

  var TRAPS = [
    [
      {
        t: ['s2 --1/1--> s0:', 'mất chồng lấn 10101'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          T(g, x + w / 2, y + 36, 'vào: 1 0 1 0 1', null, 'middle', 14);
          T(g, x + w / 2, y + 66, 'ra:  0 0 1 0 0', COL.bad, 'middle', 15);
          T(g, x + w / 2, y + 90, 'mất bit 1 cuối', COL.bad, 'middle', 14);
        }
      },
      {
        t: ['s2 --1/1--> s1:', 'giữ hậu tố 1 để nối'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          T(g, x + w / 2, y + 36, 'vào: 1 0 1 0 1', null, 'middle', 14);
          T(g, x + w / 2, y + 66, 'ra:  0 0 1 0 1', COL.ok, 'middle', 15);
          T(g, x + w / 2, y + 90, '2 lần khớp 101', COL.ok, 'middle', 14);
        }
      }
    ],
    [
      {
        t: ['Mealy thêm 0 đầu:', 'ra 6 bit (000101)'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          T(g, x + w / 2, y + 38, 'vào dài 5', null, 'middle', 14);
          T(g, x + w / 2, y + 72, 'ra 6 bit (nhầm Moore)', COL.bad, 'middle', 14);
        }
      },
      {
        t: ['Mealy xuất trên cung:', 'độ dài luôn bằng |w|'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          T(g, x + w / 2, y + 38, 'vào: 5 ký tự', null, 'middle', 14);
          T(g, x + w / 2, y + 72, 'ra: 5 bit (00101)', COL.ok, 'middle', 14);
        }
      }
    ],
    [
      {
        t: ['Moore quên nút đầu q0:', '1011 ra 0010 (thiếu)'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          T(g, x + w / 2, y + 38, 'q1→q2→q3→q1', null, 'middle', 14);
          T(g, x + w / 2, y + 72, '4 bit (thiếu q0)', COL.bad, 'middle', 14);
        }
      },
      {
        t: ['Moore xuất cả q0/0:', 'ra 5 bit = |w| + 1'],
        draw: function (g, x, y, w, h) {
          E('rect', { x: x, y: y, width: w, height: h, rx: 4, fill: 'none', style: 'stroke:currentColor;opacity:.25' }, g);
          T(g, x + w / 2, y + 38, 'q0→q1→q2→q3→q1', null, 'middle', 14);
          T(g, x + w / 2, y + 72, 'ra: 00010 (5 bit)', COL.ok, 'middle', 14);
        }
      }
    ]
  ];

  var S = null;
  window.FIG.t39 = {
    mount: function (el, opts) {
      el.innerHTML = '';
      S = { items: [], red: !!(opts && opts.reduced) };
      var svg = E('svg', {
        viewBox: '0 0 360 452', width: '100%', role: 'img',
        'aria-label': 'Máy Mealy phát hiện 101 chồng lấn và đối chiếu máy Moore'
      }, el);
      S.svg = svg;
      function G(from, to, sym) {
        var g = E('g', sym ? { 'data-sym': sym } : {}, svg);
        g.style.transition = S.red ? 'none' : 'opacity .4s ease-out';
        S.items.push({ g: g, from: from, to: to == null ? 99 : to });
        return g;
      }

      // Băng đầu vào w = 1 0 1 0 1 ở trên cùng
      var w = ['1', '0', '1', '0', '1'], out = ['0', '0', '1', '0', '1'];
      var g0 = G(0);
      T(g0, 14, 30, 'vào:', null, 'start', 14);
      T(g0, 14, 62, 'ra:', null, 'start', 14);
      w.forEach(function (ch, k) {
        var bx = 66 + k * 54;
        E('rect', { x: bx, y: 12, width: 42, height: 26, rx: 5, fill: 'none', 'data-sym': 'sym', style: 'stroke:' + COL.s + ';stroke-width:1.6' }, g0);
        T(g0, bx + 21, 30, ch, COL.s, 'middle', 14);
        E('rect', { x: bx, y: 44, width: 42, height: 26, rx: 5, fill: 'none', style: 'stroke:currentColor;opacity:.35;stroke-width:1.4' }, g0);
      });

      // Sơ đồ máy Mealy 3 trạng thái: s0=(74,176), s1=(184,176), s2=(294,176)
      edgePath(g0, 'M22 176 L49 176', 51, 176, 1, 0, 'currentColor', 1.8);
      node(g0, 74, 176, 22, 's0', COL.q, 0.08);
      node(g0, 184, 176, 22, 's1', COL.q, 0.08);
      node(g0, 294, 176, 22, 's2', COL.q, 0.08);
      // Tự lặp s0 (0/0), s1 (1/0)
      edgePath(g0, 'M62 156 C52 122 96 122 86 155', 86, 155, -0.3, 1, 'currentColor', 1.6);
      T(g0, 74, 122, '0/0', null, 'middle', 14);
      edgePath(g0, 'M172 156 C162 122 206 122 196 155', 196, 155, -0.3, 1, 'currentColor', 1.6);
      T(g0, 184, 122, '1/0', null, 'middle', 14);
      // s0 -> s1 (1/0), s1 -> s2 (0/0), s2 -> s1 (1/1), s2 -> s0 (0/0)
      edgePath(g0, 'M96 176 L159 176', 161, 176, 1, 0, 'currentColor', 1.7);
      T(g0, 129, 166, '1/0', null, 'middle', 14);
      edgePath(g0, 'M203 163 Q239 138 275 163', 276, 163, 0.8, 0.5, 'currentColor', 1.7);
      T(g0, 239, 142, '0/0', null, 'middle', 14);
      edgePath(g0, 'M275 189 Q239 214 203 189', 202, 189, -0.8, -0.5, 'currentColor', 1.7);
      T(g0, 239, 218, '1/1', null, 'middle', 14);
      edgePath(g0, 'M284 196 Q184 264 85 197', 84, 196, -0.7, -0.6, 'currentColor', 1.6);
      T(g0, 184, 248, '0/0', null, 'middle', 14);

      // Bước 1: Bắt đầu tại s0, đầu ra rỗng
      var g1 = G(1, 2, 'q');
      E('circle', { cx: 74, cy: 176, r: 26, fill: 'none', style: 'stroke:' + COL.q + ';stroke-width:3' }, g1);
      T(g1, 180, 276, 'Đứng tại s0, chưa đọc: đầu ra rỗng (0 bit)', COL.q, 'middle', 14);

      // Bước 2: Đọc '1' rồi '0' (s0 -> s1 -> s2), xuất 00
      var g2 = G(2, 99, 'sym');
      edgePath(g2, 'M96 176 L159 176', 161, 176, 1, 0, COL.s, 3);
      edgePath(g2, 'M203 163 Q239 138 275 163', 276, 163, 0.8, 0.5, COL.s, 3);
      [0, 1].forEach(function (k) {
        var bx = 66 + k * 54;
        T(g2, bx + 21, 62, out[k], 'currentColor', 'middle', 15);
      });
      var g2m = G(2, 3, 'q');
      E('circle', { cx: 294, cy: 176, r: 26, fill: 'none', style: 'stroke:' + COL.q + ';stroke-width:3' }, g2m);
      T(g2m, 180, 276, 'Đọc 1, 0 tới s2: xuất 00', COL.s, 'middle', 14);

      // Bước 3: Đọc '1' tại s2 -> 1/1 về s1, xuất '1' -> 001
      var g3 = G(3, 99, 'acc');
      edgePath(g3, 'M275 189 Q239 214 203 189', 202, 189, -0.8, -0.5, COL.ok, 3.2);
      T(g3, 239, 218, '1/1', COL.ok, 'middle', 15);
      E('rect', { x: 66 + 2 * 54, y: 44, width: 42, height: 26, rx: 5, style: 'fill:' + COL.ok + ';fill-opacity:.2;stroke:' + COL.ok + ';stroke-width:2' }, g3);
      T(g3, 66 + 2 * 54 + 21, 62, '1', COL.ok, 'middle', 15);
      var g3m = G(3, 4, 'q');
      E('circle', { cx: 184, cy: 176, r: 26, fill: 'none', style: 'stroke:' + COL.ok + ';stroke-width:3' }, g3m);
      T(g3m, 180, 276, 'Khớp 101 tại s2! Xuất 1 và quay về s1', COL.ok, 'middle', 14);

      // Bước 4: Đọc tiếp '0', '1' -> s1 -> s2 -> s1, chốt 00101 (5 bit)
      var g4 = G(4, 99, 'acc');
      T(g4, 66 + 3 * 54 + 21, 62, '0', 'currentColor', 'middle', 15);
      E('rect', { x: 66 + 4 * 54, y: 44, width: 42, height: 26, rx: 5, style: 'fill:' + COL.ok + ';fill-opacity:.2;stroke:' + COL.ok + ';stroke-width:2' }, g4);
      T(g4, 66 + 4 * 54 + 21, 62, '1', COL.ok, 'middle', 15);
      T(g4, 180, 276, 'Chồng lấn lần 2: Mealy ra 00101 (5 bit = |w|)', COL.ok, 'middle', 14);

      // Bước 5: Đối chiếu máy Moore 4 trạng thái q0/0, q1/0, q2/0, q3/1
      var g5 = G(5, 99, 'b');
      E('rect', { x: 10, y: 294, width: 340, height: 148, rx: 8, fill: 'none', style: 'stroke:' + COL.b + ';stroke-width:1.6' }, g5);
      T(g5, 180, 316, 'Đối chiếu máy Moore 4 nút (tách s1 thành q1/0, q3/1)', COL.b, 'middle', 14);
      var mpos = [[54, 358, 'q0/0', false], [138, 358, 'q1/0', false], [222, 358, 'q2/0', false], [306, 358, 'q3/1', true]];
      mpos.forEach(function (mp, idx) {
        node(g5, mp[0], mp[1], 21, mp[2], mp[3] ? COL.ok : COL.b, mp[3] ? 0.22 : 0.1);
        if (idx < 3) edgePath(g5, 'M' + (mp[0] + 22) + ' 358 L' + (mpos[idx + 1][0] - 24) + ' 358', mpos[idx + 1][0] - 22, 358, 1, 0, COL.b, 1.8);
      });
      T(g5, 96, 348, '1', COL.b, 'middle', 14);
      T(g5, 180, 348, '0', COL.b, 'middle', 14);
      T(g5, 264, 348, '1', COL.ok, 'middle', 14);
      edgePath(g5, 'M292 376 Q264 398 236 377', 235, 376, -0.7, -0.5, COL.b, 1.5, '4 3');
      T(g5, 264, 400, '0', COL.b, 'middle', 14);
      T(g5, 180, 428, 'ra Moore: 0 0 0 1 0 1  (6 bit = |w| + 1)', COL.b, 'middle', 14);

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
      var svg = E('svg', { viewBox: '0 0 360 190', width: '100%', role: 'img', 'aria-label': 'Mealy như máy bán nước và Moore như đèn tầng' }, el);
      E('rect', { x: 10, y: 18, width: 162, height: 118, rx: 8, fill: 'none', style: 'stroke:' + COL.ok + ';stroke-width:2' }, svg);
      T(svg, 91, 42, 'Mealy (trên cung)', COL.ok, 'middle', 14);
      T(svg, 91, 72, 'Bấm nút → rớt lon', null, 'middle', 14);
      T(svg, 91, 100, 'Không bấm: rỗng', null, 'middle', 14);
      T(svg, 91, 124, 'Dài đúng |w|', COL.ok, 'middle', 14);

      E('rect', { x: 188, y: 18, width: 162, height: 118, rx: 8, fill: 'none', style: 'stroke:' + COL.b + ';stroke-width:2' }, svg);
      T(svg, 269, 42, 'Moore (trên nút)', COL.b, 'middle', 14);
      T(svg, 269, 72, 'Đèn hiện theo tầng', null, 'middle', 14);
      T(svg, 269, 100, 'Đứng sẵn: hiện 0', null, 'middle', 14);
      T(svg, 269, 124, 'Dài |w| + 1', COL.b, 'middle', 14);

      T(svg, 180, 168, 'Cả hai giải cùng bài toán nhưng Moore thêm 1 bit đầu', COL.q, 'middle', 14);
    }
  };
})();
