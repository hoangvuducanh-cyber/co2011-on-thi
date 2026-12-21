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

  function fmt(num, dec) {
    if (!isFinite(num)) return String(num);
    if (Math.abs(num) < 1e-10) return '0';
    var d = dec !== undefined ? dec : 4;
    return Number(num.toFixed(d)).toString();
  }

  function matTex(M) {
    return '\\begin{bmatrix} ' + M.map(function (row) {
      return row.map(function (v) { return fmt(v, 4); }).join(' & ');
    }).join(' \\\\ ') + ' \\end{bmatrix}';
  }

  function vecTex(v) {
    return '\\begin{bmatrix} ' + v.map(function (x) { return fmt(x, 4); }).join(' \\\\ ') + ' \\end{bmatrix}';
  }

  function det(A) {
    var n = A.length;
    if (n === 2) return A[0][0] * A[1][1] - A[0][1] * A[1][0];
    if (n === 3) {
      return A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1])
           - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0])
           + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
    }
    return NaN;
  }

  function inv(A) {
    var d = det(A);
    if (Math.abs(d) < 1e-10) return { ok: false, det: d, reason: 'det(A) = 0 nên không có ma trận nghịch đảo.' };
    var n = A.length;
    if (n === 2) {
      return {
        ok: true,
        det: d,
        matrix: [
          [A[1][1] / d, -A[0][1] / d],
          [-A[1][0] / d, A[0][0] / d]
        ]
      };
    }
    // 3x3 cofactor / det
    var M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 3; c++) {
        var sub = [];
        for (var rr = 0; rr < 3; rr++) if (rr !== r) {
          var row = [];
          for (var cc = 0; cc < 3; cc++) if (cc !== c) row.push(A[rr][cc]);
          sub.push(row);
        }
        var cof = ((r + c) % 2 === 0 ? 1 : -1) * (sub[0][0] * sub[1][1] - sub[0][1] * sub[1][0]);
        M[c][r] = cof / d;
      }
    }
    return { ok: true, det: d, matrix: M };
  }

  function mul(A, B) {
    var n = A.length;
    var C = [];
    for (var i = 0; i < n; i++) {
      C[i] = [];
      for (var j = 0; j < n; j++) {
        var s = 0;
        for (var k = 0; k < n; k++) s += A[i][k] * B[k][j];
        C[i][j] = s;
      }
    }
    return C;
  }

  function pow(A, exp) {
    var n = A.length;
    var k = Math.max(0, Math.min(100, Math.round(Number(exp) || 0)));
    var res = [];
    for (var i = 0; i < n; i++) {
      res[i] = [];
      for (var j = 0; j < n; j++) res[i][j] = i === j ? 1 : 0;
    }
    var base = A.map(function (r) { return r.slice(); });
    while (k > 0) {
      if (k & 1) res = mul(res, base);
      base = mul(base, base);
      k >>= 1;
    }
    return res;
  }

  function mulVec(A, v) {
    return A.map(function (row) {
      return row.reduce(function (acc, val, idx) { return acc + val * (v[idx] || 0); }, 0);
    });
  }

  function normalizeVec(v) {
    // Make largest component nicely scaled or unit, prefer readable integer ratios if clean
    var maxAbs = Math.max.apply(null, v.map(Math.abs));
    if (maxAbs < 1e-10) return v;
    var s = v.map(function (x) { return x / maxAbs; });
    // Flip sign if first non-zero is negative
    for (var i = 0; i < s.length; i++) {
      if (Math.abs(s[i]) > 1e-6) {
        if (s[i] < 0) s = s.map(function (x) { return -x; });
        break;
      }
    }
    return s;
  }

  function nullspaceVecs(M) {
    // RREF on n x n matrix M to find basis vectors for M v = 0
    var n = M.length;
    var R = M.map(function (r) { return r.slice(); });
    var pivots = [];
    var row = 0;
    for (var col = 0; col < n && row < n; col++) {
      var best = row;
      for (var i = row + 1; i < n; i++) {
        if (Math.abs(R[i][col]) > Math.abs(R[best][col])) best = i;
      }
      if (Math.abs(R[best][col]) < 1e-7) continue;
      var tmp = R[row]; R[row] = R[best]; R[best] = tmp;
      var pv = R[row][col];
      for (var j = col; j < n; j++) R[row][j] /= pv;
      for (var r2 = 0; r2 < n; r2++) {
        if (r2 !== row && Math.abs(R[r2][col]) > 1e-9) {
          var f = R[r2][col];
          for (var c2 = col; c2 < n; c2++) R[r2][c2] -= f * R[row][c2];
        }
      }
      pivots.push({ row: row, col: col });
      row++;
    }
    var pivotCols = {};
    pivots.forEach(function (p) { pivotCols[p.col] = p.row; });
    var vecs = [];
    for (var fc = 0; fc < n; fc++) {
      if (fc in pivotCols) continue;
      var v = [];
      for (var k = 0; k < n; k++) v[k] = 0;
      v[fc] = 1;
      pivots.forEach(function (p) {
        v[p.col] = -R[p.row][fc];
      });
      vecs.push(normalizeVec(v));
    }
    return vecs.length ? vecs : [];
  }

  function eigen(A) {
    var n = A.length;
    if (n === 2) {
      var tr = A[0][0] + A[1][1];
      var d = det(A);
      var disc = tr * tr - 4 * d;
      if (disc < -1e-9) {
        return {
          complex: true,
          tr: tr, det: d, disc: disc,
          re: tr / 2, im: Math.sqrt(-disc) / 2,
          realValues: []
        };
      }
      var sq = Math.sqrt(Math.max(0, disc));
      var l1 = (tr + sq) / 2;
      var l2 = (tr - sq) / 2;
      var vals = Math.abs(l1 - l2) < 1e-8 ? [l1] : [l1, l2];
      var pairs = vals.map(function (lam) {
        var M = [[A[0][0] - lam, A[0][1]], [A[1][0], A[1][1] - lam]];
        return { val: lam, vecs: nullspaceVecs(M) };
      });
      return { complex: false, tr: tr, det: d, disc: disc, realValues: [l1, l2], pairs: pairs };
    }

    // 3x3: characteristic polynomial lambda^3 - tr*lambda^2 + c1*lambda - det = 0
    var tr3 = A[0][0] + A[1][1] + A[2][2];
    var m00 = A[1][1] * A[2][2] - A[1][2] * A[2][1];
    var m11 = A[0][0] * A[2][2] - A[0][2] * A[2][0];
    var m22 = A[0][0] * A[1][1] - A[0][1] * A[1][0];
    var c1 = m00 + m11 + m22;
    var d3 = det(A);

    // Substitute lambda = t + tr3 / 3 -> t^3 + p*t + q = 0
    var b = -tr3, c = c1, d0 = -d3;
    var p = c - (b * b) / 3;
    var q = (2 * b * b * b) / 27 - (b * c) / 3 + d0;
    var disc3 = (q * q) / 4 + (p * p * p) / 27;
    var shift = -b / 3;

    var poly = function (x) { return x * x * x + b * x * x + c * x + d0; };
    var dpoly = function (x) { return 3 * x * x + 2 * b * x + c; };
    function polish(x0) {
      var x = x0;
      for (var k = 0; k < 20; k++) {
        var fx = poly(x), dfx = dpoly(x);
        if (Math.abs(dfx) < 1e-12) break;
        x -= fx / dfx;
      }
      return x;
    }

    if (disc3 > 1e-9) {
      var s = Math.sqrt(disc3);
      var u = Math.cbrt(-q / 2 + s);
      var v = Math.cbrt(-q / 2 - s);
      var r1 = polish(u + v + shift);
      // Deflate: x^2 + (b + r1)x + (c + r1(b + r1)) = 0
      var qb = b + r1;
      var qc = c + r1 * qb;
      var re = -qb / 2;
      var im = Math.sqrt(Math.max(0, qc - re * re));
      var pairs1 = [{
        val: r1,
        vecs: nullspaceVecs([
          [A[0][0] - r1, A[0][1], A[0][2]],
          [A[1][0], A[1][1] - r1, A[1][2]],
          [A[2][0], A[2][1], A[2][2] - r1]
        ])
      }];
      return {
        complex: true,
        tr: tr3, det: d3, c1: c1,
        re: re, im: im,
        realValues: [r1],
        pairs: pairs1
      };
    }

    var roots;
    if (Math.abs(p) < 1e-11 && Math.abs(q) < 1e-11) {
      roots = [shift, shift, shift];
    } else {
      var rho = 2 * Math.sqrt(Math.max(0, -p / 3));
      var arg = Math.max(-1, Math.min(1, (-q / 2) / Math.sqrt(Math.max(1e-24, -(p * p * p) / 27))));
      var theta = Math.acos(arg);
      roots = [
        polish(rho * Math.cos(theta / 3) + shift),
        polish(rho * Math.cos((theta + 2 * Math.PI) / 3) + shift),
        polish(rho * Math.cos((theta + 4 * Math.PI) / 3) + shift)
      ].sort(function (x, y) { return y - x; });
    }

    var uniq = [];
    roots.forEach(function (r) {
      if (!uniq.some(function (u) { return Math.abs(u - r) < 1e-5; })) uniq.push(r);
    });
    var pairs3 = uniq.map(function (lam) {
      return {
        val: lam,
        vecs: nullspaceVecs([
          [A[0][0] - lam, A[0][1], A[0][2]],
          [A[1][0], A[1][1] - lam, A[1][2]],
          [A[2][0], A[2][1], A[2][2] - lam]
        ])
      };
    });
    return { complex: false, tr: tr3, det: d3, c1: c1, realValues: roots, pairs: pairs3 };
  }

  if (typeof window !== 'undefined') {
    window.SCRATCH_ENGINES = window.SCRATCH_ENGINES || {};
    window.SCRATCH_ENGINES.matrix = {
      det: det,
      inv: inv,
      pow: pow,
      mulVec: mulVec,
      eigen: eigen
    };
  }

  function mount(el, ctx) {
    ensureCss();
    ctx = ctx || {};

    function defaultState() {
      return {
        size: 2,
        op: 'eigen', // 'det' | 'inv' | 'eigen' | 'pow' | 'mulv'
        nPow: '3',
        m2: [['1', '4'], ['0.5', '0']],
        m3: [['2', '1', '0'], ['0', '2', '1'], ['0', '0', '3']],
        v2: ['1', '0'],
        v3: ['1', '0', '0']
      };
    }

    var S = Object.assign(defaultState(), ctx.state || {});

    function persist() {
      if (typeof ctx.save === 'function') ctx.save(JSON.parse(JSON.stringify(S)));
    }

    el.innerHTML = '';
    var root = document.createElement('div');
    root.className = 'st-root';
    root.innerHTML =
      '<div class="st-bar">' +
        '<div class="st-seg">' +
          '<button type="button" data-sz="2">2×2</button>' +
          '<button type="button" data-sz="3">3×3</button>' +
        '</div>' +
        '<button type="button" class="sm" id="mx-t15">t15 Leslie</button>' +
        '<button type="button" class="sm" id="mx-t28">t28 Hệ 2D</button>' +
      '</div>' +
      '<div class="st-card">' +
        '<div class="st-row" style="align-items:flex-start">' +
          '<div><div class="st-hint" style="margin-bottom:4px">Ma trận A</div><div class="st-mat-wrap"><div class="st-mat-grid" id="mx-grid"></div></div></div>' +
          '<div id="mx-extra"></div>' +
        '</div>' +
        '<div class="st-seg" id="mx-ops">' +
          '<button type="button" data-op="det">det(A)</button>' +
          '<button type="button" data-op="inv">A⁻¹</button>' +
          '<button type="button" data-op="eigen">Trị & Véc-tơ riêng</button>' +
          '<button type="button" data-op="pow">Aⁿ</button>' +
          '<button type="button" data-op="mulv">A · v</button>' +
        '</div>' +
        '<div class="st-katex-box" id="mx-out"></div>' +
      '</div>';
    el.appendChild(root);

    var grid = root.querySelector('#mx-grid');
    var extra = root.querySelector('#mx-extra');
    var out = root.querySelector('#mx-out');

    function getMatrix() {
      var raw = S.size === 2 ? S.m2 : S.m3;
      return raw.map(function (r) {
        return r.map(function (c) { return parseFloat(String(c).replace(',', '.')) || 0; });
      });
    }

    function getVector() {
      var raw = S.size === 2 ? S.v2 : S.v3;
      return raw.map(function (c) { return parseFloat(String(c).replace(',', '.')) || 0; });
    }

    function buildInputs() {
      root.querySelectorAll('[data-sz]').forEach(function (b) {
        b.classList.toggle('on', Number(b.getAttribute('data-sz')) === S.size);
      });
      var raw = S.size === 2 ? S.m2 : S.m3;
      grid.style.gridTemplateColumns = 'repeat(' + S.size + ', minmax(58px, 76px))';
      grid.innerHTML = '';
      for (var r = 0; r < S.size; r++) {
        for (var c = 0; c < S.size; c++) {
          (function (rr, cc) {
            var inp = document.createElement('input');
            inp.setAttribute('inputmode', 'decimal');
            inp.value = raw[rr][cc];
            inp.oninput = function () { raw[rr][cc] = inp.value; persist(); compute(); };
            grid.appendChild(inp);
          })(r, c);
        }
      }

      extra.innerHTML = '';
      if (S.op === 'pow') {
        extra.innerHTML = '<div class="st-field" style="max-width:92px"><label>Số mũ n</label><input id="mx-npow" inputmode="numeric" value="' + S.nPow + '"></div>';
        extra.querySelector('#mx-npow').oninput = function (e) { S.nPow = e.target.value; persist(); compute(); };
      } else if (S.op === 'mulv') {
        var wrap = document.createElement('div');
        wrap.innerHTML = '<div class="st-hint" style="margin-bottom:4px">Véc-tơ v</div><div class="st-mat-wrap"><div class="st-mat-grid" style="grid-template-columns:72px"></div></div>';
        var vg = wrap.querySelector('.st-mat-grid');
        var vr = S.size === 2 ? S.v2 : S.v3;
        for (var i = 0; i < S.size; i++) {
          (function (idx) {
            var inp = document.createElement('input');
            inp.setAttribute('inputmode', 'decimal');
            inp.value = vr[idx];
            inp.oninput = function () { vr[idx] = inp.value; persist(); compute(); };
            vg.appendChild(inp);
          })(i);
        }
        extra.appendChild(wrap);
      }
    }

    function compute() {
      root.querySelectorAll('[data-op]').forEach(function (b) {
        b.classList.toggle('on', b.getAttribute('data-op') === S.op);
      });
      var A = getMatrix();
      var tex = '';
      if (S.op === 'det') {
        var d = det(A);
        if (S.size === 2) {
          tex = '\\det(A) = (' + fmt(A[0][0]) + ')(' + fmt(A[1][1]) + ') - (' + fmt(A[0][1]) + ')(' + fmt(A[1][0]) + ') = ' + fmt(d, 5);
        } else {
          tex = '\\det(A) = ' + fmt(d, 5);
        }
      } else if (S.op === 'inv') {
        var iv = inv(A);
        if (!iv.ok) tex = '\\det(A) = 0 \\Rightarrow \\text{Không có ma trận nghịch đảo } A^{-1}';
        else tex = '\\det(A) = ' + fmt(iv.det, 4) + ',\\qquad A^{-1} = ' + matTex(iv.matrix);
      } else if (S.op === 'pow') {
        var n = Math.max(0, Math.min(100, parseInt(S.nPow, 10) || 0));
        tex = 'A^{' + n + '} = ' + matTex(pow(A, n));
      } else if (S.op === 'mulv') {
        var v = getVector();
        tex = 'A\\cdot v = ' + matTex(A) + vecTex(v) + ' = ' + vecTex(mulVec(A, v));
      } else {
        var eg = eigen(A);
        if (S.size === 2) {
          tex = '\\lambda^2 - (' + fmt(eg.tr, 3) + ')\\lambda + (' + fmt(eg.det, 3) + ') = 0,\\quad \\Delta = ' + fmt(eg.disc, 4);
          if (eg.complex) {
            tex += ' < 0 \\\\ \\lambda = ' + fmt(eg.re, 4) + ' \\pm ' + fmt(eg.im, 4) + 'i\\;(\\text{trị riêng phức})';
          } else {
            tex += '\\\\ ' + eg.pairs.map(function (p, idx) {
              var vs = p.vecs.length ? p.vecs.map(vecTex).join(',\\;') : '\\text{trùng}';
              return '\\lambda_{' + (idx + 1) + '} = ' + fmt(p.val, 4) + '\\;\\Rightarrow\\; v = ' + vs;
            }).join('\\\\ ');
          }
        } else {
          tex = '\\operatorname{tr}(A)=' + fmt(eg.tr, 3) + ',\\;\\det(A)=' + fmt(eg.det, 3);
          if (eg.pairs.length) {
            tex += '\\\\ ' + eg.pairs.map(function (p, idx) {
              var vs = p.vecs.length ? p.vecs.map(vecTex).join(',\\;') : '';
              return '\\lambda_{' + (idx + 1) + '}=' + fmt(p.val, 4) + (vs ? '\\;\\Rightarrow\\;v=' + vs : '');
            }).join('\\\\ ');
          }
          if (eg.complex) {
            tex += '\\\\ \\lambda_{2,3} = ' + fmt(eg.re, 4) + ' \\pm ' + fmt(eg.im, 4) + 'i\\;(\\text{cặp nghiệm phức})';
          }
        }
      }
      renderTex(out, tex, true);
    }

    root.querySelectorAll('[data-sz]').forEach(function (b) {
      b.onclick = function () {
        S.size = Number(b.getAttribute('data-sz'));
        persist(); buildInputs(); compute();
      };
    });
    root.querySelectorAll('[data-op]').forEach(function (b) {
      b.onclick = function () {
        S.op = b.getAttribute('data-op');
        persist(); buildInputs(); compute();
      };
    });
    root.querySelector('#mx-t15').onclick = function () {
      S.size = 2; S.m2 = [['1', '4'], ['0.5', '0']]; S.op = 'eigen';
      persist(); buildInputs(); compute();
    };
    root.querySelector('#mx-t28').onclick = function () {
      S.size = 2; S.m2 = [['1.1', '0.4'], ['0.2', '0.9']]; S.v2 = ['30', '0']; S.op = 'eigen';
      persist(); buildInputs(); compute();
    };

    buildInputs();
    compute();

    return {
      destroy: function () { el.innerHTML = ''; },
      reset: function () { S = defaultState(); persist(); buildInputs(); compute(); }
    };
  }

  if (typeof window !== 'undefined') {
    window.SCRATCH_TOOLS = window.SCRATCH_TOOLS || [];
    window.SCRATCH_TOOLS.push({
      id: 'matrix',
      name: 'Ma trận',
      icon: '▦',
      phan: ['*'],
      mount: mount
    });
  }
})();
