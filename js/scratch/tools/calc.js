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
    if (Math.abs(num) < 1e-11) return '0';
    var d = dec !== undefined ? dec : 6;
    return Number(num.toFixed(d)).toString();
  }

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
    var s = String(raw || '')
      .replace(/(\d),(\d)/g, '$1.$2')
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/√/g, 'sqrt');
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
        if (!FUNCS[id] && id !== 'pi' && id !== 'ans' && id.length > 1) {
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
    return out;
  }

  function compileWithVars(raw) {
    var tok = tokenizeExpr(raw);
    var vars = {};
    tok.forEach(function (tk) {
      if (tk.t === 'id' && tk.v !== 'e' && tk.v !== 'pi' && tk.v !== 'ans' && !FUNCS[tk.v]) {
        vars[tk.v] = true;
      }
    });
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
      if (tk.t === 'num') { take(); var val = tk.v; return function () { return val; }; }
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
          throw new Error('Chưa biết biến "' + name + '"');
        };
      }
      throw new Error('Lỗi cú pháp gần "' + tk.v + '"');
    }

    var fn = parseAdd();
    if (pos < tok.length) throw new Error('Dư "' + tok[pos].v + '"');
    return { fn: fn, vars: Object.keys(vars) };
  }

  function toFraction(x, maxDen) {
    if (!isFinite(x)) return null;
    maxDen = maxDen || 200;
    if (Math.abs(x - Math.round(x)) < 1e-9) return null;
    var sign = x < 0 ? -1 : 1;
    var ax = Math.abs(x);
    var bestN = 1, bestD = 1, bestErr = Math.abs(ax - 1);
    for (var d = 2; d <= maxDen; d++) {
      var n = Math.round(ax * d);
      var err = Math.abs(ax - n / d);
      if (err < bestErr) {
        bestErr = err;
        bestN = n;
        bestD = d;
      }
      if (err < 1e-10) break;
    }
    if (bestErr < 1e-7) {
      return { n: sign * bestN, d: bestD };
    }
    return null;
  }

  function toLatexPretty(raw) {
    return String(raw || '')
      .replace(/^giải:\s*/i, '')
      .replace(/sqrt\(/g, '\\sqrt(')
      .replace(/pi/g, '\\pi')
      .replace(/\*/g, ' \\cdot ')
      .replace(/\(/g, '{(').replace(/\)/g, ')}')
      .replace(/\\sqrt\{\(/g, '\\sqrt{').replace(/\}\}/g, '}');
  }

  function solveEquation(rawInput, ansValue) {
    var clean = String(rawInput || '').replace(/^\s*(?:giải|giai)\s*:\s*/i, '').trim();
    var eqParts = clean.split('=');
    if (eqParts.length !== 2 || !eqParts[0].trim() || !eqParts[1].trim()) {
      throw new Error('Phương trình cần đúng 1 dấu "="');
    }
    var lhs = compileWithVars(eqParts[0]);
    var rhs = compileWithVars(eqParts[1]);
    var varSet = {};
    lhs.vars.concat(rhs.vars).forEach(function (v) { varSet[v] = true; });
    var vars = Object.keys(varSet);
    if (vars.length === 0) throw new Error('Không thấy ẩn số (x hoặc t)');
    if (vars.length > 1) throw new Error('Chỉ giải phương trình 1 ẩn (đang có: ' + vars.join(', ') + ')');
    var vName = vars[0];
    var f = function (v) {
      var env = { ans: ansValue || 0 };
      env[vName] = v;
      return lhs.fn(env) - rhs.fn(env);
    };

    // Build hybrid grid covering negative/positive small to large ranges
    var pts = [];
    for (var p = -50; p <= 50; p += 0.5) pts.push(p);
    var mag = [0.001, 0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 5000, 10000, 50000];
    mag.forEach(function (m) { pts.push(m); pts.push(-m); });
    pts = Array.from(new Set(pts)).sort(function (a, b) { return a - b; });

    function refine(a, b) {
      var lo = a, hi = b, flo = f(lo);
      for (var k = 0; k < 60; k++) {
        var mid = 0.5 * (lo + hi);
        var fm = f(mid);
        if (!isFinite(fm)) break;
        if (Math.abs(fm) < 1e-11 || Math.abs(hi - lo) < 1e-11) return mid;
        if (flo * fm <= 0) hi = mid;
        else { lo = mid; flo = fm; }
      }
      // One Newton polish
      var x = 0.5 * (lo + hi);
      for (var j = 0; j < 6; j++) {
        var fx = f(x);
        var h = Math.max(1e-7, Math.abs(x) * 1e-6);
        var dfx = (f(x + h) - f(x - h)) / (2 * h);
        if (!isFinite(dfx) || Math.abs(dfx) < 1e-12) break;
        var nx = x - fx / dfx;
        if (isFinite(nx) && Math.abs(f(nx)) <= Math.abs(fx)) x = nx;
      }
      return x;
    }

    var roots = [];
    function pushRoot(r) {
      if (!isFinite(r)) return;
      if (Math.abs(f(r)) > 1e-4) return;
      if (!roots.some(function (x) { return Math.abs(x - r) < 1e-4; })) roots.push(r);
    }

    for (var i = 0; i < pts.length - 1; i++) {
      var x1 = pts[i], x2 = pts[i + 1];
      var y1 = f(x1), y2 = f(x2);
      if (isFinite(y1) && Math.abs(y1) < 1e-9) pushRoot(x1);
      if (isFinite(y1) && isFinite(y2) && y1 * y2 <= 0) {
        pushRoot(refine(x1, x2));
      }
    }
    return { variable: vName, roots: roots.sort(function (a, b) { return a - b; }) };
  }

  function evaluate(rawInput, ansValue) {
    var trimmed = String(rawInput || '').trim();
    if (!trimmed) throw new Error('Nhập phép tính hoặc phương trình');
    if (/^\s*(?:giải|giai)\s*:/i.test(trimmed) || trimmed.indexOf('=') !== -1) {
      var sol = solveEquation(trimmed, ansValue);
      return { kind: 'solve', variable: sol.variable, roots: sol.roots };
    }
    var compiled = compileWithVars(trimmed);
    if (compiled.vars.length) {
      throw new Error('Có biến "' + compiled.vars[0] + '" nhưng thiếu dấu "=" để giải');
    }
    var val = compiled.fn({ ans: ansValue || 0 });
    return { kind: 'value', value: val, frac: toFraction(val, 200) };
  }

  if (typeof window !== 'undefined') {
    window.SCRATCH_ENGINES = window.SCRATCH_ENGINES || {};
    window.SCRATCH_ENGINES.calc = {
      evaluate: evaluate,
      solveEquation: solveEquation,
      toFraction: toFraction
    };
  }

  function mount(el, ctx) {
    ensureCss();
    ctx = ctx || {};

    function defaultState() {
      return {
        expr: '25000/(1+15.67e^(-0.273t)) = 20000',
        ans: 0,
        history: [] // [{ expr, display, num }]
      };
    }

    var S = Object.assign(defaultState(), ctx.state || {});
    if (!Array.isArray(S.history)) S.history = [];

    function persist() {
      if (typeof ctx.save === 'function') ctx.save({ expr: S.expr, ans: S.ans, history: S.history.slice(0, 14) });
    }

    el.innerHTML = '';
    var root = document.createElement('div');
    root.className = 'st-root';
    root.innerHTML =
      '<div class="st-card">' +
        '<div class="st-row" style="justify-content:space-between">' +
          '<span class="st-badge" id="cl-ans-badge">Ans = ' + fmt(S.ans, 4) + '</span>' +
          '<button type="button" class="sm" id="cl-sample">Mẫu t07 (Logistic)</button>' +
        '</div>' +
        '<input id="cl-in" type="text" value="' + escHtml(S.expr) + '" placeholder="vd: ln(47/12)/5 hoặc giải: 2x+3=11" aria-label="Biểu thức hoặc phương trình">' +
        '<div class="st-katex-box" id="cl-out"></div>' +
        '<div class="st-keypad" id="cl-pad">' +
          '<button type="button" class="fn" data-ins="giải: ">giải:</button>' +
          '<button type="button" class="fn" data-ins="ln(">ln</button>' +
          '<button type="button" class="fn" data-ins="log(">log</button>' +
          '<button type="button" class="fn" data-ins="e^(">e^</button>' +
          '<button type="button" class="fn" data-ins="sqrt(">√</button>' +
          '<button type="button" data-ins="7">7</button>' +
          '<button type="button" data-ins="8">8</button>' +
          '<button type="button" data-ins="9">9</button>' +
          '<button type="button" class="op" data-ins="(">(</button>' +
          '<button type="button" class="op" data-ins=")">)</button>' +
          '<button type="button" data-ins="4">4</button>' +
          '<button type="button" data-ins="5">5</button>' +
          '<button type="button" data-ins="6">6</button>' +
          '<button type="button" class="op" data-ins="*">×</button>' +
          '<button type="button" class="op" data-ins="/">÷</button>' +
          '<button type="button" data-ins="1">1</button>' +
          '<button type="button" data-ins="2">2</button>' +
          '<button type="button" data-ins="3">3</button>' +
          '<button type="button" class="op" data-ins="+">+</button>' +
          '<button type="button" class="op" data-ins="-">−</button>' +
          '<button type="button" data-ins="0">0</button>' +
          '<button type="button" data-ins=".">.</button>' +
          '<button type="button" class="op" data-ins="^">^</button>' +
          '<button type="button" class="fn" data-ins="t">t</button>' +
          '<button type="button" class="fn" data-ins="x">x</button>' +
          '<button type="button" class="fn" data-ins="Ans">Ans</button>' +
          '<button type="button" class="op" data-ins="=">=</button>' +
          '<button type="button" class="bad" id="cl-bk">⌫</button>' +
          '<button type="button" class="bad" id="cl-clr">C</button>' +
          '<button type="button" class="eq" id="cl-go">Tính</button>' +
        '</div>' +
      '</div>' +
      '<div class="st-card">' +
        '<div class="st-hint">Lịch sử (chạm để gán vào Ans và chèn "Ans")</div>' +
        '<div class="st-hist-list" id="cl-hist"></div>' +
      '</div>';
    el.appendChild(root);

    var inp = root.querySelector('#cl-in');
    var out = root.querySelector('#cl-out');
    var histEl = root.querySelector('#cl-hist');
    var ansBadge = root.querySelector('#cl-ans-badge');

    function renderHistory() {
      ansBadge.textContent = 'Ans = ' + fmt(S.ans, 5);
      if (!S.history.length) {
        histEl.innerHTML = '<div class="st-hint">Chưa có phép tính nào.</div>';
        return;
      }
      histEl.innerHTML = S.history.map(function (h, idx) {
        return '<button type="button" class="st-hist-item" data-hidx="' + idx + '">' +
          '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:62%">' + escHtml(h.expr) + '</span>' +
          '<b style="color:var(--st-acc)">' + escHtml(h.display) + '</b>' +
        '</button>';
      }).join('');
      histEl.querySelectorAll('[data-hidx]').forEach(function (btn) {
        btn.onclick = function () {
          var item = S.history[Number(btn.getAttribute('data-hidx'))];
          if (!item) return;
          if (typeof item.num === 'number' && isFinite(item.num)) S.ans = item.num;
          insertText('Ans');
          renderHistory();
        };
      });
    }

    function insertText(str) {
      var start = inp.selectionStart != null ? inp.selectionStart : inp.value.length;
      var end = inp.selectionEnd != null ? inp.selectionEnd : inp.value.length;
      inp.value = inp.value.slice(0, start) + str + inp.value.slice(end);
      var pos = start + str.length;
      try { inp.setSelectionRange(pos, pos); } catch (_) {}
      S.expr = inp.value;
      persist();
      inp.focus();
    }

    function runCalc(saveToHist) {
      S.expr = inp.value;
      try {
        var res = evaluate(S.expr, S.ans);
        if (res.kind === 'solve') {
          if (!res.roots.length) {
            renderTex(out, '\\text{Không tìm thấy nghiệm thực trong vùng quét}', false);
          } else {
            var rTex = res.roots.map(function (v) { return res.variable + ' \\approx ' + fmt(v, 5); }).join(',\\quad ');
            renderTex(out, rTex, true);
            S.ans = res.roots[0];
            if (saveToHist) {
              S.history.unshift({ expr: S.expr, display: res.variable + ' ≈ ' + fmt(res.roots[0], 4), num: res.roots[0] });
            }
          }
        } else {
          var tex = toLatexPretty(S.expr) + ' = ' + fmt(res.value, 6);
          if (res.frac) tex += ' = \\dfrac{' + res.frac.n + '}{' + res.frac.d + '}';
          renderTex(out, tex, true);
          if (isFinite(res.value)) S.ans = res.value;
          if (saveToHist) {
            S.history.unshift({
              expr: S.expr,
              display: fmt(res.value, 5) + (res.frac ? ' (' + res.frac.n + '/' + res.frac.d + ')' : ''),
              num: res.value
            });
          }
        }
        if (S.history.length > 14) S.history.length = 14;
        persist();
        renderHistory();
      } catch (err) {
        out.innerHTML = '<span class="st-badge bad">⚠ ' + escHtml(err.message) + '</span>';
      }
    }

    root.querySelectorAll('[data-ins]').forEach(function (b) {
      b.onclick = function () { insertText(b.getAttribute('data-ins')); };
    });
    root.querySelector('#cl-bk').onclick = function () {
      var start = inp.selectionStart != null ? inp.selectionStart : inp.value.length;
      var end = inp.selectionEnd != null ? inp.selectionEnd : inp.value.length;
      if (start !== end) inp.value = inp.value.slice(0, start) + inp.value.slice(end);
      else if (start > 0) inp.value = inp.value.slice(0, start - 1) + inp.value.slice(end);
      S.expr = inp.value;
      persist();
    };
    root.querySelector('#cl-clr').onclick = function () {
      inp.value = ''; S.expr = ''; persist(); out.textContent = ''; inp.focus();
    };
    root.querySelector('#cl-go').onclick = function () { runCalc(true); };
    root.querySelector('#cl-sample').onclick = function () {
      inp.value = 'giải: 25000/(1+15.67e^(-0.273t)) = 20000';
      runCalc(true);
    };
    inp.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); runCalc(true); }
    });
    inp.addEventListener('input', function () { S.expr = inp.value; persist(); });

    renderHistory();
    if (S.expr.trim()) runCalc(false);

    return {
      destroy: function () { el.innerHTML = ''; },
      reset: function () { S = defaultState(); inp.value = S.expr; persist(); renderHistory(); runCalc(false); }
    };
  }

  if (typeof window !== 'undefined') {
    window.SCRATCH_TOOLS = window.SCRATCH_TOOLS || [];
    window.SCRATCH_TOOLS.push({
      id: 'calc',
      name: 'Tính',
      icon: '🧮',
      phan: ['*'],
      mount: mount
    });
  }
})();
