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
    if (Math.abs(num) < 1e-12) return '0';
    if (Math.abs(num) >= 1e7 || (Math.abs(num) > 0 && Math.abs(num) < 1e-4)) {
      return num.toExponential(4);
    }
    var d = dec !== undefined ? dec : 4;
    return Number(num.toFixed(d)).toString();
  }

  // ===== Safe Math Expression Compiler =====
  var FUNCS = {
    ln: Math.log,
    log: Math.log10 ? Math.log10 : function (v) { return Math.log(v) / Math.LN10; },
    lg: Math.log10 ? Math.log10 : function (v) { return Math.log(v) / Math.LN10; },
    sqrt: Math.sqrt,
    abs: Math.abs,
    exp: Math.exp,
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan
  };

  function tokenizeExpr(raw) {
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
        // Handle e^... or 2x vs ln(x): split single-char var + trailing if not a known func/const
        if (!FUNCS[id] && id !== 'pi' && id !== 'ans' && id.length > 1) {
          // e.g. 'ex' -> 'e', 'x'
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

    // Insert implicit '*'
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
    return out;
  }

  function compileExpr(raw, defaultVar) {
    var tok = tokenizeExpr(raw);
    var pos = 0;
    function peek() { return tok[pos]; }
    function take() { return tok[pos++]; }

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
      if (tk.t === 'num') {
        take();
        var val = tk.v;
        return function () { return val; };
      }
      if (tk.t === '(') {
        take();
        var inner = parseAdd();
        if (!peek() || peek().t !== ')') throw new Error('Thiếu dấu ngoặc ")"');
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
      throw new Error('Lỗi cú pháp gần "' + tk.v + '"');
    }

    var ast = parseAdd();
    if (pos < tok.length) throw new Error('Dư ký tự gần "' + tok[pos].v + '"');
    return ast;
  }

  function iterate1D(exprStr, x0, steps) {
    var fn = compileExpr(exprStr, 'x');
    var nSteps = Math.max(1, Math.min(200, Math.round(Number(steps) || 15)));
    var rows = [];
    var x = Number(x0);
    for (var n = 0; n <= nSteps; n++) {
      var fx = fn({ x: x, n: n });
      rows.push({
        n: n,
        x: x,
        next: fx,
        diff: isFinite(fx) && isFinite(x) ? fx - x : NaN
      });
      if (!isFinite(fx) || Math.abs(fx) > 1e15) break;
      x = fx;
    }
    return { rows: rows, behavior: classifyOrbit(rows) };
  }

  function classifyOrbit(rows) {
    if (!rows.length) return { kind: 'empty', icon: 'ℹ️', label: 'Chưa có dữ liệu' };
    var last = rows[rows.length - 1];
    if (!isFinite(last.x) || Math.abs(last.x) > 1e9) {
      return { kind: 'diverge', icon: '🚀', label: 'Phân kỳ ra vô cực', tone: 'bad' };
    }
    if (rows.length >= 4) {
      var a = rows[rows.length - 1].x;
      var b = rows[rows.length - 2].x;
      var c = rows[rows.length - 3].x;
      var d = rows[rows.length - 4].x;
      if (Math.abs(a - b) < 1e-4 && Math.abs(b - c) < 1e-3) {
        return { kind: 'converge', icon: '🎯', label: 'Hội tụ về x* ≈ ' + fmt(a, 4), value: a, tone: 'ok' };
      }
      if (Math.abs(a - c) < 1e-4 && Math.abs(b - d) < 1e-4 && Math.abs(a - b) > 1e-3) {
        return {
          kind: 'period2',
          icon: '🔁',
          label: 'Chu kỳ 2: {' + fmt(Math.min(a, b), 4) + ', ' + fmt(Math.max(a, b), 4) + '}',
          values: [Math.min(a, b), Math.max(a, b)],
          tone: 'warn'
        };
      }
    }
    // Check steady drift
    if (rows.length >= 3) {
      var dLast = Math.abs(rows[rows.length - 1].x - rows[rows.length - 2].x);
      var dPrev = Math.abs(rows[rows.length - 2].x - rows[rows.length - 3].x);
      if (dLast > dPrev * 1.15 && Math.abs(last.x) > 100) {
        return { kind: 'diverge', icon: '🚀', label: 'Đang phân kỳ tăng nhanh', tone: 'bad' };
      }
      if (dLast < 1e-2) {
        return { kind: 'converge', icon: '🎯', label: 'Đang tiến dần về ' + fmt(last.x, 4), value: last.x, tone: 'ok' };
      }
    }
    return { kind: 'oscillate', icon: '🌊', label: 'Dao động / chưa ổn định (tăng số bước để kiểm)', tone: 'warn' };
  }

  function iterate2D(A, v0, steps) {
    var nSteps = Math.max(1, Math.min(200, Math.round(Number(steps) || 12)));
    var rows = [];
    var x = Number(v0[0]), y = Number(v0[1]);
    for (var n = 0; n <= nSteps; n++) {
      rows.push({ n: n, x: x, y: y, ratio: Math.abs(y) > 1e-12 ? x / y : NaN });
      var nx = A[0][0] * x + A[0][1] * y;
      var ny = A[1][0] * x + A[1][1] * y;
      if (!isFinite(nx) || !isFinite(ny) || Math.abs(nx) > 1e15 || Math.abs(ny) > 1e15) break;
      x = nx;
      y = ny;
    }
    var col1 = A[0][0] + A[1][0];
    var col2 = A[0][1] + A[1][1];
    return {
      rows: rows,
      colSums: [col1, col2],
      isMarkov: Math.abs(col1 - 1) < 1e-4 && Math.abs(col2 - 1) < 1e-4
    };
  }

  function calcFV(params) {
    var pmt = Number(params.pmt) || 0;
    var annualPct = Number(params.ratePct) || 0;
    var m = Math.max(1, Number(params.m) || 12);
    var n = Math.max(0, Math.round(Number(params.n) || 0));
    var pv0 = Number(params.pv0) || 0;
    var begin = !!params.begin;
    var i = (annualPct / 100) / m;
    var r = 1 + i;
    var b = begin ? r * pmt : pmt;
    var fv;
    if (Math.abs(i) < 1e-12) {
      fv = pv0 + pmt * n;
    } else {
      fv = pv0 * Math.pow(r, n) + pmt * ((Math.pow(r, n) - 1) / i) * (begin ? r : 1);
    }
    var xStar = Math.abs(1 - r) > 1e-12 ? b / (1 - r) : NaN;
    var schedule = [];
    var a = pv0;
    for (var k = 0; k <= Math.min(n, 60); k++) {
      schedule.push({ k: k, val: a });
      a = r * a + b;
    }
    return { i: i, r: r, b: b, xStar: xStar, fv: fv, n: n, begin: begin, pmt: pmt, pv0: pv0, schedule: schedule };
  }

  function calcPMT(params) {
    var pv = Number(params.pv) || 0;
    var annualPct = Number(params.ratePct) || 0;
    var m = Math.max(1, Number(params.m) || 12);
    var n = Math.max(1, Math.round(Number(params.n) || 1));
    var i = (annualPct / 100) / m;
    var r = 1 + i;
    var pmt = Math.abs(i) < 1e-12 ? pv / n : (pv * i) / (1 - Math.pow(r, -n));
    var xStar = Math.abs(i) > 1e-12 ? pmt / i : NaN;
    var firstInterest = pv * i;
    var firstPrincipal = pmt - firstInterest;
    var schedule = [];
    var bal = pv;
    for (var k = 1; k <= Math.min(n, 120); k++) {
      var intr = bal * i;
      var prin = pmt - intr;
      bal = Math.max(0, bal - prin);
      schedule.push({ k: k, pmt: pmt, interest: intr, principal: prin, balance: bal });
    }
    return {
      i: i, r: r, pv: pv, n: n, pmt: pmt, xStar: xStar,
      firstInterest: firstInterest, firstPrincipal: firstPrincipal,
      totalPaid: pmt * n, totalInterest: pmt * n - pv,
      schedule: schedule
    };
  }

  if (typeof window !== 'undefined') {
    window.SCRATCH_ENGINES = window.SCRATCH_ENGINES || {};
    window.SCRATCH_ENGINES.iter = {
      compileExpr: compileExpr,
      iterate1D: iterate1D,
      classifyOrbit: classifyOrbit,
      iterate2D: iterate2D,
      calcFV: calcFV,
      calcPMT: calcPMT
    };
  }

  function renderMiniChart(svgEl, seriesList) {
    var W = 560, H = 150, padL = 44, padR = 16, padT = 14, padB = 26;
    var allPts = [];
    seriesList.forEach(function (ser) {
      ser.values.forEach(function (v, idx) {
        if (isFinite(v)) allPts.push({ x: idx, y: v });
      });
    });
    if (!allPts.length) {
      svgEl.innerHTML = '<text x="280" y="78" text-anchor="middle" fill="var(--st-mut)" font-size="13">Không vẽ được đồ thị</text>';
      return;
    }
    var minY = Math.min.apply(null, allPts.map(function (p) { return p.y; }));
    var maxY = Math.max.apply(null, allPts.map(function (p) { return p.y; }));
    if (Math.abs(maxY - minY) < 1e-9) { minY -= 1; maxY += 1; }
    var maxX = Math.max(1, Math.max.apply(null, allPts.map(function (p) { return p.x; })));

    var sx = function (x) { return padL + (x / maxX) * (W - padL - padR); };
    var sy = function (y) { return H - padB - ((y - minY) / (maxY - minY)) * (H - padT - padB); };

    var parts = [];
    // Horizontal grid lines (min, mid, max)
    [minY, (minY + maxY) / 2, maxY].forEach(function (yv) {
      var yy = sy(yv).toFixed(1);
      parts.push('<line x1="' + padL + '" y1="' + yy + '" x2="' + (W - padR) + '" y2="' + yy + '" stroke="var(--st-line)" stroke-dasharray="3 3"/>');
      parts.push('<text x="' + (padL - 6) + '" y="' + (Number(yy) + 4) + '" text-anchor="end" font-size="10.5" fill="var(--st-mut)">' + escHtml(fmt(yv, 2)) + '</text>');
    });

    seriesList.forEach(function (ser) {
      var pts = [];
      ser.values.forEach(function (v, idx) {
        if (isFinite(v)) pts.push(sx(idx).toFixed(1) + ',' + sy(v).toFixed(1));
      });
      if (pts.length > 1) {
        parts.push('<polyline fill="none" stroke="' + ser.color + '" stroke-width="2.5" points="' + pts.join(' ') + '"/>');
      }
      ser.values.forEach(function (v, idx) {
        if (isFinite(v) && ser.values.length <= 32) {
          parts.push('<circle cx="' + sx(idx).toFixed(1) + '" cy="' + sy(v).toFixed(1) + '" r="3.4" fill="' + ser.color + '"/>');
        }
      });
    });
    parts.push('<text x="' + padL + '" y="' + (H - 6) + '" font-size="10.5" fill="var(--st-mut)">n=0</text>');
    parts.push('<text x="' + (W - padR) + '" y="' + (H - 6) + '" text-anchor="end" font-size="10.5" fill="var(--st-mut)">n=' + maxX + '</text>');
    svgEl.innerHTML = parts.join('');
  }

  function mount(el, ctx) {
    ensureCss();
    ctx = ctx || {};

    function defaultState() {
      return {
        tab: '1d',
        expr: '3.2*x*(1-x)',
        x0: '0.5',
        steps1d: '15',
        marked1d: [],
        a00: '0.8', a01: '0.4', a10: '0.2', a11: '0.6',
        vx0: '1', vy0: '0',
        steps2d: '12',
        markovCheck: true,
        finMode: 'fv', // 'fv' | 'pmt'
        fvPmt: '100', fvRate: '12', fvM: '12', fvN: '12', fvPv0: '0', fvBegin: true,
        pmtPv: '500', pmtRate: '24', pmtM: '12', pmtN: '18'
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
      '<div class="st-seg" role="tablist">' +
        '<button type="button" data-tab="1d">1 biến xₙ₊₁=f(xₙ)</button>' +
        '<button type="button" data-tab="2d">Hệ 2D / Markov</button>' +
        '<button type="button" data-tab="money">Tiền tệ (FV / PMT)</button>' +
      '</div>' +
      '<div id="iter-body"></div>';
    el.appendChild(root);

    var body = root.querySelector('#iter-body');

    function renderTab() {
      root.querySelectorAll('[data-tab]').forEach(function (b) {
        b.classList.toggle('on', b.getAttribute('data-tab') === S.tab);
      });
      body.innerHTML = '';
      if (S.tab === '1d') render1D();
      else if (S.tab === '2d') render2D();
      else renderMoney();
    }

    function render1D() {
      var card = document.createElement('div');
      card.className = 'st-card';
      card.innerHTML =
        '<div class="st-row">' +
          '<div class="st-field" style="flex:2 1 180px"><label for="it-expr">Hàm lặp f(x)</label><input id="it-expr" value="' + escHtml(S.expr) + '"></div>' +
          '<div class="st-field" style="flex:1 1 80px"><label for="it-x0">x₀</label><input id="it-x0" inputmode="decimal" value="' + escHtml(S.x0) + '"></div>' +
          '<div class="st-field" style="flex:1 1 70px"><label for="it-n">Số bước</label><input id="it-n" inputmode="numeric" value="' + escHtml(S.steps1d) + '"></div>' +
        '</div>' +
        '<div class="st-row">' +
          '<button type="button" class="sm" data-ex="3.2*x*(1-x)" data-x0="0.5">Logistic r=3.2</button>' +
          '<button type="button" class="sm" data-ex="(x^2+2)/3" data-x0="0.5">(x²+2)/3</button>' +
          '<button type="button" class="sm" data-ex="0.8x+3" data-x0="2">0.8x+3</button>' +
        '</div>' +
        '<div id="it-badge"></div>' +
        '<div class="st-stage"><svg id="it-svg" viewBox="0 0 560 150"></svg></div>' +
        '<div class="st-table-wrap" id="it-tbl"></div>';
      body.appendChild(card);

      var exprInp = card.querySelector('#it-expr');
      var x0Inp = card.querySelector('#it-x0');
      var nInp = card.querySelector('#it-n');
      var badge = card.querySelector('#it-badge');
      var svgEl = card.querySelector('#it-svg');
      var tblEl = card.querySelector('#it-tbl');

      function update() {
        S.expr = exprInp.value;
        S.x0 = x0Inp.value;
        S.steps1d = nInp.value;
        persist();
        try {
          var res = iterate1D(S.expr, parseFloat(S.x0.replace(',', '.')), parseInt(S.steps1d, 10));
          badge.innerHTML = '<span class="st-badge ' + (res.behavior.tone || '') + '">' + res.behavior.icon + ' ' + escHtml(res.behavior.label) + '</span>';
          renderMiniChart(svgEl, [{ values: res.rows.map(function (r) { return r.x; }), color: 'var(--st-acc)' }]);
          var marked = {};
          (S.marked1d || []).forEach(function (idx) { marked[idx] = true; });
          tblEl.innerHTML =
            '<table class="st-table"><thead><tr><th>n</th><th>xₙ</th><th>xₙ₊₁ − xₙ</th></tr></thead><tbody>' +
            res.rows.map(function (r) {
              return '<tr class="clickable' + (marked[r.n] ? ' marked' : '') + '" data-rn="' + r.n + '">' +
                '<td>' + r.n + '</td><td>' + fmt(r.x, 5) + '</td><td>' + (isFinite(r.diff) ? fmt(r.diff, 5) : '—') + '</td></tr>';
            }).join('') +
            '</tbody></table>';
          tblEl.querySelectorAll('tr[data-rn]').forEach(function (tr) {
            tr.onclick = function () {
              var n = parseInt(tr.getAttribute('data-rn'), 10);
              var idx = S.marked1d.indexOf(n);
              if (idx >= 0) S.marked1d.splice(idx, 1);
              else S.marked1d.push(n);
              persist();
              tr.classList.toggle('marked');
            };
          });
        } catch (err) {
          badge.innerHTML = '<span class="st-badge bad">⚠ ' + escHtml(err.message) + '</span>';
          tblEl.innerHTML = '';
        }
      }

      [exprInp, x0Inp, nInp].forEach(function (inp) { inp.oninput = update; });
      card.querySelectorAll('[data-ex]').forEach(function (b) {
        b.onclick = function () {
          exprInp.value = b.getAttribute('data-ex');
          x0Inp.value = b.getAttribute('data-x0');
          S.marked1d = [];
          update();
        };
      });
      update();
    }

    function render2D() {
      var card = document.createElement('div');
      card.className = 'st-card';
      card.innerHTML =
        '<div class="st-row" style="align-items:flex-start">' +
          '<div>' +
            '<div class="st-hint" style="margin-bottom:4px">Ma trận A</div>' +
            '<div class="st-mat-wrap"><div class="st-mat-grid" style="grid-template-columns:repeat(2,72px)">' +
              '<input id="m2-00" inputmode="decimal" value="' + escHtml(S.a00) + '">' +
              '<input id="m2-01" inputmode="decimal" value="' + escHtml(S.a01) + '">' +
              '<input id="m2-10" inputmode="decimal" value="' + escHtml(S.a10) + '">' +
              '<input id="m2-11" inputmode="decimal" value="' + escHtml(S.a11) + '">' +
            '</div></div>' +
          '</div>' +
          '<div>' +
            '<div class="st-hint" style="margin-bottom:4px">Véctơ đầu x₀</div>' +
            '<div class="st-mat-wrap"><div class="st-mat-grid" style="grid-template-columns:72px">' +
              '<input id="m2-x0" inputmode="decimal" value="' + escHtml(S.vx0) + '">' +
              '<input id="m2-y0" inputmode="decimal" value="' + escHtml(S.vy0) + '">' +
            '</div></div>' +
          '</div>' +
          '<div class="st-field" style="max-width:96px"><label for="m2-n">Số bước</label><input id="m2-n" inputmode="numeric" value="' + escHtml(S.steps2d) + '"></div>' +
        '</div>' +
        '<div class="st-row">' +
          '<button type="button" class="sm' + (S.markovCheck ? ' on' : '') + '" id="m2-mk">Kiểm tra Markov (Σ cột = 1)</button>' +
          '<button type="button" class="sm" id="m2-p05">Mẫu t05 (Hãng bay)</button>' +
          '<button type="button" class="sm" id="m2-p15">Mẫu t15 (Leslie)</button>' +
        '</div>' +
        '<div id="m2-warn"></div>' +
        '<div class="st-stage"><svg id="m2-svg" viewBox="0 0 560 150"></svg></div>' +
        '<div class="st-table-wrap" id="m2-tbl"></div>';
      body.appendChild(card);

      var ids = ['m2-00', 'm2-01', 'm2-10', 'm2-11', 'm2-x0', 'm2-y0', 'm2-n'];
      var els = {};
      ids.forEach(function (id) { els[id] = card.querySelector('#' + id); });
      var warnEl = card.querySelector('#m2-warn');
      var svgEl = card.querySelector('#m2-svg');
      var tblEl = card.querySelector('#m2-tbl');
      var mkBtn = card.querySelector('#m2-mk');

      function num(v) { return parseFloat(String(v).replace(',', '.')) || 0; }

      function update() {
        S.a00 = els['m2-00'].value; S.a01 = els['m2-01'].value;
        S.a10 = els['m2-10'].value; S.a11 = els['m2-11'].value;
        S.vx0 = els['m2-x0'].value; S.vy0 = els['m2-y0'].value;
        S.steps2d = els['m2-n'].value;
        persist();
        var A = [[num(S.a00), num(S.a01)], [num(S.a10), num(S.a11)]];
        var v0 = [num(S.vx0), num(S.vy0)];
        var res = iterate2D(A, v0, parseInt(S.steps2d, 10));
        if (S.markovCheck) {
          warnEl.innerHTML = res.isMarkov
            ? '<span class="st-badge ok">✓ Đúng ma trận Markov (tổng cột = 1)</span>'
            : '<span class="st-badge bad">⚠ Tổng cột = (' + fmt(res.colSums[0], 3) + ', ' + fmt(res.colSums[1], 3) + ') ≠ 1</span>';
        } else {
          warnEl.innerHTML = '<span class="st-badge">Tổng cột: (' + fmt(res.colSums[0], 3) + ', ' + fmt(res.colSums[1], 3) + ')</span>';
        }
        renderMiniChart(svgEl, [
          { values: res.rows.map(function (r) { return r.x; }), color: 'var(--st-acc)' },
          { values: res.rows.map(function (r) { return r.y; }), color: 'var(--st-r)' }
        ]);
        tblEl.innerHTML =
          '<table class="st-table"><thead><tr><th>n</th><th>xₙ</th><th>yₙ</th><th>xₙ / yₙ</th></tr></thead><tbody>' +
          res.rows.map(function (r) {
            return '<tr><td>' + r.n + '</td><td>' + fmt(r.x, 4) + '</td><td>' + fmt(r.y, 4) + '</td><td>' + (isFinite(r.ratio) ? fmt(r.ratio, 4) : '—') + '</td></tr>';
          }).join('') + '</tbody></table>';
      }

      ids.forEach(function (id) { els[id].oninput = update; });
      mkBtn.onclick = function () { S.markovCheck = !S.markovCheck; mkBtn.classList.toggle('on', S.markovCheck); update(); };
      card.querySelector('#m2-p05').onclick = function () {
        els['m2-00'].value = '0.8'; els['m2-01'].value = '0.4';
        els['m2-10'].value = '0.2'; els['m2-11'].value = '0.6';
        els['m2-x0'].value = '1'; els['m2-y0'].value = '0';
        S.markovCheck = true; mkBtn.classList.add('on');
        update();
      };
      card.querySelector('#m2-p15').onclick = function () {
        els['m2-00'].value = '1'; els['m2-01'].value = '4';
        els['m2-10'].value = '0.5'; els['m2-11'].value = '0';
        els['m2-x0'].value = '100'; els['m2-y0'].value = '50';
        S.markovCheck = false; mkBtn.classList.remove('on');
        update();
      };
      update();
    }

    function renderMoney() {
      var card = document.createElement('div');
      card.className = 'st-card';
      card.innerHTML =
        '<div class="st-seg">' +
          '<button type="button" data-fm="fv" class="' + (S.finMode === 'fv' ? 'on' : '') + '">Gửi định kỳ (FV)</button>' +
          '<button type="button" data-fm="pmt" class="' + (S.finMode === 'pmt' ? 'on' : '') + '">Trả góp / Vay (PMT)</button>' +
        '</div>' +
        '<div id="fm-body"></div>';
      body.appendChild(card);

      var fmBody = card.querySelector('#fm-body');
      card.querySelectorAll('[data-fm]').forEach(function (b) {
        b.onclick = function () {
          S.finMode = b.getAttribute('data-fm');
          persist();
          renderMoney();
        };
      });

      if (S.finMode === 'fv') {
        fmBody.innerHTML =
          '<div class="st-grid3">' +
            '<div class="st-field"><label>Gửi mỗi kỳ (P)</label><input id="fv-p" inputmode="decimal" value="' + escHtml(S.fvPmt) + '"></div>' +
            '<div class="st-field"><label>Lãi suất năm (%)</label><input id="fv-r" inputmode="decimal" value="' + escHtml(S.fvRate) + '"></div>' +
            '<div class="st-field"><label>Số kỳ / năm (m)</label><input id="fv-m" inputmode="numeric" value="' + escHtml(S.fvM) + '"></div>' +
            '<div class="st-field"><label>Tổng số kỳ (n)</label><input id="fv-n" inputmode="numeric" value="' + escHtml(S.fvN) + '"></div>' +
            '<div class="st-field"><label>Số dư đầu (a₀)</label><input id="fv-pv0" inputmode="decimal" value="' + escHtml(S.fvPv0) + '"></div>' +
            '<div class="st-field"><label>Thời điểm gửi</label><button type="button" id="fv-beg" class="' + (S.fvBegin ? 'on' : '') + '">' + (S.fvBegin ? 'Đầu kỳ' : 'Cuối kỳ') + '</button></div>' +
          '</div>' +
          '<div class="st-katex-box" id="fv-katex"></div>' +
          '<div id="fv-res"></div>';

        var updateFV = function () {
          S.fvPmt = fmBody.querySelector('#fv-p').value;
          S.fvRate = fmBody.querySelector('#fv-r').value;
          S.fvM = fmBody.querySelector('#fv-m').value;
          S.fvN = fmBody.querySelector('#fv-n').value;
          S.fvPv0 = fmBody.querySelector('#fv-pv0').value;
          persist();
          var r = calcFV({
            pmt: parseFloat(S.fvPmt), ratePct: parseFloat(S.fvRate),
            m: parseFloat(S.fvM), n: parseInt(S.fvN, 10),
            pv0: parseFloat(S.fvPv0), begin: S.fvBegin
          });
          var tex = 'r = 1 + \\frac{' + fmt(parseFloat(S.fvRate) / 100, 4) + '}{' + (parseFloat(S.fvM) || 12) + '} = ' + fmt(r.r, 6) +
            ',\\quad b = ' + (r.begin ? 'r\\cdot ' + fmt(r.pmt, 2) : fmt(r.pmt, 2)) + ' = ' + fmt(r.b, 4) +
            '\\\\ a_{' + r.n + '} = ' + fmt(r.fv, 2);
          renderTex(fmBody.querySelector('#fv-katex'), tex, true);
          fmBody.querySelector('#fv-res').innerHTML =
            '<span class="st-badge ok">Tổng cuối kỳ a_' + r.n + ' = ' + fmt(r.fv, 2) + '</span>';
        };
        ['#fv-p', '#fv-r', '#fv-m', '#fv-n', '#fv-pv0'].forEach(function (sel) {
          fmBody.querySelector(sel).oninput = updateFV;
        });
        fmBody.querySelector('#fv-beg').onclick = function () {
          S.fvBegin = !S.fvBegin;
          var btn = fmBody.querySelector('#fv-beg');
          btn.classList.toggle('on', S.fvBegin);
          btn.textContent = S.fvBegin ? 'Đầu kỳ' : 'Cuối kỳ';
          updateFV();
        };
        updateFV();
      } else {
        fmBody.innerHTML =
          '<div class="st-grid2">' +
            '<div class="st-field"><label>Số tiền vay (PV)</label><input id="pmt-pv" inputmode="decimal" value="' + escHtml(S.pmtPv) + '"></div>' +
            '<div class="st-field"><label>Lãi suất năm (%)</label><input id="pmt-r" inputmode="decimal" value="' + escHtml(S.pmtRate) + '"></div>' +
            '<div class="st-field"><label>Số kỳ / năm (m)</label><input id="pmt-m" inputmode="numeric" value="' + escHtml(S.pmtM) + '"></div>' +
            '<div class="st-field"><label>Tổng số kỳ trả (n)</label><input id="pmt-n" inputmode="numeric" value="' + escHtml(S.pmtN) + '"></div>' +
          '</div>' +
          '<div class="st-katex-box" id="pmt-katex"></div>' +
          '<div class="st-row" id="pmt-badges"></div>' +
          '<div class="st-table-wrap" id="pmt-tbl"></div>';

        var updatePMT = function () {
          S.pmtPv = fmBody.querySelector('#pmt-pv').value;
          S.pmtRate = fmBody.querySelector('#pmt-r').value;
          S.pmtM = fmBody.querySelector('#pmt-m').value;
          S.pmtN = fmBody.querySelector('#pmt-n').value;
          persist();
          var res = calcPMT({
            pv: parseFloat(S.pmtPv), ratePct: parseFloat(S.pmtRate),
            m: parseFloat(S.pmtM), n: parseInt(S.pmtN, 10)
          });
          var tex = 'p = \\dfrac{' + fmt(res.pv, 2) + '\\cdot ' + fmt(res.i, 5) + '}{1 - (' + fmt(res.r, 5) + ')^{-' + res.n + '}} = ' + fmt(res.pmt, 2) +
            '\\\\ \\text{Kỳ 1: lãi } = ' + fmt(res.firstInterest, 2) + ',\\quad \\text{trừ gốc } = ' + fmt(res.firstPrincipal, 2);
          renderTex(fmBody.querySelector('#pmt-katex'), tex, true);
          fmBody.querySelector('#pmt-badges').innerHTML =
            '<span class="st-badge ok">Trả mỗi kỳ: ' + fmt(res.pmt, 2) + '</span>' +
            '<span class="st-badge">Tổng lãi: ' + fmt(res.totalInterest, 2) + '</span>';
          fmBody.querySelector('#pmt-tbl').innerHTML =
            '<table class="st-table"><thead><tr><th>Kỳ</th><th>Trả</th><th>Lãi</th><th>Gốc</th><th>Dư nợ</th></tr></thead><tbody>' +
            res.schedule.slice(0, 24).map(function (row) {
              return '<tr><td>' + row.k + '</td><td>' + fmt(row.pmt, 2) + '</td><td>' + fmt(row.interest, 2) + '</td><td>' + fmt(row.principal, 2) + '</td><td>' + fmt(row.balance, 2) + '</td></tr>';
            }).join('') + '</tbody></table>';
        };
        ['#pmt-pv', '#pmt-r', '#pmt-m', '#pmt-n'].forEach(function (sel) {
          fmBody.querySelector(sel).oninput = updatePMT;
        });
        updatePMT();
      }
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
      reset: function () {
        S = defaultState();
        persist();
        renderTab();
      }
    };
  }

  if (typeof window !== 'undefined') {
    window.SCRATCH_TOOLS = window.SCRATCH_TOOLS || [];
    window.SCRATCH_TOOLS.push({
      id: 'iter',
      name: 'Lặp',
      icon: '🔁',
      phan: ['Hệ động lực rời rạc', 'Dựng mô hình'],
      mount: mount
    });
  }
})();
