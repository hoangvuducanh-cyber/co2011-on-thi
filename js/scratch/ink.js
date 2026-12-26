/* ===== Bảng vẽ viết tay HiDPI — Pencil, Force, Shape Snap, Lasso, Palm Rejection ===== */
(function () {
  var MAX_UNDO = 120;
  var COLORS = [
    { id: 'ink', label: 'Màu mực', css: 'var(--sink, #221d2a)' },
    { id: '#d1493b', label: 'Đỏ', css: '#d1493b' },
    { id: '#1f8a4c', label: 'Xanh lá', css: '#1f8a4c' },
    { id: '#2457c8', label: 'Xanh dương', css: '#2457c8' }
  ];
  var PEN_SIZES = [2.2, 3.8, 6.2];
  var HL_SIZES = [16, 24, 34];
  var PAPERS = [
    { id: 'dot', label: 'Chấm', ico: '⠿' },
    { id: 'grid', label: 'Ô li', ico: '▦' },
    { id: 'line', label: 'Kẻ dòng', ico: '☰' },
    { id: 'plain', label: 'Trơn', ico: '▭' }
  ];

  function round1(n) { return Math.round(n * 10) / 10; }
  function round2(n) { return Math.round(n * 100) / 100; }

  function cloneStrokes(arr) {
    return (arr || []).map(function (s) {
      var copy = {
        t: s.t,
        c: s.c,
        w: s.w,
        p: (s.p || []).map(function (q) { return [q[0], q[1], q[2]]; })
      };
      if (s.sh) copy.sh = { k: s.sh.k, d: s.sh.d.slice() };
      return copy;
    });
  }

  function compressStrokes(arr) {
    return (arr || []).map(function (s) {
      var pts = s.p || [];
      var out = [];
      for (var i = 0; i < pts.length; i++) {
        var q = pts[i];
        var last = out.length ? out[out.length - 1] : null;
        if (!last || i === pts.length - 1 || Math.hypot(q[0] - last[0], q[1] - last[1]) >= 1.8) {
          out.push([round1(q[0]), round1(q[1]), round2(q[2] == null ? 0.5 : q[2])]);
        }
      }
      var item = { t: s.t, c: s.c, w: round1(s.w), p: out };
      if (s.sh) item.sh = { k: s.sh.k, d: s.sh.d.map(round1) };
      return item;
    });
  }

  function distPtSeg(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay;
    var len2 = dx * dx + dy * dy;
    var t = len2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2)) : 0;
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  }

  function denseLine(a, b, step) {
    var d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    var n = Math.max(1, Math.ceil(d / (step || 6)));
    var res = [];
    for (var i = 0; i <= n; i++) {
      var f = i / n;
      res.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
    }
    return res;
  }

  function pointInPoly(x, y, poly) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1];
      var xj = poly[j][0], yj = poly[j][1];
      var intersect = ((yi > y) !== (yj > y)) &&
        (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function shapeToPoints(sh) {
    if (!sh) return [];
    if (sh.k === 'line') {
      return denseLine([sh.d[0], sh.d[1]], [sh.d[2], sh.d[3]], 6).map(function (q) { return [q[0], q[1], 0.5]; });
    }
    if (sh.k === 'arrow') {
      var x1 = sh.d[0], y1 = sh.d[1], x2 = sh.d[2], y2 = sh.d[3];
      var ang = Math.atan2(y2 - y1, x2 - x1);
      var hl = Math.min(20, Math.max(10, Math.hypot(x2 - x1, y2 - y1) * 0.22));
      var a1 = [x2 - hl * Math.cos(ang - 0.5), y2 - hl * Math.sin(ang - 0.5)];
      var a2 = [x2 - hl * Math.cos(ang + 0.5), y2 - hl * Math.sin(ang + 0.5)];
      return denseLine([x1, y1], [x2, y2], 6)
        .concat(denseLine([x2, y2], a1, 5))
        .concat(denseLine([x2, y2], a2, 5))
        .map(function (q) { return [q[0], q[1], 0.5]; });
    }
    if (sh.k === 'circle') {
      var cx = sh.d[0], cy = sh.d[1], r = sh.d[2];
      var steps = Math.max(24, Math.ceil((2 * Math.PI * r) / 7));
      var pts = [];
      for (var i = 0; i <= steps; i++) {
        var a = (i / steps) * Math.PI * 2;
        pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a), 0.5]);
      }
      return pts;
    }
    return [];
  }

  function strokeSamplePoints(s) {
    return s.sh ? shapeToPoints(s.sh) : (s.p || []);
  }

  function strokeTouchesPoints(erasePts, s, radius) {
    var pts = strokeSamplePoints(s);
    if (!pts.length) return false;
    var r = radius + (s.w || 3) * 0.35;
    for (var ei = 0; ei < erasePts.length; ei++) {
      var eq = erasePts[ei];
      for (var i = 0; i < pts.length; i++) {
        var a = pts[i];
        var b = pts[i + 1] || a;
        if (distPtSeg(eq[0], eq[1], a[0], a[1], b[0], b[1]) <= r) return true;
      }
    }
    return false;
  }

  function countAxisTurns(pts, idx) {
    var dir = 0, edge = pts[0][idx], turns = 0;
    for (var j = 1; j < pts.length; j++) {
      var v = pts[j][idx];
      if (!dir) {
        if (Math.abs(v - edge) > 6) { dir = Math.sign(v - edge); edge = v; }
      } else if ((v - edge) * dir > 0) {
        edge = v;
      } else if (Math.abs(v - edge) > 6) {
        turns += 1;
        dir = -dir;
        edge = v;
      }
    }
    return turns;
  }

  // ≥ 60% điểm của nét nằm trong khung nét gạch (nới 10px): gạch đè lên nét nào thì xóa nét đó, không xóa nét dài chỉ bị cắt ngang
  function mostlyInside(stroke, scratchPts) {
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    scratchPts.forEach(function (q) { minX = Math.min(minX, q[0]); maxX = Math.max(maxX, q[0]); minY = Math.min(minY, q[1]); maxY = Math.max(maxY, q[1]); });
    var pts = stroke.p || [];
    if (!pts.length) return false;
    var inside = 0;
    pts.forEach(function (q) { if (q[0] >= minX - 10 && q[0] <= maxX + 10 && q[1] >= minY - 10 && q[1] <= maxY + 10) inside++; });
    return inside / pts.length >= 0.6;
  }

  function isScratchGesture(pts) {
    if (!pts || pts.length < 8) return false;
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    var len = 0;
    for (var i = 0; i < pts.length; i++) {
      var x = pts[i][0], y = pts[i][1];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (i > 0) len += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]);
    }
    var w = maxX - minX, h = maxY - minY;
    var size = Math.max(w, h);
    if (size < 40 || Math.min(w, h) < 14) return false;
    var turns = Math.max(countAxisTurns(pts, 0), countAxisTurns(pts, 1));
    // phải gạch qua lại rất dày (≥6 lần đổi chiều) mới tính là xóa, để viết chữ m, w, 3, ε không bị nhận nhầm
    return turns >= 6 && len > size * 3.2;
  }

  function detectShape(pts) {
    if (!pts || pts.length < 5) return null;
    var len = 0;
    for (var i = 1; i < pts.length; i++) {
      len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    }
    if (len < 28) return null;

    var first = pts[0], last = pts[pts.length - 1];
    var chord = Math.hypot(last[0] - first[0], last[1] - first[1]);

    // 1. Check arrow (straight main shaft + sharp hook at end)
    var splitIdx = Math.floor(pts.length * 0.72);
    if (splitIdx >= 4 && pts.length - splitIdx >= 2) {
      var tip = pts[splitIdx];
      var bestTipDist = 0;
      for (var k = Math.floor(pts.length * 0.55); k < pts.length - 1; k++) {
        var dk = Math.hypot(pts[k][0] - first[0], pts[k][1] - first[1]);
        if (dk > bestTipDist) { bestTipDist = dk; splitIdx = k; tip = pts[k]; }
      }
      var shaftLen = Math.hypot(tip[0] - first[0], tip[1] - first[1]);
      var hookLen = Math.hypot(last[0] - tip[0], last[1] - tip[1]);
      if (shaftLen >= 34 && hookLen >= 8 && hookLen <= Math.min(48, shaftLen * 0.48)) {
        var maxShaftDev = 0;
        for (var s = 0; s <= splitIdx; s++) {
          var ds = distPtSeg(pts[s][0], pts[s][1], first[0], first[1], tip[0], tip[1]);
          if (ds > maxShaftDev) maxShaftDev = ds;
        }
        var ux = (tip[0] - first[0]) / shaftLen, uy = (tip[1] - first[1]) / shaftLen;
        var vx = (last[0] - tip[0]) / hookLen, vy = (last[1] - tip[1]) / hookLen;
        var dot = ux * vx + uy * vy;
        if (maxShaftDev / shaftLen < 0.09 && dot < -0.22) {
          return { k: 'arrow', d: [first[0], first[1], tip[0], tip[1]] };
        }
      }
    }

    // 2. Check straight line
    if (chord >= 28) {
      var maxDev = 0;
      for (var li = 0; li < pts.length; li++) {
        var dl = distPtSeg(pts[li][0], pts[li][1], first[0], first[1], last[0], last[1]);
        if (dl > maxDev) maxDev = dl;
      }
      if (maxDev / chord < 0.085 && len < chord * 1.25) {
        return { k: 'line', d: [first[0], first[1], last[0], last[1]] };
      }
    }

    // 3. Check circle
    if (chord < Math.max(38, len * 0.36)) {
      var cx = 0, cy = 0;
      for (var ci = 0; ci < pts.length; ci++) { cx += pts[ci][0]; cy += pts[ci][1]; }
      cx /= pts.length;
      cy /= pts.length;
      var radii = pts.map(function (q) { return Math.hypot(q[0] - cx, q[1] - cy); });
      var meanR = radii.reduce(function (a, b) { return a + b; }, 0) / radii.length;
      if (meanR >= 16) {
        var variance = radii.reduce(function (a, r) { return a + (r - meanR) * (r - meanR); }, 0) / radii.length;
        var stdR = Math.sqrt(variance);
        var sweep = 0;
        var prevA = Math.atan2(pts[0][1] - cy, pts[0][0] - cx);
        for (var ai = 1; ai < pts.length; ai++) {
          var curA = Math.atan2(pts[ai][1] - cy, pts[ai][0] - cx);
          var da = curA - prevA;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          sweep += da;
          prevA = curA;
        }
        if (stdR / meanR < 0.22 && Math.abs(sweep) >= 4.5) {
          return { k: 'circle', d: [cx, cy, meanR] };
        }
      }
    }
    return null;
  }

  /* Perfect-freehand style variable-width polygon outline */
  function drawFreehand(ctx, rawPts, baseW, color) {
    if (!rawPts || !rawPts.length) return;
    ctx.fillStyle = color;
    if (rawPts.length === 1) {
      ctx.beginPath();
      ctx.arc(rawPts[0][0], rawPts[0][1], Math.max(0.9, baseW * 0.45), 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // Streamline points (EMA) + cumulative distance
    var pts = [[rawPts[0][0], rawPts[0][1], rawPts[0][2] == null ? 0.5 : rawPts[0][2]]];
    var dists = [0];
    var totalLen = 0;
    for (var i = 1; i < rawPts.length; i++) {
      var prev = pts[pts.length - 1];
      var cur = rawPts[i];
      var sx = prev[0] + (cur[0] - prev[0]) * 0.55;
      var sy = prev[1] + (cur[1] - prev[1]) * 0.55;
      var sp = prev[2] + ((cur[2] == null ? 0.5 : cur[2]) - prev[2]) * 0.45;
      var d = Math.hypot(sx - prev[0], sy - prev[1]);
      if (d < 0.4 && i < rawPts.length - 1) continue;
      totalLen += d;
      pts.push([sx, sy, sp]);
      dists.push(totalLen);
    }
    if (pts.length < 2) {
      ctx.beginPath();
      ctx.arc(pts[0][0], pts[0][1], Math.max(0.9, baseW * 0.48), 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    var taperStart = Math.min(14, totalLen * 0.28);
    var taperEnd = Math.min(16, totalLen * 0.32);
    var leftPts = [];
    var rightPts = [];

    for (var k = 0; k < pts.length; k++) {
      var p = pts[k];
      var a = pts[Math.max(0, k - 1)];
      var b = pts[Math.min(pts.length - 1, k + 1)];
      var tx = b[0] - a[0], ty = b[1] - a[1];
      var tLen = Math.hypot(tx, ty) || 1;
      var nx = -ty / tLen, ny = tx / tLen;

      var pr = Math.max(0.12, Math.min(1, p[2]));
      var r = baseW * (0.36 + pr * 0.78) * 0.55;
      var dStart = dists[k];
      var dEnd = totalLen - dists[k];
      if (taperStart > 0 && dStart < taperStart) {
        r *= 0.32 + 0.68 * (dStart / taperStart);
      }
      if (taperEnd > 0 && dEnd < taperEnd) {
        r *= 0.25 + 0.75 * (dEnd / taperEnd);
      }
      r = Math.max(0.55, r);
      leftPts.push([p[0] + nx * r, p[1] + ny * r]);
      rightPts.push([p[0] - nx * r, p[1] - ny * r]);
    }

    ctx.beginPath();
    ctx.moveTo(leftPts[0][0], leftPts[0][1]);
    for (var li = 1; li < leftPts.length - 1; li++) {
      var mx = (leftPts[li][0] + leftPts[li + 1][0]) * 0.5;
      var my = (leftPts[li][1] + leftPts[li + 1][1]) * 0.5;
      ctx.quadraticCurveTo(leftPts[li][0], leftPts[li][1], mx, my);
    }
    var lastL = leftPts[leftPts.length - 1];
    var lastR = rightPts[rightPts.length - 1];
    var lastC = pts[pts.length - 1];
    ctx.lineTo(lastL[0], lastL[1]);
    ctx.quadraticCurveTo(
      lastC[0] + (lastC[0] - pts[pts.length - 2][0]) * 0.35,
      lastC[1] + (lastC[1] - pts[pts.length - 2][1]) * 0.35,
      lastR[0], lastR[1]
    );

    for (var ri = rightPts.length - 2; ri > 0; ri--) {
      var rmx = (rightPts[ri][0] + rightPts[ri - 1][0]) * 0.5;
      var rmy = (rightPts[ri][1] + rightPts[ri - 1][1]) * 0.5;
      ctx.quadraticCurveTo(rightPts[ri][0], rightPts[ri][1], rmx, rmy);
    }
    var firstL = leftPts[0];
    var firstR = rightPts[0];
    var firstC = pts[0];
    ctx.lineTo(firstR[0], firstR[1]);
    ctx.quadraticCurveTo(
      firstC[0] - (pts[1][0] - firstC[0]) * 0.35,
      firstC[1] - (pts[1][1] - firstC[1]) * 0.35,
      firstL[0], firstL[1]
    );
    ctx.closePath();
    ctx.fill();
  }

  function drawSnappedShape(ctx, sh, width, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1.8, width * 0.85);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (sh.k === 'line') {
      ctx.beginPath();
      ctx.moveTo(sh.d[0], sh.d[1]);
      ctx.lineTo(sh.d[2], sh.d[3]);
      ctx.stroke();
    } else if (sh.k === 'arrow') {
      var x1 = sh.d[0], y1 = sh.d[1], x2 = sh.d[2], y2 = sh.d[3];
      var ang = Math.atan2(y2 - y1, x2 - x1);
      var hl = Math.min(20, Math.max(10, Math.hypot(x2 - x1, y2 - y1) * 0.22));
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - hl * Math.cos(ang - 0.45), y2 - hl * Math.sin(ang - 0.45));
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - hl * Math.cos(ang + 0.45), y2 - hl * Math.sin(ang + 0.45));
      ctx.stroke();
    } else if (sh.k === 'circle') {
      ctx.beginPath();
      ctx.arc(sh.d[0], sh.d[1], Math.max(4, sh.d[2]), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHighlighter(ctx, pts, width, color) {
    if (!pts || !pts.length) return;
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 1) {
      ctx.lineTo(pts[0][0] + 0.1, pts[0][1]);
    } else {
      for (var i = 1; i < pts.length - 1; i++) {
        var mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
        var my = (pts[i][1] + pts[i + 1][1]) * 0.5;
        ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
      }
      ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    }
    ctx.stroke();
    ctx.restore();
  }

  function create(containerEl, opts) {
    opts = opts || {};
    var onChange = typeof opts.onChange === 'function' ? opts.onChange : function () {};

    containerEl.innerHTML =
      '<div class="ink-wrap">' +
      '<div class="ink-bar" role="toolbar" aria-label="Công cụ viết tay">' +
      '<button type="button" class="ink-btn ink-chibut" data-ink-chibut="1" title="Chống tì tay: chỉ bút viết được, ngón tay để kéo và phóng giấy"></button>' +
      COLORS.map(function (c, i) {
        return '<button type="button" class="ink-sw' + (i === 0 ? ' is-active' : '') + '" data-ink-color="' + c.id + '" aria-label="' + c.label + '" style="--sw-c:' + c.css + '"></button>';
      }).join('') +
      '<span class="ink-sep" aria-hidden="true"></span>' +
      '<button type="button" class="ink-btn is-active" data-ink-tool="pen" title="Bút mực">✒️</button>' +
      '<button type="button" class="ink-btn" data-ink-tool="hl" title="Dạ quang">🖍️</button>' +
      '<button type="button" class="ink-btn" data-ink-tool="erase-stroke" title="Tẩy theo nét">⌫ <span class="ink-l">Nét</span></button>' +
      '<button type="button" class="ink-btn" data-ink-tool="erase-area" title="Tẩy theo vùng">◌ <span class="ink-l">Vùng</span></button>' +
      '<button type="button" class="ink-btn" data-ink-tool="lasso" title="Chọn &amp; di chuyển">⬭ <span class="ink-l">Chọn</span></button>' +
      '<span class="ink-sep" aria-hidden="true"></span>' +
      [0, 1, 2].map(function (si) {
        var dot = 5 + si * 4;
        return '<button type="button" class="ink-btn' + (si === 1 ? ' is-active' : '') + '" data-ink-size="' + si + '" aria-label="Cỡ nét ' + (si + 1) + '">' +
          '<span class="ink-size-dot" style="width:' + dot + 'px;height:' + dot + 'px"></span></button>';
      }).join('') +
      '<span class="ink-sep" aria-hidden="true"></span>' +
      '<button type="button" class="ink-btn" data-ink-paper="1" title="Đổi nền giấy">⠿ Chấm</button>' +
      '<button type="button" class="ink-btn" data-ink-undo="1" aria-label="Hoàn tác" disabled>↶</button>' +
      '<button type="button" class="ink-btn" data-ink-redo="1" aria-label="Làm lại" disabled>↷</button>' +
      '<button type="button" class="ink-btn" data-ink-clear="1" title="Xóa hết giấy nháp">🗑</button>' +
      '</div>' +
      '<div class="ink-stage">' +
      '<div class="ink-de" aria-hidden="true" hidden></div>' +
      '<canvas class="ink-cv-bg" aria-hidden="true"></canvas>' +
      '<canvas class="ink-cv-live" aria-label="Giấy nháp viết tay"></canvas>' +
      '<div class="ink-toast" aria-live="polite"></div>' +
      '<button type="button" class="ink-zoom-pill" hidden title="Đặt lại thu phóng">100%</button>' +
      '<div class="ink-lasso-bar" hidden>' +
      '<span class="muted" style="font-size:12px;font-weight:800" data-lasso-cnt>0 nét</span>' +
      '<button type="button" class="ink-btn is-danger" data-lasso-del="1">🗑 Xóa</button>' +
      '<button type="button" class="ink-btn" data-lasso-esc="1">✕</button>' +
      '</div>' +
      '</div>' +
      '</div>';

    var stage = containerEl.querySelector('.ink-stage');
    var bgCv = containerEl.querySelector('.ink-cv-bg');
    var liveCv = containerEl.querySelector('.ink-cv-live');
    var bgCtx = bgCv.getContext('2d');
    var liveCtx = liveCv.getContext('2d');
    var toastEl = containerEl.querySelector('.ink-toast');
    var zoomPill = containerEl.querySelector('.ink-zoom-pill');
    var lassoBar = containerEl.querySelector('.ink-lasso-bar');
    var lassoCntEl = containerEl.querySelector('[data-lasso-cnt]');
    var undoBtn = containerEl.querySelector('[data-ink-undo]');
    var redoBtn = containerEl.querySelector('[data-ink-redo]');
    var clearBtn = containerEl.querySelector('[data-ink-clear]');
    var paperBtn = containerEl.querySelector('[data-ink-paper]');

    var state = {
      strokes: [],
      paper: 'dot',
      tool: 'pen',
      color: 'ink',
      sizeIdx: 1,
      cam: { tx: 0, ty: 0, scale: 1 }
    };
    var undoStack = [];
    var redoStack = [];
    var penSeen = false;
    var chiBut = !!opts.chiBut; // chống tì tay: ngón/lòng bàn tay không viết, không tẩy
    var daNhac = false;
    var lastPenTs = 0;
    var activeDraw = null;
    var touchMap = new Map();
    var tapState = null;
    var pinchState = null;
    var panState = null;
    var lassoSel = null; // { indices: Set, bbox: [x1,y1,x2,y2], drag: { sx, sy, dx, dy } | null }
    var holdTimer = null;
    var toastTimer = null;
    var clearArmed = false;
    var clearArmTimer = null;
    var dpr = 1;
    var cssW = 0, cssH = 0;

    function showToast(msg) {
      toastEl.textContent = msg;
      toastEl.classList.add('is-show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        toastEl.classList.remove('is-show');
      }, 1100);
    }

    function updateUndoBtns() {
      undoBtn.disabled = undoStack.length === 0;
      redoBtn.disabled = redoStack.length === 0;
    }

    function pushUndo() {
      undoStack.push(cloneStrokes(state.strokes));
      if (undoStack.length > MAX_UNDO) undoStack.shift();
      redoStack.length = 0;
      updateUndoBtns();
    }

    function updatePaperBtn() {
      var p = PAPERS.find(function (x) { return x.id === state.paper; }) || PAPERS[0];
      paperBtn.innerHTML = p.ico + " <span class=\"ink-l\">" + p.label + "</span>";
    }

    function updateZoomPill() {
      var pct = Math.round(state.cam.scale * 100);
      if (pct === 100 && Math.abs(state.cam.tx) < 2 && Math.abs(state.cam.ty) < 2) {
        zoomPill.hidden = true;
      } else {
        zoomPill.hidden = false;
        zoomPill.textContent = pct + '%';
      }
    }

    function getInkHex() {
      var st = getComputedStyle(stage);
      return (st.getPropertyValue('--sink') || st.color || '#221d2a').trim();
    }

    function getLineHex() {
      var st = getComputedStyle(stage);
      return (st.getPropertyValue('--sline') || '#d5d8e2').trim();
    }

    function resolveStrokeColor(c) {
      return c === 'ink' ? getInkHex() : c;
    }

    function screenToWorld(sx, sy) {
      return [
        (sx - state.cam.tx) / state.cam.scale,
        (sy - state.cam.ty) / state.cam.scale
      ];
    }

    function drawPaper(ctx) {
      if (state.paper === 'plain' || !cssW || !cssH) return;
      var lineColor = getLineHex();
      var step = 24;
      var s = state.cam.scale;
      var left = -state.cam.tx / s;
      var top = -state.cam.ty / s;
      var right = left + cssW / s;
      var bottom = top + cssH / s;
      var x0 = Math.floor(left / step) * step;
      var y0 = Math.floor(top / step) * step;

      ctx.save();
      ctx.globalAlpha = 0.55;
      if (state.paper === 'dot') {
        ctx.fillStyle = lineColor;
        var r = Math.max(0.9, 1.35 / Math.sqrt(s));
        for (var x = x0; x <= right; x += step) {
          for (var y = y0; y <= bottom; y += step) {
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (state.paper === 'grid') {
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 1 / s;
        ctx.beginPath();
        for (var gx = x0; gx <= right; gx += step) {
          ctx.moveTo(gx, top);
          ctx.lineTo(gx, bottom);
        }
        for (var gy = y0; gy <= bottom; gy += step) {
          ctx.moveTo(left, gy);
          ctx.lineTo(right, gy);
        }
        ctx.stroke();
      } else if (state.paper === 'line') {
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 1 / s;
        var lstep = 30;
        var ly0 = Math.floor(top / lstep) * lstep;
        ctx.beginPath();
        for (var ly = ly0; ly <= bottom; ly += lstep) {
          ctx.moveTo(left, ly);
          ctx.lineTo(right, ly);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    function renderStroke(ctx, s, dx, dy) {
      var col = resolveStrokeColor(s.c);
      ctx.save();
      if (dx || dy) ctx.translate(dx, dy);
      if (s.t === 'hl') {
        drawHighlighter(ctx, s.p, s.w, col);
      } else if (s.sh) {
        drawSnappedShape(ctx, s.sh, s.w, col);
      } else {
        drawFreehand(ctx, s.p, s.w, col);
      }
      ctx.restore();
    }

    // hình của đề in dưới nét bút: đi theo tờ giấy khi kéo, phóng; tẩy hay xóa nét không đụng tới
    var deEl = stage.querySelector('.ink-de'), deFit = 1;
    function datDe() { if (!deEl.hidden) deEl.style.transform = 'translate(' + (state.cam.tx + 8 * state.cam.scale) + 'px,' + (state.cam.ty + 8 * state.cam.scale) + 'px) scale(' + state.cam.scale * deFit + ')'; }
    function setDe(el) {
      deEl.innerHTML = ''; deEl.hidden = !el;
      if (!el) return;
      var W = window.innerWidth >= 700 ? 440 : 330; // cỡ cố định để nét khoanh trên hình không lệch khi xoay máy
      deEl.appendChild(el); deEl.style.width = el.querySelector('svg') ? W + 'px' : 'max-content';
      deFit = Math.min(1, W / (deEl.offsetWidth || W)); datDe();
    }

    function redrawBg() {
      if (!cssW || !cssH) return;
      datDe();
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bgCtx.clearRect(0, 0, cssW, cssH);

      bgCtx.save();
      bgCtx.translate(state.cam.tx, state.cam.ty);
      bgCtx.scale(state.cam.scale, state.cam.scale);
      drawPaper(bgCtx);

      // Pass 1: highlighters under ink
      for (var i = 0; i < state.strokes.length; i++) {
        var s = state.strokes[i];
        if (s.t === 'hl' && !(lassoSel && lassoSel.drag && lassoSel.indices.has(i))) {
          renderStroke(bgCtx, s, 0, 0);
        }
      }
      // Pass 2: ink strokes
      for (var j = 0; j < state.strokes.length; j++) {
        var s2 = state.strokes[j];
        if (s2.t !== 'hl' && !(lassoSel && lassoSel.drag && lassoSel.indices.has(j))) {
          renderStroke(bgCtx, s2, 0, 0);
        }
      }
      bgCtx.restore();
    }

    function redrawLive() {
      if (!cssW || !cssH) return;
      liveCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      liveCtx.clearRect(0, 0, cssW, cssH);

      liveCtx.save();
      liveCtx.translate(state.cam.tx, state.cam.ty);
      liveCtx.scale(state.cam.scale, state.cam.scale);

      if (activeDraw && activeDraw.mode === 'stroke' && activeDraw.stroke) {
        var st = activeDraw.stroke;
        if (activeDraw.predicted && activeDraw.predicted.length && !st.sh) {
          var merged = {
            t: st.t, c: st.c, w: st.w,
            p: st.p.concat(activeDraw.predicted)
          };
          renderStroke(liveCtx, merged, 0, 0);
        } else {
          renderStroke(liveCtx, st, 0, 0);
        }
      }

      if (activeDraw && activeDraw.mode === 'lasso' && activeDraw.pts.length > 1) {
        liveCtx.save();
        liveCtx.strokeStyle = getComputedStyle(stage).getPropertyValue('--acc') || '#3d6bff';
        liveCtx.lineWidth = 2 / state.cam.scale;
        liveCtx.setLineDash([6 / state.cam.scale, 4 / state.cam.scale]);
        liveCtx.beginPath();
        liveCtx.moveTo(activeDraw.pts[0][0], activeDraw.pts[0][1]);
        for (var i = 1; i < activeDraw.pts.length; i++) {
          liveCtx.lineTo(activeDraw.pts[i][0], activeDraw.pts[i][1]);
        }
        liveCtx.stroke();
        liveCtx.restore();
      }

      if (activeDraw && (activeDraw.mode === 'erase-stroke' || activeDraw.mode === 'erase-area') && activeDraw.lastPt) {
        liveCtx.save();
        liveCtx.strokeStyle = '#c4203f';
        liveCtx.lineWidth = 1.6 / state.cam.scale;
        liveCtx.beginPath();
        liveCtx.arc(activeDraw.lastPt[0], activeDraw.lastPt[1], 14 / state.cam.scale, 0, Math.PI * 2);
        liveCtx.stroke();
        liveCtx.restore();
      }

      if (lassoSel && lassoSel.indices.size > 0) {
        var dx = lassoSel.drag ? lassoSel.drag.dx : 0;
        var dy = lassoSel.drag ? lassoSel.drag.dy : 0;
        if (lassoSel.drag) {
          lassoSel.indices.forEach(function (idx) {
            if (state.strokes[idx]) renderStroke(liveCtx, state.strokes[idx], dx, dy);
          });
        }
        var b = lassoSel.bbox;
        liveCtx.save();
        liveCtx.strokeStyle = getComputedStyle(stage).getPropertyValue('--acc') || '#3d6bff';
        liveCtx.fillStyle = 'rgba(61, 107, 255, 0.08)';
        liveCtx.lineWidth = 1.8 / state.cam.scale;
        liveCtx.setLineDash([6 / state.cam.scale, 4 / state.cam.scale]);
        var pad = 8 / state.cam.scale;
        liveCtx.fillRect(b[0] + dx - pad, b[1] + dy - pad, (b[2] - b[0]) + pad * 2, (b[3] - b[1]) + pad * 2);
        liveCtx.strokeRect(b[0] + dx - pad, b[1] + dy - pad, (b[2] - b[0]) + pad * 2, (b[3] - b[1]) + pad * 2);
        liveCtx.restore();
      }

      liveCtx.restore();
    }

    function computeLassoBbox(indices) {
      var x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
      indices.forEach(function (idx) {
        var s = state.strokes[idx];
        if (!s) return;
        var pts = strokeSamplePoints(s);
        for (var i = 0; i < pts.length; i++) {
          if (pts[i][0] < x1) x1 = pts[i][0];
          if (pts[i][1] < y1) y1 = pts[i][1];
          if (pts[i][0] > x2) x2 = pts[i][0];
          if (pts[i][1] > y2) y2 = pts[i][1];
        }
      });
      return [x1, y1, x2, y2];
    }

    function clearLasso() {
      lassoSel = null;
      lassoBar.hidden = true;
      redrawBg();
      redrawLive();
    }

    function notifyChange() {
      onChange(getState());
    }

    function resize() {
      var rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dpr = Math.min(3, window.devicePixelRatio || 1);
      cssW = rect.width;
      cssH = rect.height;
      bgCv.width = Math.round(cssW * dpr);
      bgCv.height = Math.round(cssH * dpr);
      liveCv.width = Math.round(cssW * dpr);
      liveCv.height = Math.round(cssH * dpr);
      redrawBg();
      redrawLive();
    }

    function undo() {
      if (!undoStack.length) return false;
      clearLasso();
      redoStack.push(cloneStrokes(state.strokes));
      state.strokes = undoStack.pop();
      updateUndoBtns();
      redrawBg();
      redrawLive();
      notifyChange();
      return true;
    }

    function redo() {
      if (!redoStack.length) return false;
      clearLasso();
      undoStack.push(cloneStrokes(state.strokes));
      state.strokes = redoStack.pop();
      updateUndoBtns();
      redrawBg();
      redrawLive();
      notifyChange();
      return true;
    }

    function eraseStrokeAt(pts) {
      var r = 14 / state.cam.scale;
      var hitIdx = [];
      for (var i = 0; i < state.strokes.length; i++) {
        if (strokeTouchesPoints(pts, state.strokes[i], r)) hitIdx.push(i);
      }
      if (!hitIdx.length) return;
      if (!activeDraw.savedUndo) { pushUndo(); activeDraw.savedUndo = true; }
      var hitSet = new Set(hitIdx);
      state.strokes = state.strokes.filter(function (_, idx) { return !hitSet.has(idx); });
      redrawBg();
    }

    function eraseAreaAt(pts) {
      var r = 14 / state.cam.scale;
      var changed = false;
      var nextStrokes = [];
      for (var i = 0; i < state.strokes.length; i++) {
        var s = state.strokes[i];
        if (!strokeTouchesPoints(pts, s, r)) {
          nextStrokes.push(s);
          continue;
        }
        changed = true;
        var srcPts = s.sh ? shapeToPoints(s.sh) : (s.p || []);
        var curSeg = [];
        for (var j = 0; j < srcPts.length; j++) {
          var q = srcPts[j];
          var inside = false;
          for (var ei = 0; ei < pts.length; ei++) {
            if (Math.hypot(q[0] - pts[ei][0], q[1] - pts[ei][1]) <= r + (s.w || 3) * 0.3) {
              inside = true;
              break;
            }
          }
          if (inside) {
            if (curSeg.length >= 2) {
              nextStrokes.push({ t: s.t, c: s.c, w: s.w, p: curSeg });
            }
            curSeg = [];
          } else {
            curSeg.push([q[0], q[1], q[2]]);
          }
        }
        if (curSeg.length >= 2 || (curSeg.length === 1 && srcPts.length === 1)) {
          nextStrokes.push({ t: s.t, c: s.c, w: s.w, p: curSeg });
        }
      }
      if (!changed) return;
      if (!activeDraw.savedUndo) { pushUndo(); activeDraw.savedUndo = true; }
      state.strokes = nextStrokes;
      redrawBg();
    }

    function getStagePt(ev) {
      var rect = liveCv.getBoundingClientRect();
      return [ev.clientX - rect.left, ev.clientY - rect.top];
    }

    function calcPressure(ev, prevWorld, curWorld, prevTs, curTs) {
      if (ev.pointerType === 'pen' && typeof ev.pressure === 'number' && ev.pressure > 0 && ev.pressure !== 0.5) {
        return Math.max(0.15, Math.min(1, ev.pressure));
      }
      if (ev.pointerType === 'pen' && typeof ev.pressure === 'number' && ev.pressure > 0) {
        // Some synthetic/basic pens always report 0.5; blend lightly with velocity
      }
      if (!prevWorld || !prevTs) return 0.55;
      var dt = Math.max(4, curTs - prevTs);
      var v = Math.hypot(curWorld[0] - prevWorld[0], curWorld[1] - prevWorld[1]) / dt; // px/ms
      var p = 0.85 - Math.min(0.55, v * 0.38);
      if (ev.pointerType === 'pen' && typeof ev.pressure === 'number' && ev.pressure > 0 && ev.pressure !== 0.5) {
        return ev.pressure;
      }
      return Math.max(0.22, Math.min(0.92, p));
    }

    function armShapeSnap() {
      clearTimeout(holdTimer);
      if (!activeDraw || activeDraw.mode !== 'stroke' || activeDraw.stroke.t !== 'pen' || activeDraw.stroke.sh) return;
      holdTimer = setTimeout(function () {
        if (!activeDraw || activeDraw.mode !== 'stroke') return;
        var sh = detectShape(activeDraw.stroke.p);
        if (sh) {
          activeDraw.stroke.sh = sh;
          activeDraw.snapped = true;
          redrawLive();
          showToast(sh.k === 'circle' ? '⭕ Nắn hình tròn' : (sh.k === 'arrow' ? '➔ Nắn mũi tên' : '📏 Nắn đoạn thẳng'));
        }
      }, 480);
    }

    function clampCam() {
      state.cam.scale = Math.max(0.5, Math.min(3.0, state.cam.scale));
      var minTx = -cssW * state.cam.scale * 0.8;
      var maxTx = cssW * 0.8;
      state.cam.tx = Math.max(minTx, Math.min(maxTx, state.cam.tx));
      state.cam.ty = Math.min(40, state.cam.ty);
    }

    // Block iPadOS callout / Scribble / scroll on canvas
    ['touchstart', 'touchmove', 'touchend'].forEach(function (evName) {
      liveCv.addEventListener(evName, function (e) { e.preventDefault(); }, { passive: false });
    });
    liveCv.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    liveCv.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (e.pointerType === 'pen') {
        penSeen = true; lastPenTs = performance.now();
        // tay đang tì sẵn trên giấy lúc bút chạm xuống: bỏ hết, đừng để nó kéo giấy
        touchMap.clear(); tapState = panState = pinchState = null;
      } else if (e.pointerType === 'touch' && ((activeDraw && activeDraw.pointerType === 'pen') || performance.now() - lastPenTs < 500)) return;
      if (!cssW || !cssH) resize();

      var sp = getStagePt(e);

      if (e.pointerType === 'touch') {
        touchMap.set(e.pointerId, { x: sp[0], y: sp[1] });
        if (!tapState) {
          tapState = { maxFingers: touchMap.size, startTs: performance.now(), moved: false };
        } else {
          tapState.maxFingers = Math.max(tapState.maxFingers, touchMap.size);
        }

        if (touchMap.size >= 2) {
          // Cancel accidental 1-finger stroke before second finger landed
          if (activeDraw && activeDraw.pointerType === 'touch') {
            clearTimeout(holdTimer);
            activeDraw = null;
            redrawLive();
          }
          if (touchMap.size === 2) {
            var arr = Array.from(touchMap.values());
            pinchState = {
              cx: (arr[0].x + arr[1].x) * 0.5,
              cy: (arr[0].y + arr[1].y) * 0.5,
              dist: Math.hypot(arr[1].x - arr[0].x, arr[1].y - arr[0].y) || 1,
              tx: state.cam.tx,
              ty: state.cam.ty,
              scale: state.cam.scale
            };
            panState = null;
          }
          return;
        }

        if (chiBut) {
          panState = { id: e.pointerId, sx: sp[0], sy: sp[1], tx: state.cam.tx, ty: state.cam.ty };
          return;
        }
      }

      try { liveCv.setPointerCapture(e.pointerId); } catch (_) {}
      var wp = screenToWorld(sp[0], sp[1]);

      // Check lasso drag inside selected bbox
      if (state.tool === 'lasso' && lassoSel && lassoSel.indices.size > 0) {
        var b = lassoSel.bbox;
        var pad = 12 / state.cam.scale;
        if (wp[0] >= b[0] - pad && wp[0] <= b[2] + pad && wp[1] >= b[1] - pad && wp[1] <= b[3] + pad) {
          lassoSel.drag = { sx: wp[0], sy: wp[1], dx: 0, dy: 0 };
          activeDraw = { id: e.pointerId, mode: 'lasso-drag', pointerType: e.pointerType };
          redrawBg();
          redrawLive();
          return;
        }
        clearLasso();
      }

      var sideErase = ((e.buttons & 32) > 0) || ((e.buttons & 2) > 0) || e.button === 2 || e.button === 5;
      var effectiveTool = sideErase ? 'erase-stroke' : state.tool;

      if (effectiveTool === 'erase-stroke' || effectiveTool === 'erase-area') {
        activeDraw = {
          id: e.pointerId,
          mode: effectiveTool,
          pointerType: e.pointerType,
          lastPt: wp,
          savedUndo: false
        };
        if (effectiveTool === 'erase-stroke') eraseStrokeAt([wp]);
        else eraseAreaAt([wp]);
        redrawLive();
        return;
      }

      if (effectiveTool === 'lasso') {
        clearLasso();
        activeDraw = {
          id: e.pointerId,
          mode: 'lasso',
          pointerType: e.pointerType,
          pts: [wp]
        };
        redrawLive();
        return;
      }

      var isHl = effectiveTool === 'hl';
      var baseW = isHl ? HL_SIZES[state.sizeIdx] : PEN_SIZES[state.sizeIdx];
      var col = isHl ? (state.color === 'ink' ? '#f5c518' : state.color) : state.color;
      var initPr = calcPressure(e, null, wp, 0, e.timeStamp);

      activeDraw = {
        id: e.pointerId,
        mode: 'stroke',
        pointerType: e.pointerType,
        lastTs: e.timeStamp,
        holdAnchor: wp,
        predicted: [],
        stroke: {
          t: isHl ? 'hl' : 'pen',
          c: col,
          w: baseW,
          p: [[wp[0], wp[1], initPr]]
        }
      };
      if (e.pointerType === 'pen' && !isHl) armShapeSnap();
      redrawLive();
    });

    liveCv.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'pen') lastPenTs = performance.now();
      var sp = getStagePt(e);

      if (e.pointerType === 'touch' && touchMap.has(e.pointerId)) {
        var prevT = touchMap.get(e.pointerId);
        if (tapState && Math.hypot(sp[0] - prevT.x, sp[1] - prevT.y) > 14) {
          tapState.moved = true;
        }
        touchMap.set(e.pointerId, { x: sp[0], y: sp[1] });

        if (touchMap.size >= 2 && pinchState) {
          var arr = Array.from(touchMap.values());
          var ncx = (arr[0].x + arr[1].x) * 0.5;
          var ncy = (arr[0].y + arr[1].y) * 0.5;
          var ndist = Math.hypot(arr[1].x - arr[0].x, arr[1].y - arr[0].y) || 1;
          var ratio = ndist / pinchState.dist;
          var nextScale = Math.max(0.5, Math.min(3.0, pinchState.scale * ratio));
          var wx = (pinchState.cx - pinchState.tx) / pinchState.scale;
          var wy = (pinchState.cy - pinchState.ty) / pinchState.scale;
          state.cam.scale = nextScale;
          state.cam.tx = ncx - wx * nextScale;
          state.cam.ty = ncy - wy * nextScale;
          clampCam();
          updateZoomPill();
          redrawBg();
          redrawLive();
          return;
        }

        if (panState && panState.id === e.pointerId) {
          if (!panState.keo) { // tì tay nhích nhẹ thì giấy đứng yên
            if (Math.hypot(sp[0] - panState.sx, sp[1] - panState.sy) < 12) return;
            panState.keo = true; panState.sx = sp[0]; panState.sy = sp[1];
            if (!penSeen && !daNhac) { daNhac = true; showToast('Đang chỉ nhận bút. Viết bằng tay thì tắt nút ✍️'); }
          }
          state.cam.tx = panState.tx + (sp[0] - panState.sx);
          state.cam.ty = panState.ty + (sp[1] - panState.sy);
          clampCam();
          updateZoomPill();
          redrawBg();
          redrawLive();
          return;
        }
      }

      if (!activeDraw || activeDraw.id !== e.pointerId) return;

      if (activeDraw.mode === 'lasso-drag' && lassoSel && lassoSel.drag) {
        var wDrag = screenToWorld(sp[0], sp[1]);
        lassoSel.drag.dx = wDrag[0] - lassoSel.drag.sx;
        lassoSel.drag.dy = wDrag[1] - lassoSel.drag.sy;
        redrawLive();
        return;
      }

      var coalesced = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null;
      var events = (coalesced && coalesced.length) ? coalesced : [e];

      if (activeDraw.mode === 'erase-stroke' || activeDraw.mode === 'erase-area') {
        for (var ei = 0; ei < events.length; ei++) {
          var esp = getStagePt(events[ei]);
          var ewp = screenToWorld(esp[0], esp[1]);
          var seg = denseLine(activeDraw.lastPt, ewp, 6 / state.cam.scale);
          if (activeDraw.mode === 'erase-stroke') eraseStrokeAt(seg);
          else eraseAreaAt(seg);
          activeDraw.lastPt = ewp;
        }
        redrawLive();
        return;
      }

      if (activeDraw.mode === 'lasso') {
        var lwp = screenToWorld(sp[0], sp[1]);
        var lastL = activeDraw.pts[activeDraw.pts.length - 1];
        if (Math.hypot(lwp[0] - lastL[0], lwp[1] - lastL[1]) >= 4 / state.cam.scale) {
          activeDraw.pts.push(lwp);
          redrawLive();
        }
        return;
      }

      if (activeDraw.mode === 'stroke') {
        if (activeDraw.snapped && activeDraw.stroke.sh) {
          var swp = screenToWorld(sp[0], sp[1]);
          var sh = activeDraw.stroke.sh;
          if (sh.k === 'line' || sh.k === 'arrow') {
            sh.d[2] = swp[0];
            sh.d[3] = swp[1];
          } else if (sh.k === 'circle') {
            sh.d[2] = Math.max(8, Math.hypot(swp[0] - sh.d[0], swp[1] - sh.d[1]));
          }
          redrawLive();
          return;
        }

        for (var i = 0; i < events.length; i++) {
          var ev = events[i];
          var csp = getStagePt(ev);
          var cwp = screenToWorld(csp[0], csp[1]);
          var prevPt = activeDraw.stroke.p[activeDraw.stroke.p.length - 1];
          var pr = calcPressure(ev, prevPt, cwp, activeDraw.lastTs, ev.timeStamp);
          activeDraw.lastTs = ev.timeStamp;
          if (Math.hypot(cwp[0] - prevPt[0], cwp[1] - prevPt[1]) >= 0.8 || events.length === 1) {
            activeDraw.stroke.p.push([cwp[0], cwp[1], pr]);
          }
          if (activeDraw.holdAnchor && Math.hypot(cwp[0] - activeDraw.holdAnchor[0], cwp[1] - activeDraw.holdAnchor[1]) > 5 / state.cam.scale) {
            activeDraw.holdAnchor = cwp;
            if (activeDraw.pointerType === 'pen' && activeDraw.stroke.t === 'pen') armShapeSnap();
          }
        }

        activeDraw.predicted = [];
        if (typeof e.getPredictedEvents === 'function') {
          var preds = e.getPredictedEvents();
          if (preds && preds.length) {
            var tail = activeDraw.stroke.p[activeDraw.stroke.p.length - 1];
            for (var pi = 0; pi < Math.min(3, preds.length); pi++) {
              var psp = getStagePt(preds[pi]);
              var pwp = screenToWorld(psp[0], psp[1]);
              activeDraw.predicted.push([pwp[0], pwp[1], tail[2]]);
            }
          }
        }
        redrawLive();
      }
    });

    function finishPointer(e) {
      if (e.pointerType === 'touch') {
        touchMap.delete(e.pointerId);
        if (panState && panState.id === e.pointerId) panState = null;
        if (touchMap.size < 2) pinchState = null;
        if (touchMap.size === 0 && tapState) {
          var dt = performance.now() - tapState.startTs;
          var penBusy = (activeDraw && activeDraw.pointerType === 'pen') || performance.now() - lastPenTs < 1500; // lòng bàn tay chạm lúc đang viết, không phải cử chỉ hoàn tác
          if (!tapState.moved && dt < 300 && e.type === 'pointerup' && !penBusy) {
            if (tapState.maxFingers === 2 && undo()) showToast('↶ Hoàn tác');
            else if (tapState.maxFingers === 3 && redo()) showToast('↷ Làm lại');
          }
          tapState = null;
        }
      }

      if (!activeDraw || activeDraw.id !== e.pointerId) return;
      clearTimeout(holdTimer);
      var draw = activeDraw;
      activeDraw = null;

      if (draw.mode === 'lasso-drag' && lassoSel && lassoSel.drag) {
        var dx = lassoSel.drag.dx, dy = lassoSel.drag.dy;
        lassoSel.drag = null;
        if (Math.hypot(dx, dy) > 1) {
          pushUndo();
          lassoSel.indices.forEach(function (idx) {
            var s = state.strokes[idx];
            if (!s) return;
            s.p.forEach(function (q) { q[0] += dx; q[1] += dy; });
            if (s.sh) {
              if (s.sh.k === 'circle') { s.sh.d[0] += dx; s.sh.d[1] += dy; }
              else { s.sh.d[0] += dx; s.sh.d[1] += dy; s.sh.d[2] += dx; s.sh.d[3] += dy; }
            }
          });
          lassoSel.bbox = computeLassoBbox(lassoSel.indices);
          notifyChange();
        }
        redrawBg();
        redrawLive();
        return;
      }

      if (draw.mode === 'erase-stroke' || draw.mode === 'erase-area') {
        if (draw.savedUndo) notifyChange();
        redrawLive();
        return;
      }

      if (draw.mode === 'lasso') {
        if (draw.pts.length >= 4) {
          var picked = new Set();
          for (var i = 0; i < state.strokes.length; i++) {
            var pts = strokeSamplePoints(state.strokes[i]);
            for (var j = 0; j < pts.length; j++) {
              if (pointInPoly(pts[j][0], pts[j][1], draw.pts)) {
                picked.add(i);
                break;
              }
            }
          }
          if (picked.size > 0) {
            lassoSel = { indices: picked, bbox: computeLassoBbox(picked), drag: null };
            lassoCntEl.textContent = picked.size + ' nét';
            lassoBar.hidden = false;
          }
        }
        redrawLive();
        return;
      }

      if (draw.mode === 'stroke' && draw.stroke) {
        var st = draw.stroke;
        // Check zig-zag scratch-to-erase (when pen or non-highlighter and not snapped)
        if (st.t === 'pen' && !st.sh && isScratchGesture(st.p)) {
          var densePts = [];
          for (var si = 1; si < st.p.length; si++) {
            densePts = densePts.concat(denseLine(st.p[si - 1], st.p[si], 5));
          }
          var hitList = [];
          for (var k = 0; k < state.strokes.length; k++) {
            if (strokeTouchesPoints(densePts, state.strokes[k], 9 / state.cam.scale) && mostlyInside(state.strokes[k], st.p)) {
              hitList.push(k);
            }
          }
          if (hitList.length > 0) {
            pushUndo();
            var hSet = new Set(hitList);
            state.strokes = state.strokes.filter(function (_, idx) { return !hSet.has(idx); });
            redrawBg();
            redrawLive();
            notifyChange();
            showToast('⌫ Đã xóa nét gạch');
            return;
          }
        }

        pushUndo();
        state.strokes.push(st);
        redrawBg();
        redrawLive();
        notifyChange();
      }
    }

    liveCv.addEventListener('pointerup', finishPointer);
    liveCv.addEventListener('pointercancel', finishPointer);

    // Wheel scroll / pinch-zoom
    liveCv.addEventListener('wheel', function (e) {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        var sp = getStagePt(e);
        var factor = e.deltaY < 0 ? 1.1 : 0.91;
        var nextScale = Math.max(0.5, Math.min(3.0, state.cam.scale * factor));
        var wx = (sp[0] - state.cam.tx) / state.cam.scale;
        var wy = (sp[1] - state.cam.ty) / state.cam.scale;
        state.cam.scale = nextScale;
        state.cam.tx = sp[0] - wx * nextScale;
        state.cam.ty = sp[1] - wy * nextScale;
      } else {
        state.cam.tx -= e.deltaX;
        state.cam.ty -= e.deltaY;
      }
      clampCam();
      updateZoomPill();
      redrawBg();
      redrawLive();
    }, { passive: false });

    // Toolbar actions
    containerEl.querySelectorAll('[data-ink-color]').forEach(function (btn) {
      btn.onclick = function () {
        state.color = btn.getAttribute('data-ink-color');
        if (state.tool !== 'pen' && state.tool !== 'hl') {
          setTool('pen');
        }
        containerEl.querySelectorAll('[data-ink-color]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
      };
    });

    function setTool(t) {
      state.tool = t;
      if (t !== 'lasso') clearLasso();
      containerEl.querySelectorAll('[data-ink-tool]').forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-ink-tool') === t);
      });
    }

    containerEl.querySelectorAll('[data-ink-tool]').forEach(function (btn) {
      btn.onclick = function () {
        setTool(btn.getAttribute('data-ink-tool'));
      };
    });

    containerEl.querySelectorAll('[data-ink-size]').forEach(function (btn) {
      btn.onclick = function () {
        state.sizeIdx = +btn.getAttribute('data-ink-size');
        containerEl.querySelectorAll('[data-ink-size]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
      };
    });

    var chiButBtn = containerEl.querySelector('[data-ink-chibut]');
    function veChiBut() {
      chiButBtn.innerHTML = '✍️ ' + (chiBut ? 'Chỉ bút' : 'Bút + tay');
      chiButBtn.classList.toggle('is-active', chiBut);
      chiButBtn.setAttribute('aria-pressed', chiBut);
    }
    chiButBtn.onclick = function () {
      chiBut = !chiBut;
      veChiBut();
      showToast(chiBut ? 'Chỉ bút viết được' : 'Tay cũng viết được');
      if (opts.onChiBut) opts.onChiBut(chiBut);
    };
    veChiBut();

    paperBtn.onclick = function () {
      var idx = PAPERS.findIndex(function (p) { return p.id === state.paper; });
      state.paper = PAPERS[(idx + 1) % PAPERS.length].id;
      updatePaperBtn();
      redrawBg();
      notifyChange();
    };

    undoBtn.onclick = function () { undo(); };
    redoBtn.onclick = function () { redo(); };

    clearBtn.onclick = function () {
      if (!state.strokes.length) return;
      if (!clearArmed) {
        clearArmed = true;
        clearBtn.classList.add('is-danger');
        clearBtn.textContent = 'Xóa?';
        clearTimeout(clearArmTimer);
        clearArmTimer = setTimeout(function () {
          clearArmed = false;
          clearBtn.classList.remove('is-danger');
          clearBtn.textContent = '🗑';
        }, 2200);
        return;
      }
      clearArmed = false;
      clearTimeout(clearArmTimer);
      clearBtn.classList.remove('is-danger');
      clearBtn.textContent = '🗑';
      reset(true);
    };

    zoomPill.onclick = function () {
      state.cam = { tx: 0, ty: 0, scale: 1 };
      updateZoomPill();
      redrawBg();
      redrawLive();
    };

    containerEl.querySelector('[data-lasso-del]').onclick = function () {
      if (!lassoSel || !lassoSel.indices.size) return;
      pushUndo();
      var delSet = lassoSel.indices;
      state.strokes = state.strokes.filter(function (_, idx) { return !delSet.has(idx); });
      clearLasso();
      notifyChange();
    };

    containerEl.querySelector('[data-lasso-esc]').onclick = clearLasso;

    // Theme & resize observers
    var themeObs = new MutationObserver(function () {
      redrawBg();
      redrawLive();
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    var darkMq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    var onMqChange = function () { redrawBg(); redrawLive(); };
    if (darkMq && darkMq.addEventListener) darkMq.addEventListener('change', onMqChange);

    var ro = new ResizeObserver(function () { requestAnimationFrame(resize); });
    ro.observe(stage);

    function loadState(st) {
      clearLasso();
      undoStack.length = 0;
      redoStack.length = 0;
      updateUndoBtns();
      if (st && typeof st === 'object') {
        state.strokes = cloneStrokes(st.strokes || []);
        state.paper = st.paper || 'dot';
      } else {
        state.strokes = [];
      }
      state.cam = { tx: 0, ty: 0, scale: 1 };
      updatePaperBtn();
      updateZoomPill();
      redrawBg();
      redrawLive();
    }

    function getState() {
      return {
        paper: state.paper,
        strokes: compressStrokes(state.strokes)
      };
    }

    function reset(pushHist) {
      clearLasso();
      if (pushHist && state.strokes.length) pushUndo();
      else if (!pushHist) {
        undoStack.length = 0;
        redoStack.length = 0;
        updateUndoBtns();
      }
      state.strokes = [];
      redrawBg();
      redrawLive();
      notifyChange();
    }

    loadState(opts.state);
    requestAnimationFrame(resize);

    return {
      resize: resize,
      setDe: setDe,
      getState: getState,
      loadState: loadState,
      reset: function () { reset(true); },
      undo: undo,
      redo: redo,
      destroy: function () {
        clearTimeout(holdTimer);
        clearTimeout(toastTimer);
        clearTimeout(clearArmTimer);
        themeObs.disconnect();
        if (darkMq && darkMq.removeEventListener) darkMq.removeEventListener('change', onMqChange);
        ro.disconnect();
        containerEl.innerHTML = '';
      }
    };
  }

  window.SCRATCH_INK = { create: create };
})();
