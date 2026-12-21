/* t01: điểm cân bằng tuyến tính. Đồ thị mạng nhện của P(n+1) = 0,2 + 0,55 P(n).
   Hợp đồng: FIG.t01.mount(el,opts) trả về instance {step,hl}; step/hl ở cấp module trỏ vào instance mount gần nhất.
   Giao diện (class .off, .dr, .on, .is-hl, .has-hl) do CSS của khung trang cung cấp. */
var FIG = window.FIG = window.FIG || {};
FIG.t01 = (function () {
  var NS = 'http://www.w3.org/2000/svg', R = 0.55, B = 0.2, XS = B / (1 - R);
  function E(tag, a, p, t) {
    var e = document.createElementNS(NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    if (t != null) e.textContent = t;
    if (p) p.appendChild(e);
    return e;
  }
  // nhãn có chỉ số dưới: "P_n", "P_{n+1}"
  function T(p, x, y, s, a) {
    var t = E('text', Object.assign({ x: x, y: y }, a || {}), p), parts = s.split(/_(\{[^}]*\}|\w)/), down = false;
    parts.forEach(function (q, i) {
      if (i % 2) { E('tspan', { dy: 4, 'font-size': 15 }, t, q.replace(/[{}]/g, '')); down = true; }
      else if (q) { var sp = E('tspan', down ? { dy: -4 } : {}, t, q); down = false; }
    });
    return t;
  }
  var ST = function (c, w, extra) { return 'fill:none;stroke:var(--' + c + ');stroke-width:' + (w || 3) + ';stroke-linecap:round;stroke-linejoin:round;' + (extra || ''); };

  function mk(el, opts) {
    var red = function () { return opts && opts.reduced; };
    el.textContent = '';
    var svg = E('svg', { viewBox: '0 0 360 346', width: '100%', role: 'img', 'class': 'fig-svg',
      'aria-label': 'Đồ thị mạng nhện: P(n+1) = 0,2 + 0,55 P(n), điểm cân bằng 0,444' }, el);
    var X = function (v) { return 52 + 280 * v; }, Y = function (v) { return 296 - 280 * v; }, F = function (x) { return B + R * x; };
    var g = {};
    // trục
    var ax = E('g', {}, svg);
    E('path', { d: 'M52 296H340M52 296V8', style: ST('ink2', 2) }, ax);
    [[0, '0'], [0.5, '0,5'], [1, '1']].forEach(function (q) {
      E('line', { x1: X(q[0]), y1: 296, x2: X(q[0]), y2: 302, style: ST('ink2', 2) }, ax);
      E('text', { x: X(q[0]), y: 322, 'text-anchor': 'middle', 'font-size': 16, style: 'fill:var(--ink2)' }, ax, q[1]);
    });
    T(ax, 340, 288, 'P_n', { 'text-anchor': 'end', 'font-size': 17, style: 'fill:var(--ink2)' });
    T(ax, 60, 18, 'P_{n+1}', { 'font-size': 17, style: 'fill:var(--ink2)' });
    // y = x
    g.diag = E('g', { 'class': 'off' }, svg);
    E('line', { x1: X(0), y1: Y(0), x2: X(1), y2: Y(1), pathLength: 1, 'class': 'dr', style: ST('ink2', 2, 'stroke-dasharray:6 5;') }, g.diag);
    E('text', { x: 190, y: 44, 'font-size': 16, style: 'fill:var(--ink2)' }, g.diag, 'y = x');
    // y = 0,2 + 0,55x  (r) , đoạn b, tam giác dốc
    g.f = E('g', { 'class': 'off' }, svg);
    E('line', { x1: X(0), y1: Y(F(0)), x2: X(1), y2: Y(F(1)), 'data-sym': 'r', style: ST('c-r', 4) }, g.f);
    g.tri = E('g', { 'class': 'off', 'data-sym': 'r' }, svg);
    E('path', { d: 'M' + X(0) + ' ' + Y(B) + 'H' + X(1) + 'V' + Y(F(1)), style: ST('c-r', 2, 'stroke-dasharray:5 4;') }, g.tri);
    E('text', { x: 236, y: Y(B) - 8, 'text-anchor': 'middle', 'font-size': 16, style: 'fill:var(--c-r);font-weight:700' }, g.tri, 'đi 1');
    E('text', { x: X(1) - 8, y: 176, 'text-anchor': 'end', 'font-size': 16, style: 'fill:var(--c-r);font-weight:700' }, g.tri, '+0,55');
    g.b = E('g', { 'class': 'off', 'data-sym': 'b' }, svg);
    E('line', { x1: 52, y1: Y(0), x2: 52, y2: Y(B), style: ST('c-b', 7) }, g.b);
    E('text', { x: 62, y: 276, 'font-size': 19, style: 'fill:var(--c-b);font-weight:800' }, g.b, 'b');
    E('text', { x: 46, y: 246, 'text-anchor': 'end', 'font-size': 15, style: 'fill:var(--c-b);font-weight:800' }, g.b, '0,2');
    // điểm cân bằng
    g.xs = E('g', { 'class': 'off', 'data-sym': 'xs' }, svg);
    E('circle', { cx: X(XS), cy: Y(XS), r: 8, style: 'fill:var(--c-xs)' }, g.xs);
    E('text', { x: X(XS) - 12, y: Y(XS) - 16, 'text-anchor': 'end', 'font-size': 18, style: 'fill:var(--c-xs);font-weight:700' }, g.xs, 'x*');
    g.drop = E('g', { 'class': 'off', 'data-sym': 'xs' }, svg);
    E('path', { d: 'M' + X(XS) + ' ' + Y(XS) + 'V296', style: ST('c-xs', 2, 'stroke-dasharray:4 4;') }, g.drop);
    E('text', { x: X(XS), y: 342, 'text-anchor': 'middle', 'font-size': 17, style: 'fill:var(--c-xs);font-weight:700' }, g.drop, '0,444');
    // mạng nhện từ P0 = 0,9
    var d = 'M' + X(0.8) + ' ' + Y(0), x = 0.8, i;
    for (i = 0; i < 7; i++) { var y = F(x); d += 'V' + Y(y) + 'H' + X(y); x = y; }
    g.web = E('g', { 'class': 'off' }, svg);
    var wp = E('path', { d: d, pathLength: 1, 'class': 'dr', 'data-sym': 'n', style: ST('c-n', 2.5) }, g.web);
    g.p0 = E('g', { 'class': 'off', 'data-sym': 'a0' }, svg);
    E('circle', { cx: X(0.8), cy: Y(0), r: 7, style: 'fill:var(--c-a0)' }, g.p0);
    T(g.p0, X(0.8), 282, 'P_0', { 'text-anchor': 'middle', 'font-size': 17, style: 'fill:var(--c-a0);font-weight:700' });
    var ball = E('circle', { cx: X(0.8), cy: Y(0), r: 6, 'data-sym': 'n', 'class': 'off', style: 'fill:var(--c-n);stroke:var(--bg);stroke-width:2' }, svg);
    // 4 đáp án trên trục
    g.fl = E('g', { 'class': 'off' }, svg);
    [['A', 1 / 3], ['C', 4 / 9], ['B', 5 / 9], ['D', 2 / 3]].forEach(function (q) {
      var ok = q[0] === 'C';
      var f = E('g', ok ? { 'data-sym': 'acc' } : {}, g.fl);
      E('line', { x1: X(q[1]), y1: 296, x2: X(q[1]), y2: 276, style: ST(ok ? 'c-ok' : 'ink2', ok ? 4 : 2) }, f);
      E('text', { x: X(q[1]), y: 266, 'text-anchor': 'middle', 'font-size': ok ? 20 : 16, style: 'fill:var(--' + (ok ? 'c-ok' : 'ink2') + ');font-weight:' + (ok ? 800 : 600) + ';paint-order:stroke;stroke:var(--paper);stroke-width:5px' }, f, q[0]);
    });
    var raf = 0, cur = -1;
    function runBall(on) {
      cancelAnimationFrame(raf);
      var L = wp.getTotalLength();
      if (!on) { ball.classList.add('off'); return; }
      ball.classList.remove('off');
      if (red()) { var e = wp.getPointAtLength(L); ball.setAttribute('cx', e.x); ball.setAttribute('cy', e.y); return; }
      var t0 = performance.now(), dur = 600;
      (function tick(t) {
        var u = Math.min(1, (t - t0) / dur), p = wp.getPointAtLength(L * (1 - Math.pow(1 - u, 2)));
        ball.setAttribute('cx', p.x); ball.setAttribute('cy', p.y);
        if (u < 1) raf = requestAnimationFrame(tick);
      })(t0);
    }
    function on(n, v) { n.classList.toggle('off', !v); }
    function dr(n, v) { n.classList.toggle('on', !!v); }
    var inst = {
      step: function (i) {
        var prev = cur; cur = i;
        on(g.f, i >= 1); on(g.tri, i >= 1); on(g.b, i >= 1);
        on(g.diag, i >= 2); dr(g.diag.firstChild, i >= 2); on(g.xs, i >= 2);
        on(g.drop, i >= 3);
        on(g.web, i >= 4); dr(wp, i >= 4); on(g.p0, i >= 4);
        if (i >= 4) { if (prev < 4) runBall(true); } else runBall(false);
        on(g.fl, i >= 5);
      },
      hl: function (sym, v) {
        svg.classList.toggle('has-hl', !!v);
        [].forEach.call(svg.querySelectorAll('[data-sym]'), function (n) { n.classList.toggle('is-hl', !!v && n.getAttribute('data-sym') === sym); });
      }
    };
    inst.step(0);
    return inst;
  }

  // ---------- hình bẫy: bảng cobweb nhỏ ----------
  function panel(parent, o) {
    var s = E('svg', { viewBox: '0 0 200 200', width: '100%', role: 'img', 'class': 'fig-svg', 'aria-label': o.alt }, parent);
    var lo = o.lo, hi = o.hi, X = function (v) { return 24 + 168 * (v - lo) / (hi - lo); }, Y = function (v) { return 176 - 168 * (v - lo) / (hi - lo); };
    E('path', { d: 'M24 176H196M24 176V4', style: ST('ink2', 1.5) }, s);
    E('line', { x1: X(lo), y1: Y(lo), x2: X(hi), y2: Y(hi), style: ST('ink2', 1.5, 'stroke-dasharray:5 4;') }, s);
    E('line', { x1: X(lo), y1: Y(o.r * lo + o.b), x2: X(hi), y2: Y(o.r * hi + o.b), style: ST('c-r', 3) }, s);
    if (o.n) {
      var d = 'M' + X(o.x0) + ' ' + Y(lo), x = o.x0;
      for (var i = 0; i < o.n; i++) { var y = o.r * x + o.b; d += 'V' + Y(y) + 'H' + X(y); x = y; }
      E('path', { d: d, style: ST('c-n', 2.5) }, s);
      E('circle', { cx: X(o.x0), cy: Y(lo), r: 5, style: 'fill:var(--c-a0)' }, s);
    }
    (o.marks || []).forEach(function (m) {
      var c = m.c === 'bad' ? 'c-bad' : m.c === 'acc' ? 'c-ok' : 'c-xs';
      if (m.gap) E('line', { x1: X(m.x), y1: Y(m.x), x2: X(m.x), y2: Y(o.r * m.x + o.b), style: ST('c-bad', 5) }, s);
      E('circle', { cx: X(m.x), cy: Y(m.x), r: 6, style: 'fill:var(--' + c + ')' }, s);
      E('text', { x: Math.min(Math.max(X(m.x) + (m.dx || 0), 12), 190), y: Y(m.x) + (m.dy || 26), 'text-anchor': m.anchor || 'middle', 'font-size': 18, style: 'fill:var(--' + c + ');font-weight:800' }, s, m.t);
    });
    if (o.cap) E('text', { x: 108, y: 196, 'text-anchor': 'middle', 'font-size': 17, style: 'fill:var(--' + (o.capc || 'ink') + ');font-weight:800' }, s, o.cap);
    return s;
  }
  var TRAPS = [
    { lo: 0, hi: 1, r: R, b: B, x0: 0, n: 0,
      sai: { marks: [{ x: 0.3636, gap: 1, c: 'bad', t: '0,36', dx: 6, dy: 30 }], cap: 'hở ra: sai', capc: 'c-bad' },
      dung: { marks: [{ x: XS, c: 'acc', t: '0,44', dy: 30 }], cap: 'khít: đúng', capc: 'c-ok' } },
    { lo: -8, hi: 26, r: 1.5, b: 3, x0: 0, n: 3,
      sai: { marks: [{ x: -6, c: 'bad', t: '−6', dx: 22, dy: 6 }], cap: 'tưởng về −6', capc: 'c-bad' },
      dung: { marks: [], cap: 'văng ra xa', capc: 'c-ok' } },
    { lo: -1, hi: 4, r: -1, b: 3, x0: 0, n: 4,
      sai: { marks: [{ x: 1.5, c: 'bad', t: '1,5', dx: 22, dy: 6 }], cap: 'tưởng về 1,5', capc: 'c-bad' },
      dung: { marks: [], cap: 'nhảy 0 ↔ 3', capc: 'c-ok' } },
    { lo: 0, hi: 1, r: R, b: B, x0: 0, n: 3,
      sai: { marks: [{ x: XS, c: 'bad', t: '0,44', dy: 30 }], n: 0, cap: 'chưa tới sau 3 tháng', capc: 'c-bad' },
      dung: { marks: [{ x: 0.3705, c: 'acc', t: '0,37', dy: 30 }], cap: 'lặp 3 lần', capc: 'c-ok' } }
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
        var o = Object.assign({}, t, t[side]);
        o.alt = (side === 'sai' ? 'Hình sai: ' : 'Hình đúng: ') + (o.cap || '');
        panel(c, o);
      });
    },
    vivon: function (el, opts) {
      el.textContent = '';
      var red = opts && opts.reduced;
      var s = E('svg', { viewBox: '0 0 360 300', width: '100%', role: 'img', 'class': 'fig-svg',
        'aria-label': 'Bể nước có vòi bơm và lỗ rò, mức nước dâng tới mức đứng yên' }, el);
      var tx = 100, ty = 40, tw = 130, th = 230, lvl = XS * th;
      E('rect', { x: tx, y: ty + th - lvl, width: tw, height: lvl, style: 'fill:var(--c-xs);fill-opacity:.28' }, s);
      var water = s.lastChild;
      if (!red) {
        var hs = [0, B, B + R * B, B + R * (B + R * B), 0.38, 0.41, XS].map(function (v) { return v * th; });
        E('animate', { attributeName: 'height', values: hs.join(';'), dur: '6s', repeatCount: 'indefinite' }, water);
        E('animate', { attributeName: 'y', values: hs.map(function (h) { return ty + th - h; }).join(';'), dur: '6s', repeatCount: 'indefinite' }, water);
      }
      E('path', { d: 'M' + tx + ' ' + ty + 'V' + (ty + th) + 'H' + (tx + tw) + 'V' + ty, style: ST('ink2', 4) }, s);
      var xs = E('g', { 'data-sym': 'xs' }, s);
      E('line', { x1: tx - 6, y1: ty + th - lvl, x2: tx + tw + 70, y2: ty + th - lvl, style: ST('c-xs', 2.5, 'stroke-dasharray:6 5;') }, xs);
      E('text', { x: tx + tw + 76, y: ty + th - lvl + 5, 'font-size': 18, style: 'fill:var(--c-xs);font-weight:800' }, xs, 'x*');
      var b = E('g', { 'data-sym': 'b' }, s);
      E('path', { d: 'M14 24H' + (tx + 40) + 'V' + (ty + th - lvl - 12), style: ST('c-b', 8) }, b);
      E('path', { d: 'M' + (tx + 28) + ' ' + (ty + th - lvl - 22) + 'l12 14l12 -14', style: ST('c-b', 4) }, b);
      E('text', { x: 14, y: 14, 'font-size': 17, style: 'fill:var(--c-b);font-weight:800' }, b, 'bơm b = 0,2');
      var r = E('g', { 'data-sym': 'r' }, s);
      E('path', { d: 'M' + (tx + tw) + ' ' + (ty + th - 24) + 'H' + (tx + tw + 70), style: ST('c-r', 5) }, r);
      E('path', { d: 'M' + (tx + tw + 56) + ' ' + (ty + th - 36) + 'l14 12l-14 12', style: ST('c-r', 4) }, r);
      E('text', { x: tx + tw + 8, y: ty + th - 40, 'font-size': 16, style: 'fill:var(--c-r);font-weight:800' }, r, 'rò 0,45');
      E('text', { x: tx + 8, y: ty + th - 8, 'font-size': 16, style: 'fill:var(--c-r);font-weight:800' }, r, 'giữ lại r = 0,55');
      return { hl: function (sym, v) {
        s.classList.toggle('has-hl', !!v);
        [].forEach.call(s.querySelectorAll('[data-sym]'), function (n) { n.classList.toggle('is-hl', !!v && n.getAttribute('data-sym') === sym); });
      } };
    }
  };
})();
