(function () {
  'use strict';

  function ensureCss() {
    if (typeof document === 'undefined') return;
    if (!document.querySelector('link[href*="scratch-tools.css"]')) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'css/scratch-tools.css';
      document.head.appendChild(link);
    }
  }

  function renderTex(el, tex, displayMode) {
    if (!el) return;
    if (typeof window !== 'undefined' && window.katex) {
      try {
        window.katex.render(tex, el, { throwOnError: false, displayMode: !!displayMode });
        return;
      } catch (_) {}
    }
    el.textContent = tex;
  }

  function escHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function fmt(num, dec) {
    if (!isFinite(num)) return String(num);
    if (Math.abs(num) < 1e-10) return '0';
    var d = dec !== undefined ? dec : 4;
    return Number(num.toFixed(d)).toString();
  }

  var FUNCS = {
    ln: Math.log,
    log: Math.log10 ? Math.log10 : function (v) { return Math.log(v) / Math.LN10; },
    sqrt: Math.sqrt,
    abs: Math.abs,
    exp: Math.exp,
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan
  };

  function compileExpr(raw, defaultVar) {
    var s = String(raw || '').replace(/(\d),(\d)/g, '$1.$2').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/√/g, 'sqrt');
    var tokens = [];
    var i = 0;
    while (i < s.length) {
      var ch = s[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/\d|\./.test(ch)) {
        var m = s.slice(i).match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
        if (!m) throw new Error('Số không hợp lệ');
        tokens.push({ t: 'num', v: parseFloat(m[0]) });
        i += m[0].length;
        continue;
      }
      if (/[a-zA-Zπ]/.test(ch)) {
        var idm = s.slice(i).match(/^[a-zA-Zπ]+/);
        var id = idm[0].toLowerCase();
        if (id === 'π') id = 'pi';
        if (!FUNCS[id] && id !== 'pi' && id.length > 1) {
          tokens.push({ t: 'id', v: id[0] });
          i += 1;
        } else {
          tokens.push({ t: 'id', v: id });
          i += idm[0].length;
        }
        continue;
      }
      if ('+-*/^()'.indexOf(ch) !== -1) {
        tokens.push({ t: ch, v: ch });
        i++;
        continue;
      }
      throw new Error('Ký tự lạ: ' + ch);
    }
    var out = [];
    for (var j = 0; j < tokens.length; j++) {
      var cur = tokens[j];
      if (j > 0) {
        var prev = tokens[j - 1];
        var prevVal = prev.t === 'num' || prev.t === ')' || (prev.t === 'id' && !FUNCS[prev.v]);
        var curStarts = cur.t === 'num' || cur.t === '(' || cur.t === 'id';
        if (prevVal && curStarts) out.push({ t: '*', v: '*' });
      }
      out.push(cur);
    }
    var pos = 0;
    function peek() { return out[pos]; }
    function take() { return out[pos++]; }
    function parseAdd() {
      var left = parseMul();
      while (peek() && (peek().t === '+' || peek().t === '-')) {
        var op = take().t;
        var right = parseMul();
        left = op === '+' ? (function (a, b) { return function (env) { return a(env) + b(env); }; })(left, right)
                          : (function (a, b) { return function (env) { return a(env) - b(env); }; })(left, right);
      }
      return left;
    }
    function parseMul() {
      var left = parseUnary();
      while (peek() && (peek().t === '*' || peek().t === '/')) {
        var op = take().t;
        var right = parseUnary();
        left = op === '*' ? (function (a, b) { return function (env) { return a(env) * b(env); }; })(left, right)
                          : (function (a, b) { return function (env) { return a(env) / b(env); }; })(left, right);
      }
      return left;
    }
    function parseUnary() {
      if (peek() && (peek().t === '+' || peek().t === '-')) {
        var op = take().t;
        var sub = parseUnary();
        return op === '-' ? function (env) { return -sub(env); } : sub;
      }
      return parsePow();
    }
    function parsePow() {
      var base = parseAtom();
      if (peek() && peek().t === '^') {
        take();
        var exp = parseUnary();
        return function (env) { return Math.pow(base(env), exp(env)); };
      }
      return base;
    }
    function parseAtom() {
      var tk = peek();
      if (!tk) throw new Error('Thiếu biểu thức');
      if (tk.t === 'num') { take(); var v = tk.v; return function () { return v; }; }
      if (tk.t === '(') {
        take();
        var inner = parseAdd();
        if (!peek() || peek().t !== ')') throw new Error('Thiếu ")"');
        take();
        return inner;
      }
      if (tk.t === 'id') {
        take();
        var name = tk.v;
        if (name === 'e') return function () { return Math.E; };
        if (name === 'pi') return function () { return Math.PI; };
        if (FUNCS[name]) {
          var fn = FUNCS[name];
          var arg = (peek() && peek().t === '(') ? parseAtom() : parseUnary();
          return function (env) { return fn(arg(env)); };
        }
        return function (env) {
          if (env && name in env) return env[name];
          if (defaultVar && env && defaultVar in env) return env[defaultVar];
          return 0;
        };
      }
      throw new Error('Lỗi gần "' + tk.v + '"');
    }
    var ast = parseAdd();
    if (pos < out.length) throw new Error('Dư "' + out[pos].v + '"');
    return ast;
  }

  function findRoots(fn, xmin, xmax) {
    var N = 260;
    var step = (xmax - xmin) / N;
    var roots = [];
    function bisect(a, b) {
      var fa = fn(a), fb = fn(b);
      if (!isFinite(fa) || !isFinite(fb)) return null;
      if (Math.abs(fa) < 1e-10) return a;
      if (Math.abs(fb) < 1e-10) return b;
      if (fa * fb > 0) return null;
      var lo = a, hi = b, flo = fa;
      for (var k = 0; k < 48; k++) {
        var mid = 0.5 * (lo + hi);
        var fm = fn(mid);
        if (!isFinite(fm)) break;
        if (Math.abs(fm) < 1e-11 || hi - lo < 1e-10) return mid;
        if (flo * fm <= 0) { hi = mid; }
        else { lo = mid; flo = fm; }
      }
      return 0.5 * (lo + hi);
    }
    function pushRoot(r) {
      if (r === null || !isFinite(r)) return;
      if (!roots.some(function (x) { return Math.abs(x - r) < 1e-4; })) roots.push(r);
    }

    var prevX = xmin, prevY = fn(xmin);
    for (var i = 1; i <= N; i++) {
      var x = xmin + i * step;
      var y = fn(x);
      if (isFinite(prevY) && isFinite(y)) {
        if (Math.abs(y) < 1e-7) pushRoot(x);
        if (prevY * y <= 0) pushRoot(bisect(prevX, x));
      }
      prevX = x; prevY = y;
    }
    return roots.sort(function (a, b) { return a - b; });
  }

  function findFixedPoints(exprStr, xmin, xmax) {
    var f = compileExpr(exprStr, 'x');
    var diffFn = function (x) { return f({ x: x }) - x; };
    var roots = findRoots(diffFn, xmin, xmax);
    var h = Math.max(1e-5, (xmax - xmin) * 1e-5);
    return roots.map(function (xs) {
      var fp = (f({ x: xs + h }) - f({ x: xs - h })) / (2 * h);
      var absFp = Math.abs(fp);
      return {
        x: xs,
        deriv: fp,
        absDeriv: absFp,
        status: absFp < 0.9999 ? 'stable' : (absFp > 1.0001 ? 'unstable' : 'neutral')
      };
    });
  }

  function phaseLine1D(exprStr, xmin, xmax) {
    var g = compileExpr(exprStr, 'x');
    var gFn = function (x) { return g({ x: x, y: x }); };
    var roots = findRoots(gFn, xmin, xmax);
    var h = Math.max(1e-5, (xmax - xmin) * 1e-5);
    var eq = roots.map(function (xs) {
      var gp = (gFn(xs + h) - gFn(xs - h)) / (2 * h);
      var leftVal = gFn(xs - Math.max(1e-3, (xmax - xmin) * 0.005));
      var rightVal = gFn(xs + Math.max(1e-3, (xmax - xmin) * 0.005));
      var status = 'neutral';
      if (leftVal > 0 && rightVal < 0) status = 'stable';
      else if (leftVal < 0 && rightVal > 0) status = 'unstable';
      else if ((leftVal > 0 && rightVal > 0) || (leftVal < 0 && rightVal < 0)) status = 'semi';
      return { x: xs, deriv: gp, status: status };
    });

    // Intervals between equilibria
    var pts = [xmin].concat(roots).concat([xmax]);
    var intervals = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1];
      if (b - a < 1e-6) continue;
      var mid = 0.5 * (a + b);
      var val = gFn(mid);
      intervals.push({ a: a, b: b, mid: mid, sign: val > 0 ? 1 : (val < 0 ? -1 : 0) });
    }
    return { gFn: gFn, equilibria: eq, intervals: intervals };
  }

  function logisticFitR(K, P0, t1, P1) {
    var A = (K - P0) / P0;
    var rhs = (K - P1) / P1;
    var r = Math.log(A / rhs) / t1;
    return { A: A, r: r };
  }

  function logisticValue(K, P0, r, t) {
    var A = (K - P0) / P0;
    return K / (1 + A * Math.exp(-r * t));
  }

  function logisticSolveT(K, P0, r, targetP) {
    if (targetP <= 0 || targetP >= K) return NaN;
    var A = (K - P0) / P0;
    var ratio = (K - targetP) / targetP;
    if (ratio <= 0 || A <= 0 || Math.abs(r) < 1e-12) return NaN;
    return Math.log(A / ratio) / r;
  }

  function classify2D(A) {
    var a = A[0][0], b = A[0][1], c = A[1][0], d = A[1][1];
    var tr = a + d;
    var det = a * d - b * c;
    var disc = tr * tr - 4 * det;
    var kind, stable;
    if (Math.abs(det) < 1e-9) {
      kind = 'Suy biến (det = 0)';
      stable = tr < 0 ? 'Trung tính' : 'Bất ổn';
    } else if (det < 0) {
      kind = 'Điểm yên ngựa';
      stable = 'Bất ổn';
    } else if (disc > 1e-9) {
      kind = tr < 0 ? 'Nút hút (ổn định)' : 'Nút đẩy (bất ổn)';
      stable = tr < 0 ? 'Ổn định' : 'Bất ổn';
    } else if (Math.abs(disc) <= 1e-9) {
      kind = tr < 0 ? 'Nút suy biến (ổn định)' : 'Nút suy biến (bất ổn)';
      stable = tr < 0 ? 'Ổn định' : 'Bất ổn';
    } else {
      if (Math.abs(tr) < 1e-9) { kind = 'Tâm (Center)'; stable = 'Ổn định trung tính'; }
      else if (tr < 0) { kind = 'Xoáy hút (ổn định)'; stable = 'Ổn định'; }
      else { kind = 'Xoáy đẩy (bất ổn)'; stable = 'Bất ổn'; }
    }

    var evals;
    if (disc >= 0) {
      var sq = Math.sqrt(disc);
      evals = { complex: false, l1: (tr + sq) / 2, l2: (tr - sq) / 2 };
    } else {
      evals = { complex: true, re: tr / 2, im: Math.sqrt(-disc) / 2 };
    }
    return { tr: tr, det: det, disc: disc, evals: evals, kind: kind, stable: stable };
  }

  if (typeof window !== 'undefined') {
    window.SCRATCH_ENGINES = window.SCRATCH_ENGINES || {};
    window.SCRATCH_ENGINES.cobweb = {
      compileExpr: compileExpr,
      findFixedPoints: findFixedPoints,
      phaseLine1D: phaseLine1D,
      logisticFitR: logisticFitR,
      logisticValue: logisticValue,
      logisticSolveT: logisticSolveT,
      classify2D: classify2D
    };
  }

  function mount(el, ctx) {
    ensureCss();
    ctx = ctx || {};

    function defaultState() {
      return {
        tab: 'cobweb', // 'cobweb' | 'phase' | 'logistic' | 'ode2d'
        cwExpr: '3.2*x*(1-x)',
        cwX0: 0.25,
        cwMin: '0',
        cwMax: '1',
        cwN: '14',
        phExpr: 'x*(x-2)*(4-x)',
        phMin: '-1',
        phMax: '5',
        logK: '25000',
        logP0: '1500',
        logUseFit: true,
        logT1: '5',
        logP1: '5000',
        logR: '0.27305',
        logTmax: '25',
        logTargetP: '20000',
        logProbeT: 10,
        a00: '-1', a01: '2', a10: '-2', a11: '-1',
        odeRange: '4',
        odeSeedX: 2.2,
        odeSeedY: 1.4
      };
    }

    var S = Object.assign(defaultState(), ctx.state || {});

    function persist() {
      if (typeof ctx.save === 'function') ctx.save(Object.assign({}, S));
    }

    el.innerHTML = '';
    var root = document.createElement('div');
    root.className = 'st-root';
    root.innerHTML =
      '<div class="st-seg">' +
        '<button type="button" data-tab="cobweb">🕸️ Mạng nhện</button>' +
        '<button type="button" data-tab="phase">↔ Đường pha 1D</button>' +
        '<button type="button" data-tab="logistic">📈 Logistic</button>' +
        '<button type="button" data-tab="ode2d">🌀 Hệ 2D x\'=Ax</button>' +
      '</div>' +
      '<div id="cw-body"></div>';
    el.appendChild(root);
    var body = root.querySelector('#cw-body');

    function renderTab() {
      root.querySelectorAll('[data-tab]').forEach(function (b) {
        b.classList.toggle('on', b.getAttribute('data-tab') === S.tab);
      });
      body.innerHTML = '';
      if (S.tab === 'cobweb') renderCobweb();
      else if (S.tab === 'phase') renderPhase();
      else if (S.tab === 'logistic') renderLogistic();
      else renderOde2D();
    }

    // ===== 1. COBWEB =====
    function renderCobweb() {
      var card = document.createElement('div');
      card.className = 'st-card';
      card.innerHTML =
        '<div class="st-row">' +
          '<div class="st-field" style="flex:2 1 170px"><label>f(x)</label><input id="cw-f" value="' + escHtml(S.cwExpr) + '"></div>' +
          '<div class="st-field" style="flex:1 1 75px"><label>x₀ (kéo trên trục)</label><input id="cw-x0" inputmode="decimal" value="' + fmt(S.cwX0, 3) + '"></div>' +
          '<div class="st-field" style="flex:1 1 60px"><label>min</label><input id="cw-min" inputmode="decimal" value="' + escHtml(S.cwMin) + '"></div>' +
          '<div class="st-field" style="flex:1 1 60px"><label>max</label><input id="cw-max" inputmode="decimal" value="' + escHtml(S.cwMax) + '"></div>' +
        '</div>' +
        '<div class="st-row">' +
          '<button type="button" class="sm" data-cwp="3.2*x*(1-x)" data-a="0" data-b="1" data-x="0.25">t26: 3.2x(1-x)</button>' +
          '<button type="button" class="sm" data-cwp="(x^2+2)/3" data-a="0" data-b="2.6" data-x="1.5">t19: (x²+2)/3</button>' +
          '<button type="button" class="sm" data-cwp="2.7*x*(1-x)" data-a="0" data-b="1" data-x="0.2">Logistic r=2.7</button>' +
        '</div>' +
        '<div class="st-stage"><svg id="cw-svg" viewBox="0 0 560 320" role="img" aria-label="Đồ thị mạng nhện"></svg></div>' +
        '<div class="st-katex-box" id="cw-kx"></div>';
      body.appendChild(card);

      var svg = card.querySelector('#cw-svg');
      var kxEl = card.querySelector('#cw-kx');
      var fInp = card.querySelector('#cw-f');
      var x0Inp = card.querySelector('#cw-x0');
      var minInp = card.querySelector('#cw-min');
      var maxInp = card.querySelector('#cw-max');

      var W = 560, H = 320, padL = 44, padR = 18, padT = 18, padB = 34;

      function draw() {
        var xmin = parseFloat(minInp.value.replace(',', '.'));
        var xmax = parseFloat(maxInp.value.replace(',', '.'));
        if (!isFinite(xmin) || !isFinite(xmax) || xmax <= xmin) { xmin = 0; xmax = 1; }
        var x0 = Number(S.cwX0);
        if (!isFinite(x0)) x0 = (xmin + xmax) / 2;

        var sx = function (x) { return padL + ((x - xmin) / (xmax - xmin)) * (W - padL - padR); };
        var sy = function (y) { return H - padB - ((y - xmin) / (xmax - xmin)) * (H - padT - padB); };

        try {
          var f = compileExpr(fInp.value, 'x');
          var parts = [];
          // Grid
          for (var g = 0; g <= 4; g++) {
            var val = xmin + (g / 4) * (xmax - xmin);
            var gx = sx(val).toFixed(1), gy = sy(val).toFixed(1);
            parts.push('<line x1="' + gx + '" y1="' + padT + '" x2="' + gx + '" y2="' + (H - padB) + '" stroke="var(--st-line)" stroke-dasharray="3 3"/>');
            parts.push('<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '" stroke="var(--st-line)" stroke-dasharray="3 3"/>');
            parts.push('<text x="' + gx + '" y="' + (H - padB + 16) + '" text-anchor="middle" font-size="10.5" fill="var(--st-mut)">' + fmt(val, 2) + '</text>');
            parts.push('<text x="' + (padL - 6) + '" y="' + (Number(gy) + 4) + '" text-anchor="end" font-size="10.5" fill="var(--st-mut)">' + fmt(val, 2) + '</text>');
          }
          // y = x diagonal
          parts.push('<line x1="' + sx(xmin) + '" y1="' + sy(xmin) + '" x2="' + sx(xmax) + '" y2="' + sy(xmax) + '" stroke="var(--st-mut)" stroke-width="1.8" stroke-dasharray="6 4"/>');

          // Curve y = f(x)
          var curvePts = [];
          for (var k = 0; k <= 180; k++) {
            var xv = xmin + (k / 180) * (xmax - xmin);
            var yv = f({ x: xv });
            if (isFinite(yv)) {
              var cy = Math.max(padT - 10, Math.min(H - padB + 10, sy(yv)));
              curvePts.push(sx(xv).toFixed(1) + ',' + cy.toFixed(1));
            }
          }
          if (curvePts.length > 1) {
            parts.push('<polyline fill="none" stroke="var(--st-acc)" stroke-width="2.6" points="' + curvePts.join(' ') + '"/>');
          }

          // Cobweb polyline
          var cx = x0;
          var cwPts = [sx(cx).toFixed(1) + ',' + sy(xmin).toFixed(1)];
          var steps = Math.max(1, Math.min(40, parseInt(S.cwN, 10) || 14));
          for (var sIdx = 0; sIdx < steps; sIdx++) {
            var fx = f({ x: cx });
            if (!isFinite(fx) || Math.abs(fx) > 1e6) break;
            var px = sx(cx), py = sy(fx);
            cwPts.push(px.toFixed(1) + ',' + py.toFixed(1));
            var qx = sx(fx), qy = sy(fx);
            cwPts.push(qx.toFixed(1) + ',' + qy.toFixed(1));
            cx = fx;
          }
          parts.push('<polyline fill="none" stroke="var(--st-r)" stroke-width="1.9" opacity="0.9" points="' + cwPts.join(' ') + '"/>');

          // Fixed points
          var fps = findFixedPoints(fInp.value, xmin, xmax);
          fps.forEach(function (fp) {
            var col = fp.status === 'stable' ? 'var(--st-ok)' : (fp.status === 'unstable' ? 'var(--st-bad)' : 'var(--st-warn)');
            parts.push('<circle cx="' + sx(fp.x).toFixed(1) + '" cy="' + sy(fp.x).toFixed(1) + '" r="6" fill="' + col + '" stroke="#fff" stroke-width="1.8"/>');
          });

          // Draggable x0 thumb on bottom axis
          var hx = Math.max(padL, Math.min(W - padR, sx(x0)));
          var hy = H - padB;
          parts.push('<g id="cw-thumb" style="cursor:ew-resize">');
          parts.push('<circle cx="' + hx.toFixed(1) + '" cy="' + hy + '" r="24" fill="transparent"/>');
          parts.push('<circle cx="' + hx.toFixed(1) + '" cy="' + hy + '" r="9" fill="var(--st-r)" stroke="#fff" stroke-width="2.5"/>');
          parts.push('<text x="' + hx.toFixed(1) + '" y="' + (hy - 13) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--st-r)">x₀=' + fmt(x0, 2) + '</text>');
          parts.push('</g>');

          svg.innerHTML = parts.join('');

          var tex = fps.length
            ? fps.map(function (fp) {
                var tag = fp.status === 'stable' ? '\\text{ổn định}' : (fp.status === 'unstable' ? '\\text{bất ổn}' : '\\text{biên}');
                return 'x^*=' + fmt(fp.x, 3) + ',\\;|f\'(x^*)|=' + fmt(fp.absDeriv, 3) + (fp.absDeriv < 1 ? '<1' : '>1') + '\\;(' + tag + ')';
              }).join('\\\\ ')
            : '\\text{Không có điểm bất động trong } [' + fmt(xmin, 2) + ', ' + fmt(xmax, 2) + ']';
          renderTex(kxEl, tex, true);
        } catch (err) {
          svg.innerHTML = '<text x="280" y="160" text-anchor="middle" fill="var(--st-bad)" font-size="13">' + escHtml(err.message) + '</text>';
          kxEl.textContent = '';
        }
      }

      var dragging = false;
      function updateFromClientX(clientX) {
        var rect = svg.getBoundingClientRect();
        var px = ((clientX - rect.left) / Math.max(1, rect.width)) * W;
        var xmin = parseFloat(minInp.value.replace(',', '.')) || 0;
        var xmax = parseFloat(maxInp.value.replace(',', '.')) || 1;
        var ratio = Math.max(0, Math.min(1, (px - padL) / (W - padL - padR)));
        S.cwX0 = xmin + ratio * (xmax - xmin);
        x0Inp.value = fmt(S.cwX0, 3);
        persist();
        draw();
      }

      svg.addEventListener('pointerdown', function (ev) {
        dragging = true;
        if (svg.setPointerCapture) { try { svg.setPointerCapture(ev.pointerId); } catch (_) {} }
        updateFromClientX(ev.clientX);
      });
      svg.addEventListener('pointermove', function (ev) {
        if (dragging) updateFromClientX(ev.clientX);
      });
      svg.addEventListener('pointerup', function () { dragging = false; });
      svg.addEventListener('pointercancel', function () { dragging = false; });

      [fInp, minInp, maxInp].forEach(function (inp) {
        inp.oninput = function () {
          S.cwExpr = fInp.value; S.cwMin = minInp.value; S.cwMax = maxInp.value;
          persist(); draw();
        };
      });
      x0Inp.oninput = function () {
        var v = parseFloat(x0Inp.value.replace(',', '.'));
        if (isFinite(v)) { S.cwX0 = v; persist(); draw(); }
      };
      card.querySelectorAll('[data-cwp]').forEach(function (b) {
        b.onclick = function () {
          fInp.value = S.cwExpr = b.getAttribute('data-cwp');
          minInp.value = S.cwMin = b.getAttribute('data-a');
          maxInp.value = S.cwMax = b.getAttribute('data-b');
          S.cwX0 = parseFloat(b.getAttribute('data-x'));
          x0Inp.value = fmt(S.cwX0, 3);
          persist(); draw();
        };
      });
      draw();
    }

    // ===== 2. PHASE LINE 1D =====
    function renderPhase() {
      var card = document.createElement('div');
      card.className = 'st-card';
      card.innerHTML =
        '<div class="st-row">' +
          '<div class="st-field" style="flex:2 1 180px"><label>dx/dt = g(x)</label><input id="ph-g" value="' + escHtml(S.phExpr) + '"></div>' +
          '<div class="st-field" style="flex:1 1 70px"><label>min</label><input id="ph-min" inputmode="decimal" value="' + escHtml(S.phMin) + '"></div>' +
          '<div class="st-field" style="flex:1 1 70px"><label>max</label><input id="ph-max" inputmode="decimal" value="' + escHtml(S.phMax) + '"></div>' +
        '</div>' +
        '<div class="st-row">' +
          '<button type="button" class="sm" data-php="x*(x-2)*(4-x)" data-a="-1" data-b="5">t33: y(y-2)(4-y)</button>' +
          '<button type="button" class="sm" data-php="0.5*x*(1-x/10)-0.8" data-a="0" data-b="11">t09: Thu hoạch</button>' +
        '</div>' +
        '<div class="st-stage"><svg id="ph-svg" viewBox="0 0 560 270" role="img" aria-label="Đồ thị g(x) và đường pha 1 chiều"></svg></div>' +
        '<div class="st-katex-box" id="ph-kx"></div>';
      body.appendChild(card);

      var svg = card.querySelector('#ph-svg');
      var kxEl = card.querySelector('#ph-kx');
      var gInp = card.querySelector('#ph-g');
      var minInp = card.querySelector('#ph-min');
      var maxInp = card.querySelector('#ph-max');

      function draw() {
        S.phExpr = gInp.value; S.phMin = minInp.value; S.phMax = maxInp.value;
        persist();
        var xmin = parseFloat(S.phMin.replace(',', '.')), xmax = parseFloat(S.phMax.replace(',', '.'));
        if (!isFinite(xmin) || !isFinite(xmax) || xmax <= xmin) { xmin = -1; xmax = 5; }
        var W = 560, H = 270, padL = 44, padR = 18, padT = 18, graphB = 195, phaseY = 236;
        var sx = function (x) { return padL + ((x - xmin) / (xmax - xmin)) * (W - padL - padR); };

        try {
          var res = phaseLine1D(S.phExpr, xmin, xmax);
          var ys = [];
          for (var i = 0; i <= 180; i++) {
            var xv = xmin + (i / 180) * (xmax - xmin);
            var yv = res.gFn(xv);
            if (isFinite(yv)) ys.push(yv);
          }
          var minY = Math.min(0, Math.min.apply(null, ys));
          var maxY = Math.max(0, Math.max.apply(null, ys));
          if (Math.abs(maxY - minY) < 1e-6) { minY -= 1; maxY += 1; }
          var sy = function (y) { return graphB - ((y - minY) / (maxY - minY)) * (graphB - padT); };

          var parts = [
            '<defs>' +
              '<marker id="ph-arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">' +
                '<path d="M1,1 L9,5 L1,9 z" fill="var(--st-r)"/>' +
              '</marker>' +
            '</defs>'
          ];
          // g(x)=0 axis
          parts.push('<line x1="' + padL + '" y1="' + sy(0).toFixed(1) + '" x2="' + (W - padR) + '" y2="' + sy(0).toFixed(1) + '" stroke="var(--st-mut)" stroke-width="1.5" stroke-dasharray="4 4"/>');

          // Curve g(x)
          var pts = [];
          for (var k = 0; k <= 180; k++) {
            var xx = xmin + (k / 180) * (xmax - xmin);
            var yy = res.gFn(xx);
            if (isFinite(yy)) pts.push(sx(xx).toFixed(1) + ',' + sy(yy).toFixed(1));
          }
          parts.push('<polyline fill="none" stroke="var(--st-acc)" stroke-width="2.5" points="' + pts.join(' ') + '"/>');

          // Phase line axis at phaseY
          parts.push('<line x1="' + padL + '" y1="' + phaseY + '" x2="' + (W - padR) + '" y2="' + phaseY + '" stroke="var(--st-ink)" stroke-width="2.2"/>');
          parts.push('<text x="' + (padL - 8) + '" y="' + (phaseY + 4) + '" text-anchor="end" font-size="11" font-weight="800" fill="var(--st-mut)">Pha</text>');

          // Directional arrows on phase line
          res.intervals.forEach(function (iv) {
            if (iv.sign === 0) return;
            var cx = sx(iv.mid);
            var dir = iv.sign > 0 ? 1 : -1;
            var len = Math.min(18, Math.max(8, (sx(iv.b) - sx(iv.a)) * 0.28));
            parts.push('<line x1="' + (cx - dir * len).toFixed(1) + '" y1="' + phaseY + '" x2="' + (cx + dir * len).toFixed(1) + '" y2="' + phaseY + '" stroke="var(--st-r)" stroke-width="2.8" marker-end="url(#ph-arr)"/>');
          });

          // Equilibria dots on both y=0 and phase line
          res.equilibria.forEach(function (eq) {
            var col = eq.status === 'stable' ? 'var(--st-ok)' : (eq.status === 'unstable' ? 'var(--st-bad)' : 'var(--st-warn)');
            var ex = sx(eq.x).toFixed(1);
            parts.push('<line x1="' + ex + '" y1="' + sy(0).toFixed(1) + '" x2="' + ex + '" y2="' + phaseY + '" stroke="' + col + '" stroke-dasharray="3 3" opacity="0.55"/>');
            parts.push('<circle cx="' + ex + '" cy="' + sy(0).toFixed(1) + '" r="5" fill="' + col + '"/>');
            parts.push('<circle cx="' + ex + '" cy="' + phaseY + '" r="7" fill="' + (eq.status === 'unstable' ? 'var(--st-bg)' : col) + '" stroke="' + col + '" stroke-width="3"/>');
            parts.push('<text x="' + ex + '" y="' + (phaseY + 22) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--st-ink)">' + fmt(eq.x, 2) + '</text>');
          });

          svg.innerHTML = parts.join('');
          var tex = res.equilibria.length
            ? res.equilibria.map(function (eq) {
                var lb = eq.status === 'stable' ? '\\text{ổn định}' : (eq.status === 'unstable' ? '\\text{bất ổn}' : '\\text{bán ổn}');
                return 'x^*=' + fmt(eq.x, 3) + '\\;(' + lb + ',\\;g\'=' + fmt(eq.deriv, 2) + ')';
              }).join('\\\\ ')
            : '\\text{Không có điểm cân bằng trong đoạn này}';
          renderTex(kxEl, tex, true);
        } catch (err) {
          svg.innerHTML = '<text x="280" y="135" text-anchor="middle" fill="var(--st-bad)" font-size="13">' + escHtml(err.message) + '</text>';
          kxEl.textContent = '';
        }
      }

      [gInp, minInp, maxInp].forEach(function (i) { i.oninput = draw; });
      card.querySelectorAll('[data-php]').forEach(function (b) {
        b.onclick = function () {
          gInp.value = b.getAttribute('data-php');
          minInp.value = b.getAttribute('data-a');
          maxInp.value = b.getAttribute('data-b');
          draw();
        };
      });
      draw();
    }

    // ===== 3. LOGISTIC =====
    function renderLogistic() {
      var card = document.createElement('div');
      card.className = 'st-card';
      card.innerHTML =
        '<div class="st-grid3">' +
          '<div class="st-field"><label>Sức chứa K</label><input id="lg-k" inputmode="decimal" value="' + escHtml(S.logK) + '"></div>' +
          '<div class="st-field"><label>Ban đầu P₀</label><input id="lg-p0" inputmode="decimal" value="' + escHtml(S.logP0) + '"></div>' +
          '<div class="st-field"><label>Cách nhập r</label><button type="button" id="lg-mode" class="sm ' + (S.logUseFit ? 'on' : '') + '">' + (S.logUseFit ? 'Từ (t₁, P₁)' : 'Nhập r thẳng') + '</button></div>' +
        '</div>' +
        '<div class="st-grid3" id="lg-r-row"></div>' +
        '<div class="st-row">' +
          '<div class="st-field" style="flex:1 1 120px"><label>Tìm t khi P =</label><input id="lg-tp" inputmode="decimal" value="' + escHtml(S.logTargetP) + '"></div>' +
          '<div class="st-field" style="flex:1 1 90px"><label>Tối đa t</label><input id="lg-tmax" inputmode="decimal" value="' + escHtml(S.logTmax) + '"></div>' +
          '<span class="st-badge ok" id="lg-probe-badge" style="align-self:flex-end"></span>' +
        '</div>' +
        '<div class="st-stage"><svg id="lg-svg" viewBox="0 0 560 250" role="img" aria-label="Đồ thị tăng trưởng logistic"></svg></div>' +
        '<div class="st-katex-box" id="lg-kx"></div>';
      body.appendChild(card);

      var rRow = card.querySelector('#lg-r-row');
      var svg = card.querySelector('#lg-svg');
      var kxEl = card.querySelector('#lg-kx');
      var probeBadge = card.querySelector('#lg-probe-badge');
      var kInp = card.querySelector('#lg-k');
      var p0Inp = card.querySelector('#lg-p0');
      var tpInp = card.querySelector('#lg-tp');
      var tmaxInp = card.querySelector('#lg-tmax');

      function buildRInputs() {
        if (S.logUseFit) {
          rRow.innerHTML =
            '<div class="st-field"><label>Thời điểm t₁</label><input id="lg-t1" inputmode="decimal" value="' + escHtml(S.logT1) + '"></div>' +
            '<div class="st-field"><label>Giá trị P(t₁)</label><input id="lg-p1" inputmode="decimal" value="' + escHtml(S.logP1) + '"></div>' +
            '<div class="st-field"><label>r tính được</label><input id="lg-rout" readonly value=""></div>';
          rRow.querySelector('#lg-t1').oninput = function (e) { S.logT1 = e.target.value; update(); };
          rRow.querySelector('#lg-p1').oninput = function (e) { S.logP1 = e.target.value; update(); };
        } else {
          rRow.innerHTML =
            '<div class="st-field"><label>Tốc độ r</label><input id="lg-r" inputmode="decimal" value="' + escHtml(S.logR) + '"></div>';
          rRow.querySelector('#lg-r').oninput = function (e) { S.logR = e.target.value; update(); };
        }
      }

      function num(v) { return parseFloat(String(v).replace(',', '.')); }

      function update() {
        S.logK = kInp.value; S.logP0 = p0Inp.value; S.logTargetP = tpInp.value; S.logTmax = tmaxInp.value;
        persist();
        var K = num(S.logK), P0 = num(S.logP0), tmax = Math.max(1, num(S.logTmax) || 25);
        var targetP = num(S.logTargetP);
        var rVal = num(S.logR);
        var A = (K - P0) / P0;
        if (S.logUseFit) {
          var t1 = num(S.logT1), P1 = num(S.logP1);
          var fit = logisticFitR(K, P0, t1, P1);
          rVal = fit.r;
          var rout = rRow.querySelector('#lg-rout');
          if (rout) rout.value = isFinite(rVal) ? fmt(rVal, 5) : '—';
        }
        var tFound = logisticSolveT(K, P0, rVal, targetP);
        var probeT = Math.max(0, Math.min(tmax, Number(S.logProbeT) || 0));
        var probeP = logisticValue(K, P0, rVal, probeT);
        probeBadge.textContent = 'P(' + fmt(probeT, 2) + ') = ' + fmt(probeP, 1);

        var W = 560, H = 250, padL = 56, padR = 18, padT = 18, padB = 32;
        var sx = function (t) { return padL + (t / tmax) * (W - padL - padR); };
        var sy = function (p) { return H - padB - (p / Math.max(1, K * 1.06)) * (H - padT - padB); };

        var parts = [];
        // Carrying capacity K line
        parts.push('<line x1="' + padL + '" y1="' + sy(K).toFixed(1) + '" x2="' + (W - padR) + '" y2="' + sy(K).toFixed(1) + '" stroke="var(--st-ok)" stroke-dasharray="5 4"/>');
        parts.push('<text x="' + (padL + 6) + '" y="' + (sy(K) - 5).toFixed(1) + '" font-size="11" font-weight="800" fill="var(--st-ok)">K = ' + fmt(K, 0) + '</text>');

        // Curve P(t)
        var pts = [];
        for (var i = 0; i <= 140; i++) {
          var tv = (i / 140) * tmax;
          var pv = logisticValue(K, P0, rVal, tv);
          if (isFinite(pv)) pts.push(sx(tv).toFixed(1) + ',' + sy(pv).toFixed(1));
        }
        parts.push('<polyline fill="none" stroke="var(--st-acc)" stroke-width="2.8" points="' + pts.join(' ') + '"/>');

        // Target point (tFound, targetP)
        if (isFinite(tFound) && tFound >= 0 && tFound <= tmax) {
          parts.push('<line x1="' + sx(tFound).toFixed(1) + '" y1="' + sy(targetP).toFixed(1) + '" x2="' + sx(tFound).toFixed(1) + '" y2="' + (H - padB) + '" stroke="var(--st-r)" stroke-dasharray="4 3"/>');
          parts.push('<circle cx="' + sx(tFound).toFixed(1) + '" cy="' + sy(targetP).toFixed(1) + '" r="6" fill="var(--st-r)" stroke="#fff" stroke-width="2"/>');
        }

        // Probe crosshair
        if (isFinite(probeP)) {
          parts.push('<line x1="' + sx(probeT).toFixed(1) + '" y1="' + padT + '" x2="' + sx(probeT).toFixed(1) + '" y2="' + (H - padB) + '" stroke="var(--st-xs)" opacity="0.45"/>');
          parts.push('<circle cx="' + sx(probeT).toFixed(1) + '" cy="' + sy(probeP).toFixed(1) + '" r="6" fill="var(--st-xs)"/>');
        }
        parts.push('<text x="' + padL + '" y="' + (H - 8) + '" font-size="11" fill="var(--st-mut)">t = 0</text>');
        parts.push('<text x="' + (W - padR) + '" y="' + (H - 8) + '" text-anchor="end" font-size="11" fill="var(--st-mut)">t = ' + fmt(tmax, 1) + '</text>');
        svg.innerHTML = parts.join('');

        var tex = 'A = \\frac{K-P_0}{P_0} = ' + fmt(A, 4) + ',\\quad r \\approx ' + fmt(rVal, 5) +
          '\\\\ P(t)=\\dfrac{' + fmt(K, 0) + '}{1+' + fmt(A, 3) + 'e^{-' + fmt(rVal, 4) + 't}}' +
          (isFinite(tFound) ? ',\\quad P=' + fmt(targetP, 0) + ' \\Rightarrow t \\approx ' + fmt(tFound, 2) : '');
        renderTex(kxEl, tex, true);
      }

      var dragging = false;
      function moveProbe(clientX) {
        var rect = svg.getBoundingClientRect();
        var px = ((clientX - rect.left) / Math.max(1, rect.width)) * 560;
        var tmax = Math.max(1, num(tmaxInp.value) || 25);
        S.logProbeT = Math.max(0, Math.min(tmax, ((px - 56) / (560 - 56 - 18)) * tmax));
        update();
      }
      svg.addEventListener('pointerdown', function (ev) { dragging = true; moveProbe(ev.clientX); });
      svg.addEventListener('pointermove', function (ev) { if (dragging) moveProbe(ev.clientX); });
      svg.addEventListener('pointerup', function () { dragging = false; });

      card.querySelector('#lg-mode').onclick = function (ev) {
        S.logUseFit = !S.logUseFit;
        ev.target.classList.toggle('on', S.logUseFit);
        ev.target.textContent = S.logUseFit ? 'Từ (t₁, P₁)' : 'Nhập r thẳng';
        buildRInputs();
        update();
      };
      [kInp, p0Inp, tpInp, tmaxInp].forEach(function (i) { i.oninput = update; });
      buildRInputs();
      update();
    }

    // ===== 4. 2D LINEAR ODE x' = Ax =====
    function renderOde2D() {
      var card = document.createElement('div');
      card.className = 'st-card';
      card.innerHTML =
        '<div class="st-row" style="align-items:flex-start">' +
          '<div class="st-mat-wrap"><div class="st-mat-grid" style="grid-template-columns:repeat(2,70px)">' +
            '<input id="o2-00" inputmode="decimal" value="' + escHtml(S.a00) + '">' +
            '<input id="o2-01" inputmode="decimal" value="' + escHtml(S.a01) + '">' +
            '<input id="o2-10" inputmode="decimal" value="' + escHtml(S.a10) + '">' +
            '<input id="o2-11" inputmode="decimal" value="' + escHtml(S.a11) + '">' +
          '</div></div>' +
          '<div class="st-row">' +
            '<button type="button" class="sm" data-o2="-1,2,-2,-1">Xoáy hút</button>' +
            '<button type="button" class="sm" data-o2="1,2,2,1">Yên ngựa</button>' +
            '<button type="button" class="sm" data-o2="0,2,-2,0">Tâm</button>' +
          '</div>' +
        '</div>' +
        '<div class="st-katex-box" id="o2-kx"></div>' +
        '<div class="st-stage"><svg id="o2-svg" viewBox="0 0 560 300" role="img" aria-label="Trường hướng và quỹ đạo pha 2D"></svg></div>' +
        '<p class="st-hint">Chạm hoặc kéo trên mặt phẳng pha để thả điểm đầu (x₀, y₀).</p>';
      body.appendChild(card);

      var svg = card.querySelector('#o2-svg');
      var kxEl = card.querySelector('#o2-kx');
      var ids = ['o2-00', 'o2-01', 'o2-10', 'o2-11'];
      var els = ids.map(function (id) { return card.querySelector('#' + id); });

      function draw() {
        S.a00 = els[0].value; S.a01 = els[1].value; S.a10 = els[2].value; S.a11 = els[3].value;
        persist();
        var A = [
          [parseFloat(S.a00) || 0, parseFloat(S.a01) || 0],
          [parseFloat(S.a10) || 0, parseFloat(S.a11) || 0]
        ];
        var cls = classify2D(A);
        var eigTex = cls.evals.complex
          ? '\\lambda = ' + fmt(cls.evals.re, 3) + ' \\pm ' + fmt(cls.evals.im, 3) + 'i'
          : '\\lambda_1 = ' + fmt(cls.evals.l1, 3) + ',\\; \\lambda_2 = ' + fmt(cls.evals.l2, 3);
        renderTex(kxEl, '\\operatorname{tr}=' + fmt(cls.tr, 3) + ',\\;\\det=' + fmt(cls.det, 3) + ',\\; ' + eigTex + ' \\Rightarrow \\textbf{' + cls.kind + '}', true);

        var W = 560, H = 300, R = 4;
        var sx = function (x) { return W / 2 + (x / R) * (W / 2 - 20); };
        var sy = function (y) { return H / 2 - (y / R) * (H / 2 - 20); };

        var parts = [
          '<defs><marker id="o2-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M1,1 L7,4 L1,7 z" fill="var(--st-mut)"/></marker></defs>',
          '<line x1="20" y1="' + (H / 2) + '" x2="' + (W - 20) + '" y2="' + (H / 2) + '" stroke="var(--st-line)"/>',
          '<line x1="' + (W / 2) + '" y1="20" x2="' + (W / 2) + '" y2="' + (H - 20) + '" stroke="var(--st-line)"/>'
        ];

        // Direction field
        for (var gx = -3.2; gx <= 3.21; gx += 0.8) {
          for (var gy = -3.2; gy <= 3.21; gy += 0.8) {
            var vx = A[0][0] * gx + A[0][1] * gy;
            var vy = A[1][0] * gx + A[1][1] * gy;
            var len = Math.hypot(vx, vy);
            if (len < 1e-6) continue;
            var ux = (vx / len) * 11, uy = -(vy / len) * 11;
            var px = sx(gx), py = sy(gy);
            parts.push('<line x1="' + (px - ux * 0.4).toFixed(1) + '" y1="' + (py - uy * 0.4).toFixed(1) + '" x2="' + (px + ux * 0.6).toFixed(1) + '" y2="' + (py + uy * 0.6).toFixed(1) + '" stroke="var(--st-mut)" stroke-width="1.3" opacity="0.6" marker-end="url(#o2-arr)"/>');
          }
        }

        function traceOrbit(x0, y0, dir, color, width) {
          var pts = [];
          var x = x0, y = y0, dt = 0.04 * dir;
          for (var s = 0; s < 140; s++) {
            if (Math.abs(x) > R * 1.4 || Math.abs(y) > R * 1.4) break;
            pts.push(sx(x).toFixed(1) + ',' + sy(y).toFixed(1));
            var k1x = A[0][0] * x + A[0][1] * y, k1y = A[1][0] * x + A[1][1] * y;
            var k2x = A[0][0] * (x + 0.5 * dt * k1x) + A[0][1] * (y + 0.5 * dt * k1y);
            var k2y = A[1][0] * (x + 0.5 * dt * k1x) + A[1][1] * (y + 0.5 * dt * k1y);
            x += dt * k2x; y += dt * k2y;
          }
          if (pts.length > 1) parts.push('<polyline fill="none" stroke="' + color + '" stroke-width="' + width + '" points="' + pts.join(' ') + '"/>');
        }

        [[3, 1.5], [-3, -1.5], [1.5, -3], [-1.5, 3]].forEach(function (sd) {
          traceOrbit(sd[0], sd[1], 1, 'var(--st-b)', 1.5);
        });
        traceOrbit(S.odeSeedX, S.odeSeedY, 1, 'var(--st-r)', 2.8);
        traceOrbit(S.odeSeedX, S.odeSeedY, -1, 'var(--st-r)', 1.6);
        parts.push('<circle cx="' + sx(S.odeSeedX).toFixed(1) + '" cy="' + sy(S.odeSeedY).toFixed(1) + '" r="7" fill="var(--st-r)" stroke="#fff" stroke-width="2"/>');
        svg.innerHTML = parts.join('');
      }

      var dragging = false;
      function setSeed(ev) {
        var rect = svg.getBoundingClientRect();
        var px = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 560;
        var py = ((ev.clientY - rect.top) / Math.max(1, rect.height)) * 300;
        S.odeSeedX = Math.max(-3.8, Math.min(3.8, ((px - 280) / (280 - 20)) * 4));
        S.odeSeedY = Math.max(-3.8, Math.min(3.8, -((py - 150) / (150 - 20)) * 4));
        draw();
      }
      svg.addEventListener('pointerdown', function (ev) { dragging = true; setSeed(ev); });
      svg.addEventListener('pointermove', function (ev) { if (dragging) setSeed(ev); });
      svg.addEventListener('pointerup', function () { dragging = false; });

      els.forEach(function (e) { e.oninput = draw; });
      card.querySelectorAll('[data-o2]').forEach(function (b) {
        b.onclick = function () {
          var v = b.getAttribute('data-o2').split(',');
          els.forEach(function (inp, i) { inp.value = v[i]; });
          draw();
        };
      });
      draw();
    }

    root.querySelectorAll('[data-tab]').forEach(function (b) {
      b.onclick = function () {
        S.tab = b.getAttribute('data-tab');
        persist();
        renderTab();
      };
    });

    renderTab();

    return {
      destroy: function () { el.innerHTML = ''; },
      reset: function () { S = defaultState(); persist(); renderTab(); }
    };
  }

  if (typeof window !== 'undefined') {
    window.SCRATCH_TOOLS = window.SCRATCH_TOOLS || [];
    window.SCRATCH_TOOLS.push({
      id: 'cobweb',
      name: 'Mạng nhện / pha',
      icon: '🕸️',
      phan: ['Hệ động lực rời rạc', 'Hệ động lực liên tục'],
      mount: mount
    });
  }
})();
