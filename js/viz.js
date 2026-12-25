/* ===== Hình chạy theo từng bước giải =====
   VIZ.mount(el, spec) -> { step(i), destroy() }.
   spec = 1 khung hoặc mảng khung; mọi phần tử có "at" = bước bắt đầu hiện (0 = hiện ngay từ lúc đọc đề).
   Vẽ đúng số pixel thật của khung chứa nên chữ không bị co nhỏ trên điện thoại. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var COL = {
    r: 'var(--c-r)', b: 'var(--c-b)', x: 'var(--c-xs)', n: 'var(--c-n)', a: 'var(--c-a0)',
    g: 'var(--c-ok)', d: 'var(--c-bad)', q: 'var(--c-q)', k: 'var(--ink)', m: 'var(--mut)', l: 'var(--line)'
  };
  var FS = 15;

  function col(c) { return COL[c] || c || COL.k; }

  function vn(v, d) {
    if (d === undefined) d = Math.abs(v) >= 100 ? 0 : 2;
    var s = Number(v).toFixed(d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s.replace('.', ',').replace('-', '−');
  }

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] !== undefined && attrs[k] !== null) n.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(n);
    return n;
  }

  function H(tag, cls, parent, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    if (parent) parent.appendChild(n);
    return n;
  }

  function mark(n, a, z) {
    n.classList.add('vz-e');
    n.setAttribute('data-a', a || 0);
    if (z !== undefined && z !== null) n.setAttribute('data-z', z);
    return n;
  }

  // "a_{12}", "x^*" -> mảnh chữ thường / chỉ số dưới / số mũ
  function parts(s) {
    var out = [], re = /([_^])(\{[^}]*\}|.)|([^_^]+)/g, m;
    while ((m = re.exec(String(s)))) {
      if (m[3] !== undefined) out.push([0, m[3]]);
      else out.push([m[1] === '_' ? 1 : -1, m[2].charAt(0) === '{' ? m[2].slice(1, -1) : m[2]]);
    }
    return out;
  }

  function textW(s, fs) {
    return parts(s).reduce(function (w, p) { return w + p[1].length * fs * (p[0] ? 0.42 : 0.56); }, 0);
  }

  function text(parent, x, y, s, o) {
    o = o || {};
    var fs = o.fs || FS;
    var t = S('text', { x: x, y: y, 'text-anchor': o.anchor || 'middle', 'font-size': fs, 'font-weight': o.w || 700, fill: col(o.c), 'class': 'vz-t' + (o.plain ? ' is-plain' : '') }, parent);
    var shift = 0;
    parts(s).forEach(function (p) {
      var want = p[0] === 1 ? fs * 0.24 : (p[0] === -1 ? -fs * 0.36 : 0);
      var sp = S('tspan', { dy: want - shift || undefined, 'font-size': p[0] ? fs * 0.74 : undefined }, t);
      sp.textContent = p[1];
      shift = want;
    });
    return t;
  }

  function svgIn(el, w, h) {
    return S('svg', { width: w, height: h, viewBox: '0 0 ' + w + ' ' + h, 'class': 'vz-svg', 'aria-hidden': 'true' }, el);
  }

  function arrowHead(parent, x, y, ang, c, size) {
    var s = size || 9;
    var p = [[0, 0], [-s, -s * 0.55], [-s, s * 0.55]].map(function (q) {
      return (x + q[0] * Math.cos(ang) - q[1] * Math.sin(ang)).toFixed(1) + ',' + (y + q[0] * Math.sin(ang) + q[1] * Math.cos(ang)).toFixed(1);
    }).join(' ');
    return S('polygon', { points: p, fill: col(c) }, parent);
  }

  function overlap(a, b) {
    return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  }
  function sameTime(a, b) {
    var az = a.z === undefined || a.z === null ? 99 : a.z;
    var bz = b.z === undefined || b.z === null ? 99 : b.z;
    return (a.a || 0) <= bz && (b.a || 0) <= az;
  }

  // Đặt nhãn: thử nhiều vị trí, lấy chỗ ít đè lên nhãn khác, lên đường vẽ, ra ngoài khung
  function Labeler(svg, box) {
    var placed = [], dots = [];
    return {
      dot: function (x, y, a, z) { dots.push({ x: x, y: y, a: a, z: z }); },
      block: function (x, y, w, h, a, z, soft) { placed.push({ x: x, y: y, w: w, h: h, a: a, z: z, c: soft }); },
      put: function (cands, s, c, a, z, fs, weight) {
        if (s === undefined || s === null || s === '') return;
        fs = fs || FS;
        var w = textW(s, fs) + 6, h = fs * 1.3, best = null;
        cands.forEach(function (cd, idx) {
          var x = cd[2] === 'start' ? cd[0] - 3 : (cd[2] === 'end' ? cd[0] - w + 3 : cd[0] - w / 2);
          var r = { x: x, y: cd[1] - fs, w: w, h: h, a: a, z: z };
          var cost = idx * 0.8;
          if (r.x < box.x) cost += 40 + (box.x - r.x) * 2;
          if (r.x + r.w > box.x + box.w) cost += 40 + (r.x + r.w - box.x - box.w) * 2;
          if (r.y < box.y) cost += 40; if (r.y + r.h > box.y + box.h) cost += 40;
          placed.forEach(function (p) { if (sameTime(p, r) && overlap(p, r)) cost += p.c || 60; });
          dots.forEach(function (d) { if (sameTime(d, r) && d.x > r.x && d.x < r.x + r.w && d.y > r.y && d.y < r.y + r.h) cost += 2.5; });
          if (!best || cost < best.cost) best = { cost: cost, r: r, cd: cd };
        });
        placed.push(best.r);
        var g = mark(S('g', {}, svg), a, z);
        text(g, best.cd[0], best.cd[1], s, { c: c, anchor: best.cd[2] || 'middle', fs: fs, w: weight || 800 });
      }
    };
  }

  function around(x, y, far) {
    var out = [];
    [1, 1.9, 2.9].slice(0, far || 3).forEach(function (k) {
      out.push([x, y - 11 * k, 'middle'], [x + 10 * k, y - 8 * k, 'start'], [x - 10 * k, y - 8 * k, 'end'],
        [x + 10 * k, y + 17 * k, 'start'], [x - 10 * k, y + 17 * k, 'end'], [x, y + 22 * k, 'middle'],
        [x + 13 * k, y + 5, 'start'], [x - 13 * k, y + 5, 'end']);
    });
    return out;
  }

  /* ---------- plot: trục toạ độ ----------
     {k:'plot', x:[min,max,ten], y:[min,max,ten], xt:[..], yt:[..], e:[ [loai, at, ...] ]}
     f  : [f, at, fn, mau, nhan, {from,to,dash,z,w}]
     p  : [p, at, x, y, nhan, mau, z]
     s  : [s, at, [[x,y]..], mau, {line, z, r, lb}]   (chuỗi điểm hiện lần lượt)
     bar: [bar, at, [[x,h,nhan,mau]..], mau, {w, z}]
     h  : [h, at, y, nhan, mau, z]     v : [v, at, x, nhan, mau, z, yTop]
     g  : [g, at, x1,y1,x2,y2, nhan, mau, {arrow,dash,z}]
     area:[area, at, fn, a, b, nhan, mau, z]
     t  : [t, at, x, y, chu, mau, z] */
  plot.n = 0;
  function plot(el, p, W) {
    var hh = p.h || Math.round(Math.min(300, Math.max(216, W * 0.5)));
    var x0 = p.x[0], x1 = p.x[1], y0 = p.y[0], y1 = p.y[1];
    var yt = p.yt || [];
    var ytL = yt.map(function (t) { return Array.isArray(t) ? t : [t, vn(t)]; });
    var L = 14 + ytL.reduce(function (m, t) { return Math.max(m, textW(t[1], 13)); }, 6), R = 22, T = 26, B = 40;
    var svg = svgIn(el, W, hh);
    var sx = function (x) { return L + (x - x0) / (x1 - x0) * (W - L - R); };
    var sy = function (y) { return hh - B - (y - y0) / (y1 - y0) * (hh - T - B); };
    var axisY = y0 < 0 && y1 > 0 ? sy(0) : sy(y0);
    var lab = Labeler(svg, { x: 2, y: 2, w: W - 4, h: hh - 20 });
    var gAx = S('g', { 'class': 'vz-axis' }, svg);
    ytL.forEach(function (t) {
      S('line', { x1: L, x2: W - R, y1: sy(t[0]), y2: sy(t[0]), stroke: COL.l, 'stroke-width': 1 }, gAx);
      text(gAx, L - 6, sy(t[0]) + 4, t[1], { c: 'm', fs: 13, anchor: 'end', w: 600, plain: 1 });
      lab.block(0, sy(t[0]) - 8, L - 5, 16, 0);
    });
    S('line', { x1: L, x2: W - R + 10, y1: axisY, y2: axisY, stroke: COL.m, 'stroke-width': 1.6 }, gAx);
    arrowHead(gAx, W - R + 14, axisY, 0, 'm', 7);
    if (p.yax !== 0) S('line', { x1: L, x2: L, y1: hh - B, y2: T - 6, stroke: COL.m, 'stroke-width': 1.6 }, gAx);
    (p.xt || []).forEach(function (t) {
      var a = Array.isArray(t) ? t : [t, vn(t)];
      S('line', { x1: sx(a[0]), x2: sx(a[0]), y1: axisY - 3, y2: axisY + 3, stroke: COL.m, 'stroke-width': 1.4 }, gAx);
      text(gAx, sx(a[0]), axisY + 17, a[1], { c: 'm', fs: 13, w: 600, plain: y0 >= 0 });
      lab.block(sx(a[0]) - 8, axisY + 5, 16, 14, 0);
    });
    if (p.x[2]) text(gAx, W - 6, hh - 5, p.x[2], { c: 'm', fs: 13, anchor: 'end', w: 700, plain: 1 });
    if (p.y[2]) { text(gAx, 4, 14, p.y[2], { c: 'm', fs: 13, anchor: 'start', w: 700, plain: 1 }); lab.block(2, 0, textW(p.y[2], 13) + 6, 18, 0); }
    var queue = [];
    var cid = 'vzc' + (++plot.n), cp = S('clipPath', { id: cid }, svg); // kéo quá tay thì đường/chấm bị cắt ở mép hình, không bay ra ngoài
    S('rect', { x: 0, y: T - 16, width: W, height: hh - B - T + 28 }, cp);
    var clip = 'url(#' + cid + ')', gBack = S('g', { 'clip-path': clip }, svg), gMid = S('g', { 'clip-path': clip }, svg), gTop = S('g', { 'clip-path': clip }, svg);

    (p.e || []).forEach(function (e) {
      var k = e[0], a = e[1], g, o, i;
      if (k === 'f') {
        o = e[5] || {};
        g = mark(S('g', {}, gMid), a, o.z);
        var from = o.from === undefined ? x0 : o.from, to = o.to === undefined ? x1 : o.to, d = '', pen = false, trail = [];
        for (i = 0; i <= 120; i++) {
          var xx = from + (to - from) * i / 120, yy = e[2](xx);
          if (!isFinite(yy) || yy < y0 - (y1 - y0) * 0.02 || yy > y1 + (y1 - y0) * 0.04) { pen = false; continue; }
          d += (pen ? 'L' : 'M') + sx(xx).toFixed(1) + ' ' + sy(yy).toFixed(1);
          pen = true;
          if (i % 2 === 0) { lab.dot(sx(xx), sy(yy), a, o.z); trail.push([sx(xx), sy(yy)]); }
        }
        var path = S('path', { d: d, fill: 'none', stroke: col(e[3]), 'stroke-width': o.w || 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
        if (o.dash) path.setAttribute('stroke-dasharray', '7 6');
        else { path.setAttribute('pathLength', 1); path.classList.add('vz-draw'); }
        if (e[4] && trail.length) {
          var cs = [];
          [0.9, 0.75, 0.6, 0.45, 0.3, 0.15].forEach(function (q) {
            var t = trail[Math.min(trail.length - 1, Math.floor(trail.length * q))];
            cs.push([t[0] - 8, t[1] - 10, 'end'], [t[0] + 8, t[1] + 20, 'start'], [t[0] + 8, t[1] - 10, 'start'], [t[0] - 8, t[1] + 20, 'end']);
          });
          queue.push([1, cs, e[4], e[3], a, o.z]);
        }
      } else if (k === 'p') {
        g = mark(S('g', {}, gTop), a, e[6]);
        S('circle', { cx: sx(e[2]), cy: sy(e[3]), r: 6.5, fill: col(e[5]), stroke: 'var(--card)', 'stroke-width': 2, 'class': 'vz-pop' }, g);
        lab.block(sx(e[2]) - 7, sy(e[3]) - 7, 14, 14, a, e[6]);
        queue.push([0, around(sx(e[2]), sy(e[3])), e[4], e[5], a, e[6]]);
      } else if (k === 's') {
        o = e[4] || {};
        g = mark(S('g', {}, gTop), a, o.z);
        if (o.line) {
          S('polyline', { points: e[2].map(function (q) { return sx(q[0]).toFixed(1) + ',' + sy(q[1]).toFixed(1); }).join(' '), fill: 'none', stroke: col(e[3]), 'stroke-width': o.lw || 2, 'stroke-opacity': 0.55, 'stroke-linejoin': 'round' }, g);
        }
        e[2].forEach(function (q, qi) {
          if (o.r !== 0) S('circle', { cx: sx(q[0]), cy: sy(q[1]), r: o.r || 5, fill: col(e[3]), 'class': 'vz-pop', style: 'animation-delay:' + Math.min(qi * 60, 900) + 'ms' }, g);
          lab.dot(sx(q[0]), sy(q[1]), a, o.z);
          if (q[2]) queue.push([2, around(sx(q[0]), sy(q[1])), q[2], e[3], a, o.z]);
        });
      } else if (k === 'bar') {
        o = e[4] || {};
        g = mark(S('g', {}, gBack), a, o.z);
        var bw = (o.w || 0.62) * (sx(1) - sx(0));
        e[2].forEach(function (q) {
          var yy0 = sy(Math.max(y0, 0)), yy1 = sy(q[1]);
          S('rect', { x: sx(q[0]) - bw / 2, y: Math.min(yy0, yy1), width: bw, height: Math.max(1, Math.abs(yy1 - yy0)), rx: Math.min(5, bw / 4), fill: col(q[3] || e[3]), 'fill-opacity': 0.8 }, g);
          lab.block(sx(q[0]) - bw / 2, Math.min(yy0, yy1) + 2, bw, Math.abs(yy1 - yy0), a, o.z, 14);
          if (q[2]) queue.push([0, [[sx(q[0]), yy1 - 6, 'middle'], [sx(q[0]) - bw / 2 - 2, yy1 + 4, 'end'], [sx(q[0]), yy1 - 24, 'middle']], q[2], q[3] || e[3], a, o.z]);
        });
      } else if (k === 'h') {
        g = mark(S('g', {}, gBack), a, e[5]);
        S('line', { x1: L, x2: W - R, y1: sy(e[2]), y2: sy(e[2]), stroke: col(e[4]), 'stroke-width': 2.2, 'stroke-dasharray': '8 6' }, g);
        for (i = 0; i < 40; i++) lab.dot(L + (W - L - R) * i / 40, sy(e[2]), a, e[5]);
        queue.push([1, [[W - R, sy(e[2]) - 7, 'end'], [L + 8, sy(e[2]) - 7, 'start'], [W - R, sy(e[2]) + 18, 'end'], [L + 8, sy(e[2]) + 18, 'start'], [(L + W - R) / 2, sy(e[2]) - 7, 'middle'], [(L + W - R) / 2, sy(e[2]) + 18, 'middle']], e[3], e[4], a, e[5]]);
      } else if (k === 'v') {
        g = mark(S('g', {}, gBack), a, e[5]);
        var top = e[6] === undefined ? T : sy(e[6]);
        S('line', { x1: sx(e[2]), x2: sx(e[2]), y1: axisY, y2: top, stroke: col(e[4]), 'stroke-width': 2.2, 'stroke-dasharray': '6 5' }, g);
        for (i = 0; i < 20; i++) lab.dot(sx(e[2]), top + (axisY - top) * i / 20, a, e[5]);
        queue.push([1, [[sx(e[2]) + 7, axisY - 9, 'start'], [sx(e[2]) - 7, axisY - 9, 'end'], [sx(e[2]) + 7, top + 14, 'start'], [sx(e[2]) - 7, top + 14, 'end'], [sx(e[2]) + 7, (axisY + top) / 2, 'start'], [sx(e[2]) - 7, (axisY + top) / 2, 'end']], e[3], e[4], a, e[5]]);
      } else if (k === 'g') {
        o = e[8] || {};
        g = mark(S('g', {}, gMid), a, o.z);
        var X1 = sx(e[2]), Y1 = sy(e[3]), X2 = sx(e[4]), Y2 = sy(e[5]);
        S('line', { x1: X1, y1: Y1, x2: X2, y2: Y2, stroke: col(e[7]), 'stroke-width': o.w || 2.6, 'stroke-dasharray': o.dash ? '6 5' : null, 'stroke-linecap': 'round' }, g);
        if (o.arrow) arrowHead(g, X2, Y2, Math.atan2(Y2 - Y1, X2 - X1), e[7], 11);
        for (i = 0; i <= 10; i++) lab.dot(X1 + (X2 - X1) * i / 10, Y1 + (Y2 - Y1) * i / 10, a, o.z);
        if (e[6]) queue.push([1, around((X1 + X2) / 2, (Y1 + Y2) / 2), e[6], e[7], a, o.z]);
      } else if (k === 'area') {
        g = mark(S('g', {}, gBack), a, e[7]);
        var dd = 'M' + sx(e[3]) + ' ' + axisY;
        for (i = 0; i <= 60; i++) { var ax = e[3] + (e[4] - e[3]) * i / 60; dd += 'L' + sx(ax).toFixed(1) + ' ' + sy(e[2](ax)).toFixed(1); }
        S('path', { d: dd + 'L' + sx(e[4]) + ' ' + axisY + 'Z', fill: col(e[6]), 'fill-opacity': 0.24 }, g);
        var mid = (e[3] + e[4]) / 2, my = (sy(e[2](mid)) + axisY) / 2;
        queue.push([0, [[sx(mid), my + 6, 'middle'], [sx(mid), my + 26, 'middle']], e[5], e[6], a, e[7]]);
      } else if (k === 't') {
        queue.push([1, [[sx(e[2]), sy(e[3]), 'middle']].concat(around(sx(e[2]), sy(e[3]))), e[4], e[5], a, e[6]]);
      }
    });
    queue.sort(function (u, v) { return u[0] - v[0]; });
    queue.forEach(function (q) { lab.put(q[1], q[2], q[3], q[4], q[5]); });
  }

  /* ---------- line: trục số + mũi tên hút/đẩy ----------
     {k:'line', x:[min,max,ten], p:[[x, nhan, kieu(s|u|h|.), at, chu, mau]], ar:[[x1,x2,at,mau,nhan]], xt} */
  function line(el, p, W) {
    var hh = p.h || 116, L = 26, R = 30, y = 52;
    var svg = svgIn(el, W, hh);
    var sx = function (x) { return L + (x - p.x[0]) / (p.x[1] - p.x[0]) * (W - L - R); };
    var lab = Labeler(svg, { x: 2, y: 2, w: W - 4, h: hh - 4 });
    S('line', { x1: L - 14, x2: W - R + 14, y1: y, y2: y, stroke: COL.m, 'stroke-width': 2 }, svg);
    arrowHead(svg, W - R + 20, y, 0, 'm', 8);
    if (p.x[2]) text(svg, W - 6, y - 12, p.x[2], { c: 'm', fs: 13, anchor: 'end' });
    (p.ar || []).forEach(function (a) {
      var g = mark(S('g', {}, svg), a[2]);
      var u = sx(a[0]), v = sx(a[1]), dir = v > u ? 1 : -1;
      S('line', { x1: u, x2: v - dir * 6, y1: y, y2: y, stroke: col(a[3] || 'r'), 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      arrowHead(g, v, y, dir > 0 ? 0 : Math.PI, a[3] || 'r', 15);
      if (a[4]) lab.put([[(u + v) / 2, y - 13, 'middle'], [(u + v) / 2, y - 28, 'middle']], a[4], a[3] || 'r', a[2]);
    });
    (p.p || []).forEach(function (q) {
      var X = sx(q[0]), at = q[3] || 0, c = q[5] || (q[2] === 's' ? 'g' : (q[2] === '.' ? 'x' : 'd'));
      if (at > 0 && q[2] !== '.') {
        var g0 = mark(S('g', {}, svg), 0, at - 1);
        S('circle', { cx: X, cy: y, r: 8, fill: 'var(--card)', stroke: COL.m, 'stroke-width': 3 }, g0);
      }
      var g = mark(S('g', {}, svg), at);
      S('circle', { cx: X, cy: y, r: 9, fill: q[2] === 'u' ? 'var(--card)' : col(c), stroke: col(c), 'stroke-width': 3.5, 'class': 'vz-pop' }, g);
      if (q[2] === 'h') S('path', { d: 'M' + X + ' ' + (y - 7.5) + 'A7.5 7.5 0 0 1 ' + X + ' ' + (y + 7.5) + 'Z', fill: 'var(--card)' }, g);
      lab.put([[X, y + 27, 'middle'], [X, y + 48, 'middle'], [X, y - 18, 'middle']], q[1], 'k', q[2] === '.' ? at : 0);
      if (q[4]) lab.put([[X, y + 47, 'middle'], [X, y - 18, 'middle']], q[4], c, at);
    });
  }

  /* ---------- flow: hộp + mũi tên ----------
     {k:'flow', h, box:[[id, x%, y, ten, phu, mau, at, w, hh]], arr:[[tu, den, nhan, mau, at, cong, z]]}
     tu/den = id hoặc '@x%,y' ; tu===den = vòng ở lại */
  function flow(el, p, W) {
    var hh = p.h || 170, svg = svgIn(el, W, hh), B = {};
    var lab = Labeler(svg, { x: 2, y: 2, w: W - 4, h: hh - 4 });
    var gA = S('g', {}, svg), gB = S('g', {}, svg);
    (p.box || []).forEach(function (b) {
      var w = b[7] || Math.min(150, Math.max(92, Math.max(textW(b[3], FS), textW(b[4] || '', 13)) + 26)), h = b[8] || 58;
      var cx = b[1] / 100 * W;
      cx = Math.max(w / 2 + 3, Math.min(W - w / 2 - 3, cx));
      B[b[0]] = { x: cx, y: b[2], w: w, h: h };
      var g = mark(S('g', {}, gB), b[6] || 0);
      S('rect', { x: cx - w / 2, y: b[2] - h / 2, width: w, height: h, rx: 14, fill: 'var(--card)', stroke: col(b[5]), 'stroke-width': 3 }, g);
      text(g, cx, b[2] + (b[4] ? -4 : 5), b[3], { c: 'k', w: 800, plain: 1 });
      if (b[4]) text(g, cx, b[2] + 16, b[4], { c: b[5], fs: 14, w: 700, plain: 1 });
      lab.block(cx - w / 2, b[2] - h / 2, w, h, b[6] || 0);
    });
    function pos(id) {
      if (id.charAt(0) === '@') { var s = id.slice(1).split(','); return { x: s[0] / 100 * W, y: +s[1], w: 0, h: 0 }; }
      return B[id];
    }
    function edge(b, tx, ty) {
      if (!b.w) return [b.x, b.y];
      var dx = tx - b.x, dy = ty - b.y;
      var k = Math.min(Math.abs(dx) > 0.01 ? (b.w / 2 + 5) / Math.abs(dx) : 1e9, Math.abs(dy) > 0.01 ? (b.h / 2 + 5) / Math.abs(dy) : 1e9);
      return [b.x + dx * k, b.y + dy * k];
    }
    (p.arr || []).forEach(function (r) {
      var A = pos(r[0]), D = pos(r[1]), c = r[3], at = r[4] || 0, bend = r[5] || 0;
      var g = mark(S('g', {}, gA), at, r[6]);
      if (r[0] === r[1]) {
        var up = bend < 0 ? 1 : -1, yb = A.y + up * A.h / 2;
        S('path', { d: 'M' + (A.x - 18) + ' ' + yb + 'C' + (A.x - 34) + ' ' + (yb + up * 36) + ' ' + (A.x + 34) + ' ' + (yb + up * 36) + ' ' + (A.x + 18) + ' ' + (yb + up * 5), fill: 'none', stroke: col(c), 'stroke-width': 3 }, g);
        arrowHead(g, A.x + 17, yb + up * 2, up < 0 ? Math.PI * 0.6 : -Math.PI * 0.6, c, 11);
        lab.put([[A.x + 32, yb + up * 24 + 5, 'start'], [A.x - 32, yb + up * 24 + 5, 'end'], [A.x, yb + up * 34 + (up > 0 ? 12 : 0), 'middle']], r[2], c, at, r[6]);
        return;
      }
      var mx = (A.x + D.x) / 2, my = (A.y + D.y) / 2, len = Math.hypot(D.x - A.x, D.y - A.y) || 1;
      var nx = -(D.y - A.y) / len, ny = (D.x - A.x) / len;
      var qx = mx + nx * bend * 2, qy = my + ny * bend * 2;
      var s = edge(A, bend ? A.x + (D.x - A.x) : D.x, bend ? A.y + (D.y - A.y) : D.y), t = edge(D, A.x, A.y);
      if (bend) { s[0] += nx * bend * 0.8; s[1] += ny * bend * 0.8; t[0] += nx * bend * 0.8; t[1] += ny * bend * 0.8; qx = (s[0] + t[0]) / 2 + nx * bend * 0.6; qy = (s[1] + t[1]) / 2 + ny * bend * 0.6; }
      else { qx = (s[0] + t[0]) / 2; qy = (s[1] + t[1]) / 2; }
      S('path', { d: 'M' + s[0] + ' ' + s[1] + 'Q' + qx + ' ' + qy + ' ' + t[0] + ' ' + t[1], fill: 'none', stroke: col(c), 'stroke-width': 3.2, 'stroke-linecap': 'round' }, g);
      arrowHead(g, t[0], t[1], Math.atan2(t[1] - qy, t[0] - qx), c, 12);
      for (var i = 0; i <= 8; i++) lab.dot(s[0] + (t[0] - s[0]) * i / 8, s[1] + (t[1] - s[1]) * i / 8, at, r[6]);
      var side = bend ? (bend > 0 ? 1 : -1) : -1, lx = (s[0] + 2 * qx + t[0]) / 4, ly = (s[1] + 2 * qy + t[1]) / 4;
      var ox = nx * side, oy = ny * side;
      if (Math.abs(oy) > 0.6) lab.put([[lx, ly + (oy > 0 ? 21 : -9), 'middle'], [lx, ly + (oy > 0 ? -9 : 21), 'middle']], r[2], c, at, r[6]);
      else lab.put([[lx + (ox > 0 ? 10 : -10), ly + 5, ox > 0 ? 'start' : 'end'], [lx + (ox > 0 ? -10 : 10), ly + 5, ox > 0 ? 'end' : 'start']], r[2], c, at, r[6]);
    });
    (p.t || []).forEach(function (t) { lab.put([[t[1] / 100 * W, t[2], 'middle']].concat(around(t[1] / 100 * W, t[2])), t[3], t[4], t[0]); });
  }

  /* ---------- auto: máy trạng thái ----------
     {k:'auto', h, q:{ten:[x%,y,(loop 'b'|'t')]}, s:'q0', f:['q2'], e:[[tu,den,nhan]], on:{buoc:[trang thai]}, go:{buoc:['q0>q1']}, dim:{buoc:[..]},
      lb:{ten:nhan}, r, tape:'abab', tapeAt:buoc, pos:{buoc:soChuDaDoc}, out:{buoc:'001'}} */
  function auto(el, p, W, upd) {
    var hh = p.h || 190, r = p.r || 23, svg = svgIn(el, W, hh), Q = {}, nodes = {}, edges = {}, f = p.f || [];
    var lab = Labeler(svg, { x: 2, y: 2, w: W - 4, h: hh - 4 });
    var gE = S('g', {}, svg), gN = S('g', {}, svg);
    Object.keys(p.q).forEach(function (n) {
      var c = p.q[n];
      Q[n] = { x: Math.max(r + 4 + (n === p.s ? 26 : 0), Math.min(W - r - 4, c[0] / 100 * W)), y: c[1], loop: c[2] || 't' };
      lab.block(Q[n].x - r, Q[n].y - r, 2 * r, 2 * r, 0);
    });
    var has = {};
    p.e.forEach(function (e) { has[e[0] + '>' + e[1]] = 1; });
    p.e.forEach(function (e) {
      var A = Q[e[0]], D = Q[e[1]], g = S('g', { 'class': 'vz-edge' }, gE), at = e[3] || 0, d, lx, ly, cands, ang, ex, ey;
      if (at || e[4] !== undefined) mark(g, at, e[4]);
      if (e[0] === e[1]) {
        var up = A.loop === 'b' ? 1 : -1, yb = A.y + up * (r - 3);
        d = 'M' + (A.x - 11) + ' ' + yb + 'C' + (A.x - 30) + ' ' + (yb + up * 38) + ' ' + (A.x + 30) + ' ' + (yb + up * 38) + ' ' + (A.x + 12) + ' ' + (yb + up * 5);
        ex = A.x + 11; ey = yb + up * 2; ang = up < 0 ? Math.PI * 0.62 : -Math.PI * 0.62;
        cands = [[A.x, yb + up * 34 + (up > 0 ? 10 : 2), 'middle'], [A.x + 24, yb + up * 24 + 4, 'start'], [A.x - 24, yb + up * 24 + 4, 'end']];
      } else {
        var dx = D.x - A.x, dy = D.y - A.y, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
        var bend = e[5] !== undefined ? e[5] : (has[e[1] + '>' + e[0]] ? 20 : 0);
        var qx = (A.x + D.x) / 2 + nx * bend * 2, qy = (A.y + D.y) / 2 + ny * bend * 2;
        var a1 = Math.atan2(qy - A.y, qx - A.x), a2 = Math.atan2(qy - D.y, qx - D.x);
        var sX = A.x + Math.cos(a1) * (r + 1), sY = A.y + Math.sin(a1) * (r + 1);
        ex = D.x + Math.cos(a2) * (r + 4); ey = D.y + Math.sin(a2) * (r + 4);
        d = 'M' + sX.toFixed(1) + ' ' + sY.toFixed(1) + 'Q' + qx.toFixed(1) + ' ' + qy.toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1);
        ang = Math.atan2(ey - qy, ex - qx);
        lx = (sX + 2 * qx + ex) / 4; ly = (sY + 2 * qy + ey) / 4;
        var sgn = bend < 0 ? -1 : (bend > 0 ? 1 : (ny > 0 ? -1 : 1));
        var ox = nx * sgn, oy = ny * sgn;
        cands = [];
        [1, -1].forEach(function (m) {
          if (Math.abs(oy) > 0.55) cands.push([lx + ox * m * 8, ly + (oy * m > 0 ? 18 : -7), 'middle']);
          else cands.push([lx + (ox * m > 0 ? 8 : -8), ly + 5, ox * m > 0 ? 'start' : 'end']);
        });
        for (var i = 1; i < 8; i++) { var u = i / 8; lab.dot((1 - u) * (1 - u) * sX + 2 * u * (1 - u) * qx + u * u * ex, (1 - u) * (1 - u) * sY + 2 * u * (1 - u) * qy + u * u * ey, 0); }
      }
      S('path', { d: d, fill: 'none', 'class': 'vz-ln' }, g);
      arrowHead(g, ex, ey, ang, 'currentColor', 10).setAttribute('class', 'vz-hd');
      if (e[2]) lab.put(cands, e[2], p.lc || 'r', at, e[4], 15);
      edges[e[0] + '>' + e[1]] = g;
    });
    Object.keys(Q).forEach(function (n) {
      var c = Q[n], g = S('g', { 'class': 'vz-node' }, gN);
      if (typeof p.at === 'object' && p.at[n]) mark(g, p.at[n]);
      if (n === p.s) { S('line', { x1: c.x - r - 24, x2: c.x - r - 6, y1: c.y, y2: c.y, stroke: COL.m, 'stroke-width': 2.4 }, g); arrowHead(g, c.x - r - 1, c.y, 0, 'm', 10); }
      S('circle', { cx: c.x, cy: c.y, r: r, 'class': 'vz-c' }, g);
      if (f.indexOf(n) >= 0) S('circle', { cx: c.x, cy: c.y, r: r - 4.5, 'class': 'vz-c2' }, g);
      var nm = p.lb && p.lb[n] !== undefined ? p.lb[n] : n.replace(/^([a-zA-Z])(\d+)$/, '$1_$2');
      text(g, c.x, c.y + 5, nm, { c: 'k', fs: p.nfs || (r < 20 ? 12 : 15), w: 800, plain: 1 }).setAttribute('class', 'vz-nm');
      nodes[n] = g;
    });
    var tape = null, outEl = null;
    if (p.tape) {
      var row = H('div', 'vz-tape', el);
      if (p.tapeAt) mark(row, p.tapeAt);
      H('span', 'vz-tape-l', row, p.tapeL || 'đọc');
      tape = String(p.tape).split('').map(function (ch) { return H('b', '', row, ch); });
      if (p.out) { var ro = H('div', 'vz-tape is-out', el); if (p.tapeAt) mark(ro, p.tapeAt); H('span', 'vz-tape-l', ro, 'nhả ra'); outEl = H('span', 'vz-out', ro); }
    }
    function last(map, i) { // giá trị gần nhất đã khai báo, tính tới bước i
      var v; for (var k = 0; k <= i; k++) if (map && map[k] !== undefined) v = map[k]; return v;
    }
    upd.push(function (i) {
      var on = last(p.on, i) || [], go = (p.go && p.go[i]) || [], dim = last(p.dim, i) || [], ok = last(p.ok, i) || [];
      Object.keys(nodes).forEach(function (n) {
        nodes[n].classList.toggle('is-on', on.indexOf(n) >= 0);
        nodes[n].classList.toggle('is-dim', dim.indexOf(n) >= 0);
        nodes[n].classList.toggle('is-ok', ok.indexOf(n) >= 0);
      });
      Object.keys(edges).forEach(function (k) {
        edges[k].classList.toggle('is-on', go.indexOf(k) >= 0);
        var uv = k.split('>');
        edges[k].classList.toggle('is-dim', dim.indexOf(k) >= 0 || dim.indexOf(uv[0]) >= 0 || dim.indexOf(uv[1]) >= 0);
      });
      if (tape) {
        var ps = last(p.pos, i); ps = ps === undefined ? -1 : ps;
        tape.forEach(function (b, j) { b.className = j < ps - 1 ? 'is-done' : (j === ps - 1 ? 'is-cur' : ''); });
        if (outEl) outEl.innerHTML = String(last(p.out, i) || '').split('').map(function (c) { return '<b>' + c + '</b>'; }).join('') || '…';
      }
    });
  }

  function cellHTML(s) {
    s = String(s === undefined || s === null ? '' : s);
    if (window.RENDER) return RENDER.rich(s);
    return s;
  }

  /* ---------- tbl: bảng ---------- {k:'tbl', h:[..], r:[[at, o1, o2..]], c1:true}  ô "*x" xanh, "!x" đỏ, "~x" mờ, "@n|x" hiện từ bước n */
  function tbl(el, p) {
    var wrap = H('div', 'vz-tblw', el), t = H('table', 'vz-tbl', wrap), h = '';
    if (p.h) { h = '<thead><tr>' + p.h.map(function (c) { return '<th>' + cellHTML(c) + '</th>'; }).join('') + '</tr></thead>'; }
    t.innerHTML = h + '<tbody></tbody>';
    var tb = t.tBodies[0];
    p.r.forEach(function (row) {
      var tr = H('tr', '', tb), at = row[0];
      row.slice(1).forEach(function (c) {
        var s = String(c), a = at, m = /^@(\d+)\|/.exec(s), cls = '';
        if (m) { a = +m[1]; s = s.slice(m[0].length); }
        if (s.charAt(0) === '*') { cls = 'is-ok'; s = s.slice(1); } else if (s.charAt(0) === '!') { cls = 'is-bad'; s = s.slice(1); } else if (s.charAt(0) === '~') { cls = 'is-dim'; s = s.slice(1); }
        if (s.replace(/[$\\{}]/g, '').length > 24) cls += ' is-long';
        var td = H('td', cls, tr);
        mark(H('span', '', td, cellHTML(s)), a);
      });
    });
  }

  /* ---------- str: ô chữ ---------- {k:'str', r:[[at, nhan, [[chu, mau, ten]..], ghi chu, mauGhiChu]]} */
  function str(el, p) {
    p.r.forEach(function (row) {
      var d = mark(H('div', 'vz-str', el), row[0]);
      if (row[1]) H('div', 'vz-str-l', d, cellHTML(row[1]));
      var line = H('div', 'vz-str-c', d);
      row[2].forEach(function (sg) {
        var g = H('span', 'vz-sg', line);
        g.style.setProperty('--sc', col(sg[1]));
        var cells = Array.isArray(sg[0]) ? sg[0] : String(sg[0]).split('');
        H('span', 'vz-sg-c', g, cells.map(function (c) { return '<b>' + (window.RENDER ? RENDER.rich(c) : c) + '</b>'; }).join(''));
        if (sg[2]) H('small', '', g, cellHTML(sg[2]));
      });
      if (row[3]) { var n = H('div', 'vz-str-n', d, cellHTML(row[3])); if (row[4]) n.style.color = col(row[4]); }
    });
  }

  /* ---------- bar: thanh ngang so sánh ---------- {k:'bar', max, r:[[at, nhan, gia tri, chu, mau]], ln:[gia tri, nhan, at]} */
  function bar(el, p) {
    var mx = p.max || Math.max.apply(null, p.r.map(function (r) { return Math.abs(r[2]); }));
    var w = H('div', 'vz-bars', el);
    p.r.forEach(function (r) {
      var d = H('div', 'vz-bar', w);
      H('span', 'vz-bar-l', d, cellHTML(r[1]));
      var tr = H('span', 'vz-bar-t', d);
      var f = mark(H('i', '', tr), r[0]);
      f.style.width = Math.min(100, Math.max(1.5, Math.abs(r[2]) / mx * 100)) + '%';
      f.style.background = col(r[4]);
      if (p.ln) { var l = mark(H('em', '', tr), p.ln[2] || 0); l.style.left = p.ln[0] / mx * 100 + '%'; }
      var v = mark(H('span', 'vz-bar-v', d, cellHTML(r[3])), r[0]);
      v.style.color = col(r[4]);
    });
    if (p.ln && p.ln[1]) mark(H('div', 'vz-bar-n', w, '┆ ' + cellHTML(p.ln[1])), p.ln[2] || 0);
  }

  /* ---------- seg: thanh chia phần ---------- {k:'seg', r:[[at, nhan, [[phan, chu, mau, at?]..], ghi chu]], full} */
  function seg(el, p) {
    p.r.forEach(function (r) {
      var d = mark(H('div', 'vz-seg', el), r[0]);
      if (r[1]) H('div', 'vz-seg-l', d, cellHTML(r[1]));
      var b = H('div', 'vz-seg-b', d), tot = p.full || r[2].reduce(function (s, x) { return s + x[0]; }, 0);
      r[2].forEach(function (x) {
        var i = mark(H('span', x[2] === 'l' ? 'is-ghost' : '', b, cellHTML(x[1])), x[3] || r[0]);
        i.style.width = x[0] / tot * 100 + '%';
        if (x[2] !== 'l') i.style.background = 'color-mix(in srgb, ' + col(x[2]) + ' 24%, var(--card))';
        i.style.borderColor = col(x[2]);
      });
      if (r[3]) H('div', 'vz-seg-n', d, cellHTML(r[3]));
    });
  }

  /* ---------- chain: chuỗi ô nối mũi tên ---------- {k:'chain', n:[[at, chu, phu, mau]], op:['×2',..]} */
  function chain(el, p) {
    var w = H('div', 'vz-chain', el);
    p.n.forEach(function (n, i) {
      var u = H('span', 'vz-lk', w);
      if (i) mark(H('span', 'vz-op', u, '<small>' + cellHTML((p.op && p.op[i - 1]) || '') + '</small><i>→</i>'), n[0]);
      var b = mark(H('span', 'vz-nd', u, '<b>' + cellHTML(n[1]) + '</b>' + (n[2] ? '<small>' + cellHTML(n[2]) + '</small>' : '')), n[0]);
      b.style.borderColor = col(n[3] || 'n');
      if (n[3]) b.style.background = 'color-mix(in srgb, ' + col(n[3]) + ' 13%, var(--card))';
    });
  }

  var KIND = { plot: plot, line: line, flow: flow, auto: auto, tbl: tbl, str: str, bar: bar, seg: seg, chain: chain };

  // khung/hàng chưa có gì để xem thì ẩn hẳn, tới bước của nó mới hiện
  function late(n) {
    var m = Infinity;
    n.querySelectorAll('.vz-e').forEach(function (e) { m = Math.min(m, +e.getAttribute('data-a')); });
    if (m > 0 && m < Infinity) { mark(n, m); n.classList.add('vz-late'); }
  }

  function mount(el, spec) {
    var panels = Array.isArray(spec) ? spec : [spec], cur = 0, lastW = 0, upd = [], ro = null;
    el.classList.add('vz');
    function draw() {
      var W = Math.floor(el.clientWidth);
      if (!W) return;
      W = Math.min(W, 860);
      lastW = W;
      el.innerHTML = '';
      upd = [];
      panels.forEach(function (p) {
        var d = H('div', 'vz-panel is-' + p.k, el);
        if (typeof p.at === 'number' || p.z !== undefined) { mark(d, p.at, p.z); d.classList.add('vz-late'); }
        if (p.cap) H('div', 'vz-cap', d, cellHTML(p.cap));
        KIND[p.k](d, p, W, upd);
        d.querySelectorAll('tr, .vz-bar').forEach(function (n) { if (n.parentNode.tagName !== 'THEAD') late(n); });
        if (typeof p.at !== 'number' && (p.k !== 'auto' || Object.keys(p.q).every(function (n) { return p.at && p.at[n]; }))) late(d);
      });
      step(cur, true);
    }
    function step(i, quiet) {
      cur = i;
      el.classList.toggle('is-quiet', !!quiet);
      el.querySelectorAll('.vz-e').forEach(function (n) {
        var a = +n.getAttribute('data-a'), z = n.getAttribute('data-z');
        var on = i >= a && (z === null || i <= +z);
        n.classList.toggle('on', on);
        n.classList.toggle('now', on && a === i && i > 0);
      });
      upd.forEach(function (f) { f(i); });
      el.classList.toggle('vz-rong', [].every.call(el.children, function (d) { return d.classList.contains('vz-e') && !d.classList.contains('on'); })); // chưa có gì để xem thì ẩn khung
    }
    draw();
    if (window.ResizeObserver) {
      ro = new ResizeObserver(function () { requestAnimationFrame(function () { if (el.isConnected && Math.abs(Math.min(860, el.clientWidth) - lastW) > 8) draw(); }); });
      ro.observe(el);
    }
    return { step: step, destroy: function () { if (ro) ro.disconnect(); el.innerHTML = ''; } };
  }

  window.VIZ = { mount: mount, vn: vn };
})();
