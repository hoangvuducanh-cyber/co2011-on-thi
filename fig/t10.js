/* t10: Xác định r từ lời. "Loại 12% mỗi giờ" -> r = 0,88. Cột = lượng chất ô nhiễm. */
window.FIG = window.FIG || {};
window.FIG.t10 = (function () {
  var NS = 'http://www.w3.org/2000/svg';
  var S = null;

  function E(p, tag, a, txt) {
    var e = document.createElementNS(NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    if (txt != null) e.textContent = txt;
    if (p) p.appendChild(e);
    return e;
  }
  function reg(n, from, to) {
    n.setAttribute('data-from', from);
    if (to != null) n.setAttribute('data-to', to);
    S.items.push(n); return n;
  }
  function T(p, x, y, a, txt) {
    var o = { x: x, y: y, 'font-size': 15, fill: 'currentColor' };
    for (var k in (a || {})) o[k] = a[k];
    return E(p, 'text', o, txt);
  }

  function mount(el, opts) {
    S = { items: [], reduced: !!(opts && opts.reduced) };
    el.innerHTML = '';
    var svg = E(null, 'svg', { viewBox: '0 0 360 410', width: '100%', role: 'img',
      'aria-label': 'Loại bỏ 12% mỗi giờ nghĩa là còn lại 88%, r = 0,88' });
    svg.style.color = 'var(--c-text, currentColor)';
    S.svg = svg;
    E(svg, 'style', {}, '.is-hl{stroke-width:4px!important;font-weight:700}');

    var X1 = 30, W = 80, TOP = 40, BOT = 240, K = 2;       // 2 px mỗi 1%
    var cut = TOP + 12 * K;                               // y=64
    // cột a_n gồm phần còn lại + đỉnh 12%
    E(svg, 'rect', { x: X1, y: cut, width: W, height: BOT - cut, fill: 'var(--c-a0)', 'fill-opacity': .55, 'data-sym': 'a0' });
    reg(E(svg, 'rect', { x: X1, y: TOP, width: W, height: cut - TOP, fill: 'var(--c-a0)', 'fill-opacity': .55, 'data-sym': 'a0' }), 0, 1);
    T(svg, X1 + W / 2, 262, { 'text-anchor': 'middle', 'data-sym': 'a0' }, 'aₙ = 100%');
    reg(T(svg, X1 + W / 2, 30, { 'text-anchor': 'middle' }, 'đầu giờ n'), 0);

    // 12% bị loại bay ra ngoài
    var out = reg(E(svg, 'rect', { x: X1, y: TOP, width: W, height: cut - TOP, fill: 'var(--c-bad)', 'data-sym': 'rej' }), 2);
    out.setAttribute('data-mv', '130,0');
    reg(T(svg, X1 + 130 + W / 2, 30, { 'text-anchor': 'middle', fill: 'var(--c-bad)', 'font-weight': 700, 'data-sym': 'rej' }, 'loại 12%'), 2);
    reg(T(svg, X1 + 130 + W / 2, 92, { 'text-anchor': 'middle', 'data-sym': 'r' }, 'k = −0,12'), 2);

    // 88% còn lại
    reg(E(svg, 'path', { d: 'M118,' + cut + ' L124,' + cut + ' L124,' + BOT + ' L118,' + BOT, fill: 'none',
      stroke: 'var(--c-r)', 'stroke-width': 3, 'data-sym': 'r' }), 3);
    reg(T(svg, 130, 150, { fill: 'var(--c-r)', 'font-weight': 700, 'data-sym': 'r' }, 'còn 88%'), 3);
    reg(T(svg, 130, 172, { fill: 'var(--c-r)', 'data-sym': 'r' }, 'r = 1 + k = 0,88'), 3);

    // a_{n+1} = 0,88 a_n + b
    var cp = reg(E(svg, 'rect', { x: X1, y: cut, width: W, height: BOT - cut, fill: 'var(--c-a0)', 'fill-opacity': .55, 'data-sym': 'a0' }), 4);
    cp.setAttribute('data-mv', '232,0');
    reg(E(svg, 'rect', { x: 262, y: cut - 30, width: W, height: 30, fill: 'var(--c-b)', 'data-sym': 'b' }), 4);
    reg(T(svg, 262 + W / 2, cut - 36, { 'text-anchor': 'middle', fill: 'var(--c-b)', 'font-weight': 700, 'data-sym': 'b' }, '+ b cố định'), 4);
    reg(T(svg, 262 + W / 2, 262, { 'text-anchor': 'middle' }, 'aₙ₊₁'), 4);
    reg(T(svg, 190, 218, { 'text-anchor': 'middle' }, '0,88·aₙ + b'), 4);

    // bảng dịch lời -> r
    reg(T(svg, 20, 296, { 'font-weight': 700 }, 'Lời trong đề → r = 1 + k'), 5);
    [['tăng 5% mỗi kỳ', '1,05'], ['giảm 5% mỗi kỳ', '0,95'], ['còn lại 30%', '0,30'], ['gấp đôi mỗi kỳ', '2'], ['lãi 1%/tháng', '1,01']].forEach(function (r, i) {
      reg(T(svg, 20, 322 + i * 21, {}, r[0]), 5);
      reg(T(svg, 190, 322 + i * 21, {}, '→'), 5);
      reg(T(svg, 214, 322 + i * 21, { fill: 'var(--c-r)', 'font-weight': 700, 'data-sym': 'r' }, 'r = ' + r[1]), 5);
    });

    el.appendChild(svg);
    S.items.forEach(function (n) {
      n.style.transition = S.reduced ? 'none' : 'opacity .4s ease-out, transform .55s ease-out';
    });
    step(0);
  }

  function step(i) {
    if (!S) return;
    S.items.forEach(function (n) {
      var f = +n.getAttribute('data-from');
      var t = n.hasAttribute('data-to') ? +n.getAttribute('data-to') : 1e9;
      var on = i >= f && i <= t;
      n.style.opacity = on ? 1 : 0;
      var mv = n.getAttribute('data-mv');
      if (mv) { var p = mv.split(','); n.style.transform = on ? 'translate(' + p[0] + 'px,' + p[1] + 'px)' : 'none'; }
    });
  }

  function hl(sym, on) {
    if (!S) return;
    S.svg.querySelectorAll('[data-sym="' + sym + '"]').forEach(function (n) { n.classList.toggle('is-hl', !!on); });
  }

  // bẫy: a_n = 100, b = 0, sau 1 giờ còn bao nhiêu theo từng cách đọc
  var TRAPS = [
    { t: 'r = 0,12 (số bị loại)', sai: 12, dung: 88, sl: 'còn 12 (sai)', dl: 'còn 88' },
    { t: 'r = 1,12 (đọc thành tăng)', sai: 112, dung: 88, sl: 'thành 112 (sai)', dl: 'còn 88' },
    { t: 'r = −0,12 (lấy k làm r)', sai: -12, dung: 88, sl: 'thành −12 (sai)', dl: 'còn 88' }
  ];
  function trap(el, k) {
    var D = TRAPS[k % TRAPS.length];
    el.innerHTML = '';
    var svg = E(null, 'svg', { viewBox: '0 0 360 150', width: '100%', role: 'img', 'aria-label': D.t });
    svg.style.color = 'var(--c-text, currentColor)';
    T(svg, 4, 18, { 'font-weight': 700 }, D.t + ', aₙ = 100');
    [['sai', D.sai, D.sl, 'var(--c-bad)', 36], ['dung', D.dung, D.dl, 'var(--c-ok)', 92]].forEach(function (c) {
      T(svg, 4, c[4] + 12, {}, c[2]);
      var w = Math.max(3, Math.abs(c[1]) / 112 * 200);
      E(svg, 'rect', { x: 4, y: c[4] + 18, width: w, height: 22, rx: 3, fill: c[3] });
    });
    el.appendChild(svg);
  }

  return { mount: mount, step: step, hl: hl, trap: trap };
})();
