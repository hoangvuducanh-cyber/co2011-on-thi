/* Lõi chung: dữ liệu, vẽ công thức, thẻ công thức, cửa sổ gốc, video. */
(function () {
  var TEX = {};

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function tex(t, disp, fallbackRaw) {
    var src = String(t || ''), key = (disp ? 'D' : 'I') + src;
    if (TEX[key]) return TEX[key];
    try {
      var out = window.katex.renderToString(src, { strict: 'ignore', displayMode: !!disp, throwOnError: true });
      return (TEX[key] = out);
    } catch (e) {
      if (fallbackRaw === undefined) console.error('KaTeX', src, e.message);
    }
    return fallbackRaw !== undefined ? esc(fallbackRaw) : '<code>' + esc(src) + '</code>';
  }

  function normMath(m) {
    return String(m || '')
      .replace(/\u2212/g, '-')
      .replace(/(\d),(\d)/g, '$1{,}$2')
      .replace(/\u00D7/g, '\\times ')
      .replace(/\u00F7/g, '\\div ');
  }

  function autoMath(plain) {
    var s = String(plain == null ? '' : plain).replace(/[\uE000\uE001]/g, '');
    if (!s) return '';
    var tokens = [];
    function stash(texCode, rawMatch) {
      var id = tokens.length;
      tokens.push({ tex: texCode, raw: rawMatch });
      return '\uE000M' + id + '\uE001';
    }

    // 1. Derivatives: dP/dt, dN/dt
    s = s.replace(/\bd([A-Za-z])\/d([a-z])\b/g, function (m, y, x) {
      return stash('\\tfrac{d' + y + '}{d' + x + '}', m);
    });
    // 2. e^(...)
    s = s.replace(/\be\^\(([^()\u00C0-\u024F\u1E00-\u1EFF]{1,24})\)/g, function (m, exp) {
      if (/\b(SHIFT|ALPHA|MENU|CALC|SOLVE|MODE|OPTN|Ans)\b/.test(exp)) return m;
      return stash('e^{' + normMath(exp) + '}', m);
    });
    // 3. sqrt(...)
    s = s.replace(/\bsqrt\(([^()\u00C0-\u024F\u1E00-\u1EFF]{1,28})\)/g, function (m, inner) {
      return stash('\\sqrt{' + normMath(inner) + '}', m);
    });
    // 4. ln(...)
    s = s.replace(/\bln\(([^()\u00C0-\u024F\u1E00-\u1EFF]{1,28})\)/g, function (m, inner) {
      return stash('\\ln\\!\\left(' + normMath(inner) + '\\right)', m);
    });
    // 5. lim <expr>
    s = s.replace(/\blim\s+([A-Za-z]\([a-z]\))/g, function (m, fn) {
      return stash('\\lim ' + normMath(fn), m);
    });
    // 6. Parenthesized fractions (A)/(B) without Vietnamese diacritics
    s = s.replace(/\(([^()\u00C0-\u024F\u1E00-\u1EFF]{1,24})\)\s*\/\s*\(([^()\u00C0-\u024F\u1E00-\u1EFF]{1,24})\)/g, function (m, a, b) {
      if (m.indexOf('\uE000') >= 0) return m;
      return stash('\\tfrac{' + normMath(a) + '}{' + normMath(b) + '}', m);
    });
    // 7. Powers a^b and 2ⁿ
    s = s.replace(/(?<![A-Za-z0-9\u00C0-\u1EFF\uE000-\uE001])([A-Za-z]|\d+(?:[.,]\d+)?)\^(\([^()\u00C0-\u024F\u1E00-\u1EFF]{1,16}\)|\{[^}{\u00C0-\u024F\u1E00-\u1EFF]{1,12}\}|[+\-\u2212]?[A-Za-z0-9]+)(?![A-Za-z0-9\u00C0-\u1EFF])/g, function (m, base, exp) {
      if (m.indexOf('\uE000') >= 0) return m;
      var first = exp.charAt(0), last = exp.charAt(exp.length - 1);
      var cleanExp = ((first === '(' && last === ')') || (first === '{' && last === '}')) ? exp.slice(1, -1) : exp;
      return stash(normMath(base) + '^{' + normMath(cleanExp) + '}', m);
    });
    s = s.replace(/(\d)\u207F/g, function (m, base) {
      return stash(base + '^n', m);
    });
    // 8. Explicit subscripts x_i, P_0, F_D, a_{n+1}
    s = s.replace(/(?<![A-Za-z0-9_\u00C0-\u1EFF\uE000-\uE001])([A-Za-z])_(\{[^}{\u00C0-\u024F\u1E00-\u1EFF]{1,12}\}|[A-Za-z0-9+\u2212\-]{1,6})(?![A-Za-z0-9_\u00C0-\u1EFF])/g, function (m, v, sub) {
      var cleanSub = (sub.charAt(0) === '{' && sub.charAt(sub.length - 1) === '}') ? sub.slice(1, -1) : sub;
      return stash(v + '_{' + normMath(cleanSub) + '}', m);
    });
    // 9. Common single-digit math subscripts q0, q1, P0, a0, x0
    s = s.replace(/(?<![A-Za-z0-9_#\u00C0-\u1EFF\uE000-\uE001])(q|P|a|x)([0-9])(?![0-9A-Za-z\u00C0-\u1EFF])/g, function (m, v, d) {
      return stash(v + '_{' + d + '}', m);
    });
    // 10. Tight numeric fractions a/b
    s = s.replace(/(?<![\d.,A-Za-z\/:#\-\uE000-\uE001])(\d{1,4}(?:[.,]\d+)?)\/(\d{1,4}(?:[.,]\d+)?)(?![\d.,A-Za-z\/-])/g, function (m, a, b) {
      return stash('\\tfrac{' + normMath(a) + '}{' + normMath(b) + '}', m);
    });
    // 11. Tight variable fractions P/1000, P/K, K/P
    s = s.replace(/(?<![A-Za-z0-9\u00C0-\u1EFF\/\uE000-\uE001])([A-Z])\/([A-Z]|\d{2,5})(?![A-Za-z0-9\u00C0-\u1EFF\/])/g, function (m, a, b) {
      return stash('\\tfrac{' + a + '}{' + b + '}', m);
    });
    // 12. ASCII operators <=, >=, !=, ->
    s = s.replace(/(?<![-<>=!])(<=|>=|!=|(?<!-)->)(?![->])/g, function (m) {
      var map = { '<=': '\\le', '>=': '\\ge', '!=': '\\ne', '->': '\\to' };
      return stash(map[m] || m, m);
    });
    // 13. Standalone Unicode math symbols
    var symMap = {
      '\u2264': '\\le',
      '\u2265': '\\ge',
      '\u2260': '\\ne',
      '\u2192': '\\to',
      '\u2194': '\\leftrightarrow',
      '\u221E': '\\infty',
      '\u2208': '\\in',
      '\u2209': '\\notin',
      '\u2205': '\\emptyset',
      '\u222A': '\\cup',
      '\u2229': '\\cap',
      '\u2248': '\\approx',
      '\u03B4': '\\delta',
      '\u03B5': '\\varepsilon',
      '\u03BB': '\\lambda'
    };
    s = s.replace(/[\u2264\u2265\u2260\u2192\u2194\u221E\u2208\u2209\u2205\u222A\u2229\u2248\u03B4\u03B5\u03BB]/g, function (m) {
      return stash(symMap[m], m);
    });

    var escaped = esc(s);
    return escaped.replace(/\uE000M(\d+)\uE001/g, function (_, idx) {
      var tok = tokens[+idx];
      return tex(tok.tex, false, tok.raw);
    });
  }

  function rich(s) {
    var mo = false; // **chữ** = tô sáng, được phép bọc cả công thức
    return String(s == null ? '' : s).split(/(\$[^$]+\$)/).map(function (p, i) {
      return i % 2 ? tex(p.slice(1, -1), false) : p.split('**').map(autoMath).reduce(function (a, b) { mo = !mo; return a + (mo ? '<mark>' : '</mark>') + b; });
    }).join('') + (mo ? '</mark>' : '');
  }

  function para(s) {
    return String(s == null ? '' : s).split(/\n\n/).map(function (p) {
      return '<p>' + p.split('\n').map(rich).join('<br>') + '</p>';
    }).join('');
  }

  // công thức đứng riêng một dòng; có lẫn chữ thì để nguyên dòng
  function toan(s) {
    s = String(s == null ? '' : s).trim();
    if (!s) return '';
    var m = /^\$([^$]+)\$$/.exec(s), t = m ? m[1] : s.indexOf('$') < 0 ? s : '';
    return '<div class="toan"' + (t ? ' data-t="' + esc(t) + '"' : '') + '>' + (t ? tex(t, true) : '<div class="toan-lan">' + rich(s) + '</div>') + '</div>';
  }

  // tách công thức thành khúc ở chỗ ngắt tự nhiên (ngoài mọi ngoặc nhọn, \left..\right, \begin..\end)
  function khuc(t, re) {
    var out = [], d = 0, tu = 0, tok = /\\(?:begin|end)\{[^}]*\}|\\[a-zA-Z]+|\\.|[{}]|[\s\S]/g, m;
    while ((m = tok.exec(t))) {
      var x = m[0];
      if (x === '{' || /^\\(begin|left$)/.test(x)) d++;
      else if (x === '}' || /^\\(end|right$)/.test(x)) d--;
      else if (!d && m.index > tu && re.test(x)) { out.push(t.slice(tu, m.index)); tu = m.index; }
    }
    out.push(t.slice(tu));
    return out.filter(function (k) { return k.replace(/\\q*quad|[\s,;]/g, ''); });
  }
  function dai(t) { return t.replace(/\\(text|mathrm|frac|dfrac|tfrac|left|right|displaystyle|,|;|!)/g, '').replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}^_\s]/g, '').length; }
  function gay(t, suc) { // gom khúc thành dòng, mỗi dòng không quá sức chứa
    function gom(K) { var L = [], c = ''; K.forEach(function (k) { if (c && dai(c + k) > suc) { L.push(c); c = k; } else c += k; }); if (c) L.push(c); return L; }
    var L = [];
    gom(khuc(t, /^\\(q?quad|implies|Rightarrow|Longrightarrow|iff)$/)).forEach(function (k) { L = L.concat(dai(k) > suc * 1.25 ? gom(khuc(k, /^(=|\+|\\approx|\\cup|,)$/)) : [k]); });
    return L.map(function (k) { return k.replace(/^(\s|\\q?quad(?![a-z])|\\[;,]|,)+|(\s|\\q?quad|\\[;,])+$/g, ''); });
  }

  // công thức rộng hơn khung: xuống dòng ở chỗ hợp lý, còn dư thì thu nhỏ cho vừa
  function vua(root) {
    (root || document).querySelectorAll('.toan').forEach(function (t) {
      var cs = getComputedStyle(t), have = t.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), src = t.getAttribute('data-t');
      if (have < 40) return;
      function can() { var w = 0; t.querySelectorAll('.katex-html').forEach(function (h) { var x = 0; h.querySelectorAll(':scope > .base').forEach(function (b) { x += b.getBoundingClientRect().width; }); w = Math.max(w, x); }); return w || t.firstChild.scrollWidth; }
      t.style.fontSize = '';
      if (t._gay) { t.innerHTML = tex(src, true); t._gay = 0; }
      var need = can();
      if (src && need > have * 1.08) {
        var L = gay(src, dai(src) * have / need * 1.05);
        if (L.length > 1) { t.innerHTML = tex('\\begin{gathered}' + L.join('\\\\[4pt]') + '\\end{gathered}', true, src); t._gay = 1; need = can(); }
      }
      if (need > have) t.style.fontSize = Math.max(0.6, have / need * 0.985).toFixed(3) + 'em';
    });
    (root || document).querySelectorAll('.choice-btn > span, .op3').forEach(function (t) { // đáp án dài: co chữ, khỏi phải cuộn ngang
      t.style.fontSize = '';
      if (t.clientWidth > 40 && t.scrollWidth > t.clientWidth + 1) t.style.fontSize = Math.max(0.7, t.clientWidth / t.scrollWidth * 0.98).toFixed(3) + 'em';
    });
  }

  function casio(s) {
    return '<div class="casio"><span class="casio-i">Casio</span><span class="casio-t">' + String(s).split(/(\$[^$]+\$|MENU(?: \d)?|SHIFT|Ans|S⇔D|CALC)/).map(function (p, i) {
      return i % 2 ? (p.charAt(0) === '$' ? rich(p) : '<kbd>' + esc(p) + '</kbd>') : esc(p);
    }).join('') + '</span></div>';
  }

  function letter(s) {
    var m = /^([A-D])\.\s*([\s\S]*)$/.exec(String(s || '').trim());
    return m ? [m[1], m[2]] : ['', String(s || '')];
  }

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ---------- dữ liệu ---------- */
  var D = window.DATA, byId = {}, bank = [], byQ = {};
  D.topics.forEach(function (t) {
    byId[t.id] = t;
    t.qs.forEach(function (q) { q.tid = t.id; q.phan = t.phan; bank.push(q); byQ[q.qid] = q; });
  });
  // câu có sẵn, hoặc câu máy ra (t08:g0_123): cùng mã thì luôn ra đúng câu đó
  function cau(qid) {
    if (byQ[qid]) return byQ[qid];
    var q = null;
    try { q = window.SINH && SINH.lay(qid); } catch (e) { console.error(e); }
    if (q) q.phan = byId[q.tid].phan;
    return q || undefined;
  }
  // giữ khóa nháp của bản trước (t08:dk:0) để chữ viết cũ không mất
  function khoaNhap(qid) { return qid.replace(/:(dk|bt|dp)(\d+)$/, ':$1:$2'); }
  function so(t) { return String(t.so).padStart(2, '0'); }
  function mauPhan(p) { return /automata/i.test(p) ? 'au' : /rời rạc/i.test(p) ? 'rr' : 'lt'; }

  // đáp án xếp lại ngẫu nhiên, trừ khi phương án trỏ tới phương án khác, hoặc hình có ghi chữ A B C D của đề
  (D.de || []).forEach(function (d) { d.cau = d.cau.map(function (q) { return q.lua_chon ? q : byQ[q.qid]; }); d.cau.forEach(function (q) { q.tid = q.qid.split(':')[0]; q.phan = byId[q.tid].phan; byQ[q.qid] = q; }); }); // câu của đề cố định: không vào bank, chưa thi thì chưa lộ
  if (window.VT) VT.q.forEach(function (q) { q.tid = q.qid.split(':')[0]; q.phan = byId[q.tid].phan; byQ[q.qid] = q; }); // bộ Võ Tiến: mục riêng, không vào bank
  var GIU = { 't40:vt12': 1, 't37:vt25': 1, 't37:vt28': 1, 't40:vt21': 1, 't40:vt22': 1, 't40:vt23': 1, 't41:vt27': 1, 't03:de': 1, 't03:bt0': 1, 't09:de': 1, 't20:de': 1, 't22:bt0': 1, 't22:bt1': 1, 't24:de': 1 };
  function xaoCau(q, xao) {
    var L = 'ABCD', ps = q.lua_chon.map(letter), map = {}, sai = {};
    var giu = xao === false || GIU[q.qid] || ps.some(function (p) { return /(phương án|đáp án|đáp số) (khác|trên)|tất cả|cả (ba|hai|[A-D23])(?!\w)|không có|(^|\W)[A-D] (và|hoặc) [A-D](\W|$)/i.test(p[1]); });
    var mix = giu ? ps : shuffle(ps);
    mix.forEach(function (p, i) { map[p[0]] = L[i]; });
    function doi(x) { return String(x || '').replace(/‹([A-D])›/g, function (_, c) { return map[c]; }); }
    Object.keys(q.sai || {}).forEach(function (k) { sai[map[k]] = doi(q.sai[k]); });
    return {
      op: mix.map(function (p, i) { return [L[i], p[1]]; }), da: map[q.dap_an], sai: sai, chot: doi(q.chot), doc: doi(q.doc_de),
      steps: q.steps.map(function (x) { return { lam: doi(x.lam), tex: x.tex, vi: doi(x.vi_sao) }; })
    };
  }

  /* ---------- mảnh giao diện ---------- */
  function theCT(p, o) {
    o = o || {};
    var thuoc = p.muc === 'thuoc';
    return '<article class="ct' + (thuoc ? ' is-thuoc' : '') + '">' + (o.tran ? '' : '<span class="ct-nhan">' + (thuoc ? 'Phải thuộc' : 'Hiểu là đủ') + '</span>') + toan(p.ct) +
      (o.gon ? '' : (p.meo_nho ? '<p class="ct-meo">' + rich(p.meo_nho) + '</p>' : '') + (p.doc ? '<p class="ct-doc">' + rich(p.doc) + '</p>' : '')) + '</article>';
  }

  function modal(html, o) {
    var root = document.getElementById('modal-root'), truoc = document.activeElement;
    function dong() { root.innerHTML = ''; document.removeEventListener('keydown', phim); if (o && o.dong) o.dong(); if (truoc && truoc.focus) truoc.focus(); }
    function phim(e) { if (e.key === 'Escape') dong(); }
    root.innerHTML = '<div class="mo"><div class="mo-hop" role="dialog" aria-modal="true"><button type="button" class="ib mo-dong" aria-label="Đóng">✕</button>' + html + '</div></div>';
    root.querySelector('.mo-dong').onclick = dong;
    root.firstChild.onclick = function (e) { if (e.target === root.firstChild) dong(); };
    document.addEventListener('keydown', phim);
    root.querySelector('.mo-dong').focus({ preventScroll: true });
    vua(root);
    return { el: root.firstChild, dong: dong };
  }

  function goc(id) {
    var g = GOC[id], viz;
    var m = modal('<h2 class="mo-ten">' + rich(g.ten) + '</h2><div class="mo-hinh"></div>' + g.y.map(function (y) { return '<p class="goc-y">' + rich(y) + '</p>'; }).join('') +
      (g.bam ? '<div class="casio"><span class="casio-i">Casio</span><span class="casio-t">' + rich(g.bam) + '</span></div>' : '') +
      '<div class="goc-thu"><b>Thử liền:</b> ' + rich(g.hoi) + '<div class="goc-op"></div></div>', { dong: function () { if (viz) viz.destroy(); } });
    viz = VIZ.mount(m.el.querySelector('.mo-hinh'), g.hinh);
    var op = m.el.querySelector('.goc-op');
    shuffle([0, 1, 2]).forEach(function (i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'op3'; b.innerHTML = rich(g.op[i]);
      b.onclick = function () { b.classList.add(i ? 'is-wrong' : 'is-correct'); if (!i) { op.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); STORE.gocXong(id); document.querySelectorAll('[data-goc="' + id + '"]').forEach(function (c) { c.classList.add('is-xong'); }); } };
      op.appendChild(b);
    });
  }
  function chipGoc(tid) {
    var x = STORE.getState().goc || {};
    return (GOC_CUA[tid] || []).map(function (id) { return '<button type="button" class="chip-btn' + (x[id] ? ' is-xong' : '') + '" data-goc="' + id + '">' + rich(GOC[id].ten) + '</button>'; }).join('');
  }
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('[data-goc]');
    if (c) goc(c.getAttribute('data-goc'));
  });

  /* ---------- video ---------- */
  // số chữ phải đọc; một biểu thức toán tính như vài chữ
  function chu(s) { return String(s || '').replace(/\$[^$]*\$/g, function (m) { return ' x'.repeat(Math.min(8, 1 + Math.ceil(m.length / 10))) + ' '; }).split(/\s+/).filter(Boolean).length; }
  // giờ của một câu: ít nhất bằng nhịp thi 3:12, đề dài hoặc nhiều bước thì thêm, tối đa 6 phút
  function giay(q) {
    var t = 100 + 1.3 * chu(q.text + ' ' + (q.lua_chon || []).join(' ')) + 15 * (q.steps || []).length;
    return Math.max(192, Math.min(360, Math.ceil(t / 15) * 15));
  }
  function gio(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  // Bấm phát rồi đổi đoạn, đổi trang khi video còn đang tải: trình duyệt hủy lệnh phát (AbortError). Chuyện thường, nuốt ngay tại chỗ cho mọi video.
  (function () {
    var P = window.HTMLMediaElement && HTMLMediaElement.prototype, phat = P && P.play;
    if (phat) P.play = function () { var p = phat.apply(this, arguments); if (p && p.catch) p.catch(function () {}); return p; };
  })();
  var DO = [1, 1.25, 1.5, 2], doPhat = 1, coiToi = {}; // tốc độ dùng chung cho mọi video, chỗ đang xem dở của từng đoạn
  try { doPhat = +localStorage.getItem('co2011_c_tocdo') || 1; } catch (x) {}
  function videoEl(v) {
    var d = document.createElement('div'), s = +v.start || 0, e = +v.end || 0, ma = v.file + '|' + s, tu = coiToi[ma] || s, het = false, thu = 0;
    d.className = 'vid';
    var vid = document.createElement('video');
    vid.controls = true; vid.playsInline = true; vid.preload = 'none';
    vid.setAttribute('playsinline', '');
    vid.poster = 'poster/' + v.file.replace(/^videos\//, '').replace(/\.mp4$/, '') + '-' + Math.round(s) + '.jpg';
    vid.src = v.file + '#t=' + tu;
    var loi = document.createElement('button');
    loi.type = 'button'; loi.className = 'btn btn-sec vid-loi'; loi.hidden = true; loi.textContent = 'Mạng chập chờn, bấm để tải lại';
    loi.onclick = function () { thu = 0; taiLai(); };
    function taiLai() { loi.hidden = true; tu = coiToi[ma] || s; vid.load(); vid.play(); }
    vid.addEventListener('loadedmetadata', function () { vid.playbackRate = doPhat; if (Math.abs(vid.currentTime - tu) > 1) { try { vid.currentTime = tu; } catch (x) {} } });
    vid.addEventListener('timeupdate', function () {
      if (vid.currentTime > s) coiToi[ma] = e && vid.currentTime >= e - 2 ? s : vid.currentTime;
      if (e && !het && vid.currentTime >= e) { het = true; vid.pause(); }
    });
    vid.addEventListener('playing', function () { thu = 0; loi.hidden = true; });
    vid.addEventListener('error', function () { // mã 1 = tự hủy vì đổi đoạn, không phải hỏng; mất mạng thì tự thử lại 2 lần rồi mới hỏi
      if (!vid.isConnected || !vid.error || vid.error.code === 1) return;
      if (vid.error.code === 2 && thu++ < 2) setTimeout(function () { if (vid.isConnected) taiLai(); }, 800); else loi.hidden = false;
    });
    var td = document.createElement('div');
    td.className = 'vid-do'; td.innerHTML = '<span>Tốc độ</span>' + DO.map(function (x) { return '<button type="button" data-do="' + x + '" aria-pressed="' + (x === doPhat) + '">' + String(x).replace('.', ',') + '×</button>'; }).join('');
    td.onclick = function (ev) {
      var b = ev.target.closest('[data-do]'); if (!b) return;
      doPhat = +b.getAttribute('data-do'); try { localStorage.setItem('co2011_c_tocdo', doPhat); } catch (x) {}
      document.querySelectorAll('.vid video').forEach(function (z) { z.playbackRate = doPhat; });
      document.querySelectorAll('[data-do]').forEach(function (z) { z.setAttribute('aria-pressed', +z.getAttribute('data-do') === doPhat); });
    };
    d.appendChild(vid); d.appendChild(loi); d.appendChild(td);
    return d;
  }
  // các đoạn video của 1 dạng: hiện sẵn đoạn đầu, bấm số để đổi đoạn
  function video(box, tid) {
    var L = D.video.dang[tid] || [];
    if (!L.length) { box.hidden = true; return; }
    box.innerHTML = '<h3 class="muc">Video giảng <span class="nho">' + gio(L[0].end - L[0].start) + '</span></h3><div class="vid-cho"></div>' +
      (L.length > 1 ? '<div class="vid-doan">' + L.map(function (v, i) { return '<button type="button" class="chip-btn' + (i ? '' : ' is-on') + '" data-i="' + i + '">Đoạn ' + (i + 1) + ' · ' + gio(v.end - v.start) + '</button>'; }).join('') + '</div>' : '');
    var cho = box.querySelector('.vid-cho'), nho = box.querySelector('.nho');
    cho.appendChild(videoEl(L[0]));
    box.querySelectorAll('[data-i]').forEach(function (b) {
      b.onclick = function () {
        var v = L[+b.getAttribute('data-i')];
        cho.innerHTML = ''; cho.appendChild(videoEl(v)); nho.textContent = gio(v.end - v.start);
        box.querySelectorAll('[data-i]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      };
    });
  }

  function hinh(el, qid, k) {
    var s = (window.HINH && HINH[qid]) || (cau(qid) || {}).hinh;
    if (!s) { el.hidden = true; return { step: function () {}, destroy: function () {} }; }
    el.hidden = false;
    var v = VIZ.mount(el, s);
    v.step(k || 0, true);
    return v;
  }

  window.RENDER = {
    esc: esc, tex: tex, rich: rich, para: para, toan: toan, vua: vua, casio: casio, letter: letter, shuffle: shuffle, xaoCau: xaoCau,
    topics: D.topics, de: D.de || [], bank: bank, topic: function (id) { return byId[id]; }, cau: cau, khoaNhap: khoaNhap, so: so, mauPhan: mauPhan,
    theCT: theCT, modal: modal, goc: goc, chipGoc: chipGoc, video: video, videoEl: videoEl, gio: gio, giay: giay, chu: chu, hinh: hinh
  };
  var rz = 0;
  function doLai() { cancelAnimationFrame(rz); rz = requestAnimationFrame(function () { vua(document); }); }
  window.addEventListener('resize', doLai);
  // font toán về trễ thì bề rộng công thức đổi: gọi về sớm, xong thì đo lại
  if (document.fonts && document.fonts.load) Promise.all(['1em KaTeX_Main', 'bold 1em KaTeX_Main', 'italic 1em KaTeX_Math', '1em KaTeX_AMS', '1em KaTeX_Size1', '1em KaTeX_Size2', '1em KaTeX_Size3'].map(function (f) { return document.fonts.load(f).catch(function () {}); })).then(doLai);
})();
