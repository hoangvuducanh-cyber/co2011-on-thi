/* t02: lập sai phân 1 chiều từ hệ 2 nhóm (khỏe H, nhiễm I). Người chuyển phòng + thanh tỉ lệ.
   mount(el,opts) trả instance {step,hl}; step/hl cấp module trỏ vào instance mount gần nhất.
   Class do khung trang cung cấp: .off (ẩn), .is-hl, .has-hl. */
var FIG = window.FIG = window.FIG || {};
FIG.t02 = (function () {
  var NS = 'http://www.w3.org/2000/svg';
  var H0 = 10, I0 = 4, N = H0 + I0, P = I0 / N, W = 340, X0 = 10;
  function E(tag, a, p, t) {
    var e = document.createElementNS(NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    if (t != null) e.textContent = t;
    if (p) p.appendChild(e);
    return e;
  }
  function T(p, x, y, s, a) {
    var t = E('text', Object.assign({ x: x, y: y }, a || {}), p), parts = s.split(/_(\{[^}]*\}|\w)/), down = false;
    parts.forEach(function (q, i) {
      if (i % 2) { E('tspan', { dy: 4, 'font-size': 15 }, t, q.replace(/[{}]/g, '')); down = true; }
      else if (q) { E('tspan', down ? { dy: -4 } : {}, t, q); down = false; }
    });
    return t;
  }
  var ST = function (c, w, extra) { return 'fill:none;stroke:var(--' + c + ');stroke-width:' + (w || 3) + ';stroke-linecap:round;stroke-linejoin:round;' + (extra || ''); };
  var FILL = function (c, o) { return 'fill:var(--' + c + ');' + (o ? 'fill-opacity:' + o + ';' : ''); };
  var BX = { H: 6, I: 218, y: 30, w: 136, h: 120 };
  // vị trí ô chấm
  function slot(box, i, cols) {
    return { x: BX[box] + (box === 'H' ? 22 : 30) + (i % cols) * (box === 'H' ? 23 : 38), y: 92 + Math.floor(i / cols) * 30 };
  }
  function slotH(i) { return slot('H', i, 5); }
  function slotI(i) { return slot('I', i, 3); }

  // vẽ hai phòng, trả về tham chiếu. mode 'vivon': nhãn phòng
  function rooms(svg, mode) {
    var r = { dots: [] };
    ['H', 'I'].forEach(function (b) {
      E('rect', { x: BX[b], y: BX.y, width: BX.w, height: BX.h, rx: 12, 'data-sym': 'q', style: 'fill:var(--c-q);fill-opacity:.08;stroke:var(--c-q);stroke-width:2.5' }, svg);
    });
    r.tH = E('text', { x: BX.H + 68, y: 54, 'text-anchor': 'middle', 'font-size': 17, 'data-sym': 'q', style: 'fill:var(--c-q);font-weight:800' }, svg, mode ? 'Phòng H' : 'Khỏe H = 10');
    r.tI = E('text', { x: BX.I + 68, y: 54, 'text-anchor': 'middle', 'font-size': 17, 'data-sym': 'q', style: 'fill:var(--c-q);font-weight:800' }, svg, mode ? 'Phòng I' : 'Nhiễm I = 4');
    var i, c;
    for (i = 0; i < H0; i++) {
      c = slotH(i);
      r.dots.push(E('circle', { cx: c.x, cy: c.y, r: 8, 'data-sym': 'q', style: 'fill:var(--c-q);fill-opacity:.38' }, svg));
    }
    for (i = 0; i < I0; i++) {
      c = slotI(i);
      r.dots.push(E('circle', { cx: c.x, cy: c.y, r: 8, 'data-sym': 'q', style: 'fill:var(--c-q)' }, svg));
    }
    // dots[8], dots[9]: rời H; dots[13]: rời I. Điểm đến:
    var h1 = slotI(3), h2 = slotI(4), i1 = slotH(8);
    r.mv = [
      { n: r.dots[8], dx: h1.x - slotH(8).x, dy: h1.y - slotH(8).y },
      { n: r.dots[9], dx: h2.x - slotH(9).x, dy: h2.y - slotH(9).y },
      { n: r.dots[13], dx: i1.x - slotI(3).x, dy: i1.y - slotI(3).y }
    ];
    // mũi tên giữa hai phòng
    r.ar = E('g', {}, svg);
    var a1 = E('g', { 'data-sym': 'b' }, r.ar);
    E('path', { d: 'M148 82H210M202 73l10 9l-10 9', style: ST('c-b', 4) }, a1);
    E('text', { x: 180, y: 66, 'text-anchor': 'middle', 'font-size': 17, style: 'fill:var(--c-b);font-weight:800' }, a1, '20%');
    var a2 = E('g', { 'data-sym': 'q' }, r.ar);
    E('path', { d: 'M212 122H150M158 113l-10 9l10 9', style: ST('c-q', 4) }, a2);
    E('text', { x: 180, y: 150, 'text-anchor': 'middle', 'font-size': 17, style: 'fill:var(--c-q);font-weight:800' }, a2, '25%');
    r.st = E('g', {}, svg);
    E('text', { x: BX.H + 68, y: 176, 'text-anchor': 'middle', 'font-size': 16, style: 'fill:var(--ink2);font-weight:600' }, r.st, 'ở lại 80%');
    E('text', { x: BX.I + 68, y: 176, 'text-anchor': 'middle', 'font-size': 16, 'data-sym': 'r', style: 'fill:var(--c-r);font-weight:800' }, r.st, 'ở lại 75%');
    return r;
  }

  function mk(el, opts) {
    var red = function () { return opts && opts.reduced; };
    el.textContent = '';
    var svg = E('svg', { viewBox: '0 0 360 392', width: '100%', role: 'img', 'class': 'fig-svg',
      'aria-label': 'Hai nhóm khỏe và nhiễm đổi người cho nhau, thanh tỉ lệ P của tháng n và tháng n+1' }, el);
    var rm = rooms(svg), raf = 0, cur = -1;
    function on(n, v) { n.classList.toggle('off', !v); }
    function tween(ms, fn) {
      cancelAnimationFrame(raf);
      if (red()) { fn(1); return; }
      var t0 = performance.now();
      (function f(t) { var u = Math.min(1, (t - t0) / ms); fn(1 - Math.pow(1 - u, 3)); if (u < 1) raf = requestAnimationFrame(f); })(t0);
    }
    // ---- thanh 1: N chia H | I
    var b1 = E('g', { 'class': 'off' }, svg);
    T(b1, X0, 232, 'tháng n: N = 14', { 'font-size': 16, style: 'fill:var(--ink2);font-weight:700' });
    E('rect', { x: X0, y: 242, width: W * (1 - P), height: 32, 'data-sym': 'q', style: FILL('c-q', 0.38) }, b1);
    E('rect', { x: X0 + W * (1 - P), y: 242, width: W * P, height: 32, 'data-sym': 'q', style: FILL('c-q') }, b1);
    E('text', { x: X0 + W * (1 - P) / 2, y: 264, 'text-anchor': 'middle', 'font-size': 16, style: 'fill:var(--ink);font-weight:700' }, b1, '1 − P');
    E('text', { x: X0 + W * (1 - P) + W * P / 2, y: 264, 'text-anchor': 'middle', 'font-size': 17, style: 'fill:var(--bg);font-weight:800' }, b1, 'P');
    // ---- thanh 2: P' gồm 2 đoạn
    var b2 = E('g', { 'class': 'off' }, svg);
    T(b2, X0, 306, 'tháng n+1: P′ = 5/14', { 'font-size': 16, style: 'fill:var(--ink2);font-weight:700' });
    var sR = E('rect', { x: X0, y: 316, width: 0, height: 32, 'data-sym': 'r', style: FILL('c-r') }, b2);
    var sB = E('rect', { x: X0, y: 316, width: 0, height: 32, 'data-sym': 'b', style: FILL('c-b') }, b2);
    var lR = E('text', { y: 370, 'font-size': 16, 'data-sym': 'r', style: 'fill:var(--c-r);font-weight:800' }, b2, '');
    var lB = E('text', { y: 370, 'font-size': 16, 'data-sym': 'b', style: 'fill:var(--c-b);font-weight:800' }, b2, '');
    var geo = {
      3: { r: [X0, W * 0.75 * P], b: [X0 + W * 0.75 * P, W * 0.2 * (1 - P)], tr: '0,75P', tb: '0,2(1−P)' },
      4: { b: [X0, W * 0.2], r: [X0 + W * 0.2, W * 0.55 * P], tr: '0,55P', tb: '0,2' }
    };
    var curG = null;
    function setSeg(rect, a) { rect.setAttribute('x', a[0]); rect.setAttribute('width', a[1]); }
    function showBar2(i) {
      var g = geo[i]; if (!g) return;
      lR.textContent = g.tr; lB.textContent = g.tb;
      lR.setAttribute('x', g.r[0]); lB.setAttribute('x', g.b[0]);
      // đảo thứ tự nhãn nếu b đứng trước: tránh chồng chữ
      if (i === 3) { lB.setAttribute('x', g.b[0] + 14); } else { lR.setAttribute('x', g.r[0] + 6); }
      var from = curG || g;
      tween(450, function (u) {
        ['r', 'b'].forEach(function (k) { setSeg(k === 'r' ? sR : sB, [from[k][0] + (g[k][0] - from[k][0]) * u, from[k][1] + (g[k][1] - from[k][1]) * u]); });
      });
      curG = g;
    }
    // ---- bảng thử hai đầu (bước 5)
    var tb = E('g', { 'class': 'off' }, svg);
    E('text', { x: 140, y: 232, 'text-anchor': 'middle', 'font-size': 16, style: 'fill:var(--ink2);font-weight:700' }, tb, 'P = 0 cần 0,2');
    E('text', { x: 280, y: 232, 'text-anchor': 'middle', 'font-size': 16, style: 'fill:var(--ink2);font-weight:700' }, tb, 'P = 1 cần 0,75');
    [['A', 0.55, 0.75], ['B', 0.25, 1.0], ['C', 0.2, 0.75], ['D', 0.2, 0.95]].forEach(function (q, k) {
      var y = 276 + k * 34, ok = q[0] === 'C';
      if (ok) E('rect', { x: 4, y: y - 24, width: 352, height: 32, rx: 8, 'data-sym': 'acc', style: FILL('c-ok', 0.16) }, tb);
      E('text', { x: 24, y: y, 'text-anchor': 'middle', 'font-size': 19, style: 'fill:var(--' + (ok ? 'c-ok' : 'ink') + ');font-weight:800' }, tb, q[0]);
      [[140, q[1], 0.2], [280, q[2], 0.75]].forEach(function (c) {
        var good = Math.abs(c[1] - c[2]) < 1e-9, t = E('text', { x: c[0], y: y, 'text-anchor': 'middle', 'font-size': 18, 'data-sym': good ? 'acc' : 'rej', style: 'fill:var(--' + (good ? 'c-ok' : 'c-bad') + ');font-weight:700' }, tb);
        t.textContent = String(c[1]).replace('.', ',') + (good ? ' ✓' : ' ✗');
      });
    });

    var inst = {
      step: function (i) {
        cur = i;
        on(rm.ar, i >= 2); on(rm.st, i >= 2);
        rm.tH.textContent = i >= 2 ? 'Khỏe H = 9' : 'Khỏe H = 10';
        rm.tI.textContent = i >= 2 ? 'Nhiễm I = 5' : 'Nhiễm I = 4';
        rm.mv.forEach(function (m) {
          m.n.style.transform = i >= 2 ? 'translate(' + m.dx + 'px,' + m.dy + 'px)' : 'none';
          m.n.style.transition = red() ? 'none' : 'transform .5s ease-out';
          m.n.setAttribute('stroke-width', i >= 2 ? 3 : 0);
          m.n.style.stroke = 'var(--c-b)';
        });
        on(b1, i >= 1 && i <= 4); on(b2, i >= 3 && i <= 4); on(tb, i >= 5);
        if (i >= 3 && i <= 4) showBar2(i); else if (i < 3) curG = null;
      },
      hl: function (sym, v) {
        svg.classList.toggle('has-hl', !!v);
        [].forEach.call(svg.querySelectorAll('[data-sym]'), function (n) { n.classList.toggle('is-hl', !!v && n.getAttribute('data-sym') === sym); });
      }
    };
    inst.step(0);
    return inst;
  }

  // ---------- hình bẫy ----------
  function bars(parent, o) {
    var s = E('svg', { viewBox: '0 0 200 200', width: '100%', role: 'img', 'class': 'fig-svg', 'aria-label': o.alt }, parent);
    var base = 176, k = 250, bx = 78, bw = 56, ref = 0.475;
    E('path', { d: 'M20 176H190', style: ST('ink2', 1.5) }, s);
    E('line', { x1: 24, y1: base - ref * k, x2: 190, y2: base - ref * k, 'data-sym': 'acc', style: ST('c-ok', 2, 'stroke-dasharray:5 4;') }, s);
    E('text', { x: 20, y: base - ref * k - 5, 'font-size': 16, style: 'fill:var(--c-ok);font-weight:800' }, s, '0,475');
    E('rect', { x: bx, y: base - o.r1 * k, width: bw, height: o.r1 * k, 'data-sym': 'r', style: FILL('c-r') }, s);
    E('rect', { x: bx, y: base - (o.r1 + o.b1) * k, width: bw, height: o.b1 * k, 'data-sym': 'b', style: FILL('c-b') }, s);
    E('text', { x: bx + bw + 8, y: base - o.r1 * k / 2 + 5, 'font-size': 16, style: 'fill:var(--c-r);font-weight:800;paint-order:stroke;stroke:var(--paper);stroke-width:5px' }, s, String(o.r1).replace('.', ','));
    E('text', { x: bx + bw + 8, y: base - (o.r1 + o.b1 / 2) * k + 5, 'font-size': 16, style: 'fill:var(--c-b);font-weight:800;paint-order:stroke;stroke:var(--paper);stroke-width:5px' }, s, String(o.b1).replace('.', ','));
    E('text', { x: bx + bw / 2, y: base - (o.r1 + o.b1) * k - 6, 'text-anchor': 'middle', 'font-size': 18, style: 'fill:var(--' + o.col + ');font-weight:800' }, s, String(+(o.r1 + o.b1).toFixed(3)).replace('.', ','));
    E('text', { x: 108, y: 197, 'text-anchor': 'middle', 'font-size': 16, style: 'fill:var(--ink2);font-weight:700' }, s, o.cap);
    return s;
  }
  function table(parent, o) {
    var s = E('svg', { viewBox: '0 0 200 200', width: '100%', role: 'img', 'class': 'fig-svg', 'aria-label': o.alt }, parent);
    o.cols.forEach(function (c) { E('text', { x: c.x, y: 40, 'text-anchor': 'middle', 'font-size': 17, style: 'fill:var(--ink2);font-weight:800' }, s, c.h); });
    o.rows.forEach(function (r, i) {
      var y = 86 + i * 44;
      E('text', { x: 24, y: y, 'text-anchor': 'middle', 'font-size': 20, style: 'fill:var(--ink);font-weight:800' }, s, r.l);
      r.v.forEach(function (c, j) {
        var good = c[1];
        E('text', { x: o.cols[j].x, y: y, 'text-anchor': 'middle', 'font-size': 17, 'data-sym': good ? 'acc' : 'rej', style: 'fill:var(--' + (good ? 'c-ok' : 'c-bad') + ');font-weight:800' }, s, c[0] + (good ? ' ✓' : ' ✗'));
      });
    });
    E('text', { x: 108, y: 196, 'text-anchor': 'middle', 'font-size': 16, style: 'fill:var(--' + (o.capc || 'ink2') + ');font-weight:800' }, s, o.cap);
    return s;
  }
  var TRAPS = [
    { f: bars, sai: { r1: 0.375, b1: 0.2, col: 'c-bad', cap: 'dư 0,1: sai' }, dung: { r1: 0.375, b1: 0.1, col: 'c-ok', cap: 'khớp: đúng' } },
    { f: bars, sai: { r1: 0.125, b1: 0.1, col: 'c-bad', cap: 'thiếu: sai' }, dung: { r1: 0.375, b1: 0.1, col: 'c-ok', cap: 'khớp: đúng' } },
    { f: table,
      sai: { cols: [{ x: 120, h: 'P = 0' }], rows: [{ l: 'C', v: [['0,2', 1]] }, { l: 'D', v: [['0,2', 1]] }], cap: 'còn 2 đáp án', capc: 'c-bad' },
      dung: { cols: [{ x: 88, h: 'P = 0' }, { x: 158, h: 'P = 1' }], rows: [{ l: 'C', v: [['0,2', 1], ['0,75', 1]] }, { l: 'D', v: [['0,2', 1], ['0,95', 0]] }], cap: 'chỉ còn C', capc: 'c-ok' } }
  ];
  var last = null;
  return {
    mount: function (el, o) { last = mk(el, o); return last; },
    step: function (i) { if (last) last.step(i); },
    hl: function (s, v) { if (last) last.hl(s, v); },
    trap: function (el, k) {
      var t = TRAPS[k]; if (!t) return;
      el.textContent = '';
      var w = document.createElement('div'); w.className = 'trap-figs'; el.appendChild(w);
      ['sai', 'dung'].forEach(function (side) {
        var c = document.createElement('div'); c.className = 'tf ' + side; w.appendChild(c);
        var o = Object.assign({}, t[side]); o.alt = (side === 'sai' ? 'Hình sai: ' : 'Hình đúng: ') + o.cap;
        t.f(c, o);
      });
    },
    vivon: function (el, opts) {
      el.textContent = '';
      var s = E('svg', { viewBox: '0 0 360 230', width: '100%', role: 'img', 'class': 'fig-svg', 'aria-label': 'Hai phòng có cửa thông nhau, người đi qua cửa, tổng người không đổi' }, el);
      var rm = rooms(s, 'vivon');
      if (!(opts && opts.reduced)) {
        rm.mv.forEach(function (m) {
          E('animateTransform', { attributeName: 'transform', type: 'translate', values: '0 0;' + m.dx + ' ' + m.dy + ';' + m.dx + ' ' + m.dy + ';0 0', keyTimes: '0;.35;.8;1', dur: '5s', repeatCount: 'indefinite' }, m.n);
        });
      }
      E('path', { d: 'M6 196V206H354V196', style: ST('ink2', 2.5) }, s);
      E('text', { x: 180, y: 226, 'text-anchor': 'middle', 'font-size': 17, style: 'fill:var(--ink);font-weight:800' }, s, 'tổng N = 14 không đổi');
      return { hl: function (sym, v) {
        s.classList.toggle('has-hl', !!v);
        [].forEach.call(s.querySelectorAll('[data-sym]'), function (n) { n.classList.toggle('is-hl', !!v && n.getAttribute('data-sym') === sym); });
      } };
    }
  };
})();
