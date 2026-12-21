(function () {
  var SYMS = ['r', 'b', 'xs', 'n', 'a0', 'acc', 'rej', 'q', 'sym'];
  var DEF = { r: 'r', b: 'b', xs: 'x^*', n: 'n', a0: 'a_0', acc: '\\checkmark', rej: '\\times', q: 'q', sym: 's' };

  var cache = {
    index: null,
    videoMap: null,
    topics: {},
    figPromises: {},
    bank: null
  };

  var FOLD_KEY = 'co2011_fold_v1';

  function getFoldState() {
    try {
      var raw = sessionStorage.getItem(FOLD_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function setFoldOpen(key, isOpen) {
    if (!key) return;
    try {
      var st = getFoldState();
      if (isOpen) st[key] = 1;
      else delete st[key];
      sessionStorage.setItem(FOLD_KEY, JSON.stringify(st));
    } catch (e) {}
  }

  function wireFolds(root) {
    if (!root) return;
    var st = getFoldState();
    root.querySelectorAll('details[data-fold-key]').forEach(function (d) {
      var k = d.getAttribute('data-fold-key');
      if (k && st[k]) d.open = true;
    });
    if (root._foldsWired) return;
    root._foldsWired = true;
    root.addEventListener('toggle', function (e) {
      var d = e.target;
      if (d && d.tagName === 'DETAILS') {
        var k = d.getAttribute('data-fold-key');
        if (k) setFoldOpen(k, d.open);
      }
    }, true);
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function tex(t, disp, fallbackRaw) {
    var src = String(t || '');
    try {
      if (window.katex && window.katex.renderToString) {
        var out = window.katex.renderToString(src, {
          trust: true,
          strict: 'ignore',
          displayMode: !!disp,
          throwOnError: false
        });
        if (out && out.indexOf('katex-error') < 0) return out;
      }
    } catch (e) {}
    if (fallbackRaw !== undefined) return esc(fallbackRaw);
    return '<code>' + esc(src) + '</code>';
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

  function formulaCard(texStr, compact) {
    return '<div class="formula-card' + (compact ? ' is-compact' : '') + '">' +
      '<div class="formula-scroll">' + tex(texStr, true) + '</div></div>';
  }

  function rich(s) {
    return String(s == null ? '' : s)
      .split(/(\$\$[^$]+\$\$|\$[^$]+\$)/)
      .map(function (p, i) {
        if (i % 2 === 1) {
          if (p.slice(0, 2) === '$$' && p.slice(-2) === '$$' && p.length > 4) {
            return formulaCard(p.slice(2, -2), true);
          }
          return tex(p.slice(1, -1), false);
        }
        return autoMath(p);
      })
      .join('');
  }

  function para(s) {
    return String(s == null ? '' : s)
      .split(/\n\n/)
      .map(function (p) { return '<p>' + p.split('\n').map(rich).join('<br>') + '</p>'; })
      .join('');
  }

  function findSafeSplit(raw, limit) {
    var minPos = Math.min(90, Math.max(40, Math.floor(limit * 0.45)));
    var inMath = false;
    var mathDelim = '';
    var nlPos = -1;
    var sentPos = -1;
    var spacePos = -1;
    var firstAfter = -1;

    for (var i = 0; i < raw.length; i++) {
      var ch = raw.charAt(i);
      if (ch === '$' && raw.charAt(i - 1) !== '\\') {
        if (!inMath) {
          if (raw.charAt(i + 1) === '$') {
            inMath = true; mathDelim = '$$'; i++;
          } else {
            inMath = true; mathDelim = '$';
          }
          continue;
        } else if (mathDelim === '$$' && raw.charAt(i + 1) === '$') {
          inMath = false; mathDelim = ''; i++;
          continue;
        } else if (mathDelim === '$') {
          inMath = false; mathDelim = '';
          continue;
        }
      }
      if (inMath) continue;

      if (i >= minPos && i <= limit) {
        if (ch === '\n') nlPos = i;
        else if ((ch === '.' || ch === '!' || ch === '?') && /\s/.test(raw.charAt(i + 1))) sentPos = i + 1;
        else if (/\s/.test(ch)) spacePos = i;
      } else if (i > limit && firstAfter < 0 && /\s/.test(ch)) {
        firstAfter = i;
        break;
      }
    }
    if (nlPos >= minPos) return nlPos;
    if (sentPos >= minPos) return sentPos;
    if (spacePos >= minPos) return spacePos;
    if (firstAfter > 0 && firstAfter < raw.length - 18) return firstAfter;
    return -1;
  }

  function foldText(str, opts) {
    opts = opts || {};
    var limit = opts.limit || 220;
    var raw = String(str == null ? '' : str).trim();
    var renderFn = opts.para ? para : (opts.rich === false ? esc : rich);
    if (!raw || raw.length <= limit) return renderFn(raw);

    var splitIdx = findSafeSplit(raw, limit);
    if (splitIdx <= 0 || splitIdx >= raw.length - 18) return renderFn(raw);

    var head = raw.slice(0, splitIdx).trim();
    var tail = raw.slice(splitIdx).trim();
    if (!tail) return renderFn(raw);

    var keyAttr = opts.key ? ' data-fold-key="' + esc(opts.key) + '"' : '';
    var isOpen = opts.key && getFoldState()[opts.key] ? ' open' : '';
    var lbl = opts.label || 'Xem thêm \u25BE';

    return '<div class="fold-wrap">' +
      renderFn(head) +
      '<details class="fold-more"' + keyAttr + isOpen + '>' +
      '<summary>' + esc(lbl) + '</summary>' +
      '<div class="fold-body">' + renderFn(tail) + '</div>' +
      '</details></div>';
  }

  function stepStrip(items, opts) {
    opts = opts || {};
    if (!Array.isArray(items) || !items.length) return '';
    var html = '<ol class="step-strip">';
    items.forEach(function (item, idx) {
      var body = '';
      if (item && typeof item === 'object') {
        if (item.formula) body += formulaCard(item.formula, true);
        if (item.text) body += '<div class="step-text">' + rich(item.text) + '</div>';
        if (item.why) {
          var wk = opts.keyPrefix ? ' data-fold-key="' + esc(opts.keyPrefix + ':why:' + idx) + '"' : '';
          var wo = opts.keyPrefix && getFoldState()[opts.keyPrefix + ':why:' + idx] ? ' open' : '';
          body += '<details class="why-fold"' + wk + wo + '><summary>Vì sao? \u25BE</summary><div class="fold-body">' + rich(item.why) + '</div></details>';
        }
      } else {
        var str = String(item == null ? '' : item).trim();
        if (str.length > 160) {
          var splitIdx = findSafeSplit(str, 145);
          if (splitIdx > 60 && splitIdx < str.length - 16) {
            var wk2 = opts.keyPrefix ? ' data-fold-key="' + esc(opts.keyPrefix + ':why:' + idx) + '"' : '';
            var wo2 = opts.keyPrefix && getFoldState()[opts.keyPrefix + ':why:' + idx] ? ' open' : '';
            body += '<div class="step-text">' + rich(str.slice(0, splitIdx).trim()) + '</div>' +
              '<details class="why-fold"' + wk2 + wo2 + '><summary>Vì sao? \u25BE</summary><div class="fold-body">' + rich(str.slice(splitIdx).trim()) + '</div></details>';
          } else {
            body += '<div class="step-text">' + rich(str) + '</div>';
          }
        } else {
          body += '<div class="step-text">' + rich(str) + '</div>';
        }
      }
      html += '<li class="step-item"><span class="step-dot">' + (idx + 1) + '</span><div class="step-body">' + body + '</div></li>';
    });
    html += '</ol>';
    return html;
  }

  function casioLine(str) {
    return String(str == null ? '' : str)
      .split(/(\$[^$]+\$)/)
      .map(function (seg, i) {
        if (i % 2 === 1) return rich(seg);
        return seg
          .split(/(MENU\s+\d|SHIFT|ALPHA|CALC|SOLVE|Ans|OPTN|MODE|AC|\bln\b|\blog\b|(?<=(?:rồi|bấm|phím|nút|dấu)\s)=)/)
          .map(function (tok, j) {
            if (j % 2 === 1) return '<span class="key-cap">' + esc(tok) + '</span>';
            return rich(tok);
          })
          .join('');
      })
      .join('');
  }

  function classesOf(texStr) {
    var out = [];
    var re = /\\htmlClass\{k-([a-z0-9]+)\}/g;
    var m;
    while ((m = re.exec(String(texStr || '')))) {
      if (out.indexOf(m[1]) < 0) out.push(m[1]);
    }
    return out;
  }

  function chip(key, mean) {
    var p = String(key).split(':');
    var sym = SYMS.indexOf(p[0]) >= 0 && (p.length > 1 || DEF[p[0]]) ? p[0] : '';
    var t = p.length > 1 ? p.slice(1).join(':') : (sym ? DEF[sym] : key);
    return '<span class="chip" tabindex="0"' + (sym ? ' data-hl="' + sym + '"' : '') + '>' +
      '<span class="sy' + (sym ? ' k-' + sym : '') + '">' + tex(t, false) + '</span>' +
      '<span>' + esc(mean) + '</span></span>';
  }

  function legend(t) {
    var o = {};
    (t.buoc || []).forEach(function (b) {
      var kh = b.ky_hieu || {};
      Object.keys(kh).forEach(function (k) {
        var s = k.split(':')[0];
        if (SYMS.indexOf(s) >= 0 && !o[s]) o[s] = [k, kh[k]];
      });
    });
    return o;
  }

  function letter(s) {
    var m = /^([A-D])\.\s*(.*)$/.exec(String(s || '').trim());
    return m ? [m[1], m[2]] : ['', String(s || '')];
  }

  function isReducedMotion() {
    var mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    return !!(mq && mq.matches);
  }

  function loadIndex() {
    if (cache.index) return Promise.resolve(cache.index);
    return fetch('content/index.json')
      .then(function (r) { if (!r.ok) throw new Error('index 404'); return r.json(); })
      .then(function (d) { cache.index = Array.isArray(d) ? d : []; return cache.index; })
      .catch(function () { cache.index = []; return []; });
  }

  function loadVideoMap() {
    if (cache.videoMap) return Promise.resolve(cache.videoMap);
    return fetch('video-map.json')
      .then(function (r) { if (!r.ok) throw new Error('vmap 404'); return r.json(); })
      .then(function (d) {
        cache.videoMap = {
          videos: Array.isArray(d && d.videos) ? d.videos : [],
          dang: (d && d.dang && typeof d.dang === 'object') ? d.dang : {}
        };
        return cache.videoMap;
      })
      .catch(function () {
        cache.videoMap = { videos: [], dang: {} };
        return cache.videoMap;
      });
  }

  function loadTopic(id) {
    if (cache.topics[id] !== undefined) return Promise.resolve(cache.topics[id]);
    return fetch('content/' + encodeURIComponent(id) + '.json')
      .then(function (r) {
        if (r.status === 404) {
          cache.topics[id] = null;
          return null;
        }
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json().then(function (d) {
          cache.topics[id] = d;
          return d;
        });
      })
      .catch(function () {
        return null;
      });
  }

  function loadFig(id) {
    window.FIG = window.FIG || {};
    if (window.FIG[id]) return Promise.resolve(window.FIG[id]);
    if (cache.figPromises[id]) return cache.figPromises[id];
    cache.figPromises[id] = new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = 'fig/' + encodeURIComponent(id) + '.js';
      s.onload = function () { resolve((window.FIG && window.FIG[id]) || null); };
      s.onerror = function () { resolve(null); };
      document.head.appendChild(s);
    });
    return cache.figPromises[id];
  }

  function normalizeQuestion(raw, meta) {
    var text = raw.text || raw.de || '';
    var opts = Array.isArray(raw.lua_chon) ? raw.lua_chon : [];
    return {
      qid: meta.qid,
      tid: meta.tid,
      ten: meta.ten,
      phan: meta.phan,
      so: meta.so,
      co_de_that: !!meta.co_de_that,
      so_lan_n: meta.so_lan_n || 0,
      kind: meta.kind,
      text: text,
      cho_them: raw.cho_them || '',
      lua_chon: opts,
      dap_an: String(raw.dap_an || '').trim(),
      nguon: raw.nguon || '',
      ghi_chu: raw.ghi_chu || '',
      loi_giai: Array.isArray(raw.loi_giai) ? raw.loi_giai : [],
      sai: (raw.sai && typeof raw.sai === 'object') ? raw.sai : null,
      doc_de: raw.doc_de || '',
      giai_de: (raw.giai_de && typeof raw.giai_de === 'object') ? raw.giai_de : null
    };
  }

  function loadAllTopics() {
    return loadIndex().then(function (idx) {
      var pairs = [];
      var chain = Promise.resolve();
      for (var start = 0; start < idx.length; start += 6) {
        (function (chunk) {
          chain = chain.then(function () {
            return Promise.all(chunk.map(function (item) {
              if (item.co_file === false) return Promise.resolve({ meta: item, topic: null });
              return loadTopic(item.id).then(function (t) { return { meta: item, topic: t }; });
            })).then(function (res) {
              pairs = pairs.concat(res);
            });
          });
        })(idx.slice(start, start + 6));
      }
      return chain.then(function () {
        var topics = [];
        var bank = [];
        pairs.forEach(function (p) {
          if (!p.topic) return;
          var t = p.topic;
          topics.push(t);
          var baseMeta = {
            tid: t.id,
            ten: t.ten,
            phan: t.phan,
            so: t.so,
            co_de_that: !!t.co_de_that,
            so_lan_n: p.meta.so_lan_n || 0
          };
          if (t.de && (t.de.text || t.de.de)) {
            bank.push(normalizeQuestion(t.de, Object.assign({}, baseMeta, {
              qid: t.id + ':de',
              kind: 'de'
            })));
          }
          (t.de_khac || []).forEach(function (dq, i) {
            if (dq && (dq.text || dq.de)) {
              bank.push(normalizeQuestion(dq, Object.assign({}, baseMeta, {
                qid: t.id + ':dk' + i,
                kind: 'de_khac'
              })));
            }
          });
          if (t.de_phu) {
            var dpList = Array.isArray(t.de_phu) ? t.de_phu : [t.de_phu];
            dpList.forEach(function (dp, i) {
              if (dp && (dp.text || dp.de)) {
                bank.push(normalizeQuestion(dp, Object.assign({}, baseMeta, {
                  qid: t.id + ':dp' + i,
                  kind: 'de_phu'
                })));
              }
            });
          }
          (t.bien_the || []).forEach(function (bt, i) {
            if (bt && (bt.text || bt.de)) {
              bank.push(normalizeQuestion(bt, Object.assign({}, baseMeta, {
                qid: t.id + ':bt' + i,
                kind: 'bien_the'
              })));
            }
          });
        });
        cache.bank = bank;
        return { index: idx, topics: topics, bank: bank };
      });
    });
  }

  function mountFig(el, tid, stepIdx) {
    if (!el) return Promise.resolve(null);
    return loadFig(tid).then(function (F) {
      if (!F || typeof F.mount !== 'function') {
        el.innerHTML = '';
        return null;
      }
      try {
        var inst = F.mount(el, { reduced: isReducedMotion(), step: stepIdx || 0 }) || F;
        F._el = el;
        el._inst = inst;
        if (typeof inst.step === 'function') inst.step(stepIdx || 0);
        var svgs = el.querySelectorAll('svg');
        svgs.forEach(function (s) { s.classList.add('fig-svg'); });
        return inst;
      } catch (e) {
        console.error('mountFig error', tid, e);
        return null;
      }
    });
  }

  function stepFig(el, tid, stepIdx) {
    var F = window.FIG && window.FIG[tid];
    if (!F || !el || !el._inst || typeof el._inst.step !== 'function') return;
    try {
      if (el._inst === F && F._el !== el) {
        F.mount(el, { reduced: isReducedMotion(), step: stepIdx });
        F._el = el;
      }
      el._inst.step(stepIdx);
      var svgs = el.querySelectorAll('svg');
      svgs.forEach(function (s) { s.classList.add('fig-svg'); });
    } catch (e) {
      console.error('stepFig error', tid, e);
    }
  }

  function renderTrap(el, t, k) {
    if (!el) return;
    var F = window.FIG && window.FIG[t.id];
    if (F && typeof F.trap === 'function') {
      try {
        F.trap(el, k);
        var svgs = el.querySelectorAll('svg');
        svgs.forEach(function (s) { s.classList.add('fig-svg'); });
        if (el.innerHTML.trim()) return;
      } catch (e) {
        console.error('trap fig error', t.id, e);
      }
    }
    var b = (t.bay || [])[k];
    if (!b) return;
    el.innerHTML =
      '<div class="trap-grid">' +
      '<div class="trap-col sai"><div class="badge bad" style="margin-bottom:6px">Cách làm sai</div><div>' + rich(b.sai) + '</div></div>' +
      '<div class="trap-col dung"><div class="badge ok" style="margin-bottom:6px">Cách làm đúng</div><div>' + rich(b.dung) + '</div></div>' +
      '</div>';
  }

  function renderVivon(el, t) {
    if (!el) return;
    var F = window.FIG && window.FIG[t.id];
    var v = t.hieu_sau && t.hieu_sau.vi_von;
    if (F && typeof F.vivon === 'function') {
      try {
        F.vivon(el, { reduced: isReducedMotion() });
        var svgs = el.querySelectorAll('svg');
        svgs.forEach(function (s) { s.classList.add('fig-svg'); });
        if (el.innerHTML.trim()) return;
      } catch (e) {
        console.error('vivon fig error', t.id, e);
      }
    }
    if (!v) return;
    el.innerHTML =
      '<div class="panel-soft">' +
      '<div style="font-weight:800;margin-bottom:6px">Ví von: ' + rich(v.hinh) + '</div>' +
      '<ul class="map-list">' +
      (v.anh_xa || []).map(function (p) {
        return '<li><span>' + rich(p[0]) + '</span><span>→</span><span>' + rich(p[1]) + '</span></li>';
      }).join('') +
      '</ul>' +
      (v.het_dung ? '<div class="muted" style="margin-top:8px"><b>Giới hạn ví von:</b> ' + rich(v.het_dung) + '</div>' : '') +
      '</div>';
  }

  function hl(scope, sym, on) {
    if (!scope || !sym) return;
    scope.querySelectorAll('.k-' + sym + ', .chip[data-hl="' + sym + '"]').forEach(function (n) {
      n.classList.toggle('is-hl', !!on);
    });
    scope.querySelectorAll('.figbox svg').forEach(function (v) {
      v.classList.add('fig-svg');
      v.classList.toggle('has-hl', !!on && !!v.querySelector('[data-sym="' + sym + '"]'));
      v.querySelectorAll('[data-sym]').forEach(function (n) {
        n.classList.toggle('is-hl', !!on && n.getAttribute('data-sym') === sym);
      });
    });
  }

  function wireHL(root) {
    if (!root || root._hlWired) return;
    root._hlWired = true;
    var activeSym = null;
    function symOf(n) {
      if (!n || !n.closest) return null;
      var h = n.closest('[data-hl]');
      if (h) return h.dataset.hl;
      var s = n.closest('.fig-svg [data-sym]');
      if (s) return s.getAttribute('data-sym');
      var k = n.closest('[class*="k-"]');
      if (k) {
        var m = /(?:^|\s)k-(r|b|xs|n|a0|acc|rej|q|sym)(?:\s|$)/.exec(k.className);
        if (m) return m[1];
      }
      return null;
    }
    function clearHL() {
      if (activeSym) {
        hl(root, activeSym, false);
        activeSym = null;
      }
    }
    root.addEventListener('mouseover', function (e) {
      var s = symOf(e.target);
      if (s) {
        if (activeSym && activeSym !== s) hl(root, activeSym, false);
        activeSym = s;
        hl(root, s, true);
      }
    });
    root.addEventListener('mouseout', function (e) {
      var s = symOf(e.target);
      if (s && !(e.relatedTarget && symOf(e.relatedTarget) === s)) clearHL();
    });
    root.addEventListener('focusin', function (e) {
      var s = symOf(e.target);
      if (s) {
        clearHL();
        activeSym = s;
        hl(root, s, true);
      }
    });
    root.addEventListener('focusout', clearHL);
    root.addEventListener('click', function (e) {
      var s = symOf(e.target);
      if (s) {
        if (activeSym === s) clearHL();
        else {
          clearHL();
          activeSym = s;
          hl(root, s, true);
        }
      } else {
        clearHL();
      }
    });
  }

  function extractKeywords(nhanDang) {
    var tokens = [];
    (nhanDang || []).forEach(function (line) {
      var quoted = String(line).match(/["'“‘]([^"'”’]{3,32})["'”’]/g) || [];
      quoted.forEach(function (q) {
        tokens.push(q.slice(1, -1));
      });
      var mathPhrases = String(line).match(/logistic|sức chứa|subset construction|trạng thái chết|điểm cân bằng|thu hoạch|lãi kép|Markov|trả góp|Leslie|Euler|Lanchester|Mealy|Moore|bơm|tối thiểu hóa/gi) || [];
      mathPhrases.forEach(function (w) { tokens.push(w); });
    });
    var uniq = [];
    tokens.forEach(function (t) {
      var c = t.trim();
      if (c.length >= 3 && uniq.indexOf(c) < 0) uniq.push(c);
    });
    return uniq.slice(0, 6);
  }

  function highlightKeywordsText(text, nhanDang, foldOpts) {
    var html = para(text); // never fold the question itself
    var kws = extractKeywords(nhanDang);
    if (!kws.length || typeof document === 'undefined') return html;
    var pattern = kws.map(function (kw) {
      return kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('|');
    if (!pattern) return html;
    var re = new RegExp('(' + pattern + ')', 'gi');
    var tmp = document.createElement('div');
    tmp.innerHTML = html;
    var walker = document.createTreeWalker(tmp, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    var n;
    while ((n = walker.nextNode())) {
      var p = n.parentElement;
      if (p && p.closest('.katex, code, pre, mark, summary')) continue;
      re.lastIndex = 0;
      if (re.test(n.nodeValue)) nodes.push(n);
    }
    nodes.forEach(function (tn) {
      re.lastIndex = 0;
      var parts = tn.nodeValue.split(re);
      if (parts.length <= 1) return;
      var frag = document.createDocumentFragment();
      parts.forEach(function (part, idx) {
        if (!part) return;
        if (idx % 2 === 1) {
          var mk = document.createElement('mark');
          mk.className = 'kw-hit';
          mk.textContent = part;
          frag.appendChild(mk);
        } else {
          frag.appendChild(document.createTextNode(part));
        }
      });
      tn.parentNode.replaceChild(frag, tn);
    });
    return tmp.innerHTML;
  }

  function showModal(opts) {
    var root = document.getElementById('modal-root');
    if (!root) return;
    function close() {
      root.innerHTML = '';
    }
    root.innerHTML =
      '<div class="modal-backdrop" role="dialog" aria-modal="true">' +
      '<div class="modal-card">' +
      '<h3>' + esc(opts.title || '') + '</h3>' +
      '<div class="modal-body">' + (opts.bodyHTML || '') + '</div>' +
      '<div class="btn-row" style="margin-top:16px;justify-content:flex-end" id="modal-actions"></div>' +
      '</div></div>';

    var actionsEl = root.querySelector('#modal-actions');
    (opts.actions || [{ label: 'Đóng', cls: 'pri', onClick: close }]).forEach(function (act) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill-btn ' + (act.cls || '');
      b.textContent = act.label;
      b.onclick = function () {
        if (act.onClick) act.onClick(close, root);
        else close();
      };
      actionsEl.appendChild(b);
    });

    root.querySelector('.modal-backdrop').addEventListener('click', function (e) {
      if (e.target === e.currentTarget && !opts.locked) close();
    });
    return close;
  }

  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function shuffleOptions(luaChon, ansLetter, saiMap) {
    var parsed = (luaChon || []).map(function (item) {
      var p = letter(item);
      return { origLetter: p[0], body: p[1], isAns: p[0] === ansLetter };
    });
    if (parsed.length < 2) {
      return {
        lua_chon: luaChon.slice(),
        dap_an: ansLetter,
        sai: (saiMap && typeof saiMap === 'object') ? Object.assign({}, saiMap) : null
      };
    }
    var mixed = shuffleArray(parsed);
    var letters = ['A', 'B', 'C', 'D'];
    var newAns = ansLetter;
    var newSai = (saiMap && typeof saiMap === 'object') ? {} : null;
    var out = mixed.map(function (item, idx) {
      var l = letters[idx] || String(65 + idx);
      if (item.isAns) newAns = l;
      else if (newSai && item.origLetter && saiMap[item.origLetter]) {
        newSai[l] = saiMap[item.origLetter];
      }
      return l + '. ' + item.body;
    });
    return { lua_chon: out, dap_an: newAns, sai: newSai };
  }

  function formatSecClock(sec) {
    var val = Math.max(0, Number(sec) || 0);
    var m = Math.floor(val / 60);
    var s = Math.floor(val % 60);
    return m + ':' + String(s).padStart(2, '0');
  }

  function createVideoSegmentEl(v) {
    var start = Number(v && v.start) || 0;
    var end = (v && v.end !== undefined && v.end !== null && v.end !== '') ? Number(v.end) : NaN;
    var rangeLbl = formatSecClock(start) + (!isNaN(end) ? ' – ' + formatSecClock(end) : '');

    var segBox = document.createElement('div');
    segBox.className = 'panel-soft vid-seg-box';
    segBox.style.marginTop = '8px';

    var lbl = document.createElement('div');
    lbl.style.cssText = 'margin-bottom:6px;font-weight:800';
    lbl.textContent = (v && v.kho ? 'Đoạn trọng tâm (' : 'Đoạn (') + rangeLbl + ')';
    segBox.appendChild(lbl);

    var vid = document.createElement('video');
    vid.controls = true;
    vid.playsInline = true;
    vid.setAttribute('playsinline', '');
    vid.setAttribute('preload', 'none');
    vid.setAttribute('data-vfile', (v && v.file) || '');
    vid.setAttribute('data-vstart', String(start));
    if (!isNaN(end)) vid.setAttribute('data-vend', String(end));
    vid.setAttribute('src', String((v && v.file) || '') + '#t=' + start);

    vid.addEventListener('loadedmetadata', function () {
      if (start > 0) {
        try { vid.currentTime = start; } catch (e) {}
      }
    });
    if (!isNaN(end)) {
      vid.addEventListener('timeupdate', function () {
        if (!vid._endDone && vid.currentTime >= end && !vid.paused) {
          vid._endDone = true;
          vid.pause();
        }
      });
    }
    vid.addEventListener('error', function () {
      segBox.style.display = 'none';
      var vbox = segBox.closest('.video-box');
      if (vbox && !vbox.querySelector('.vid-seg-box:not([style*="display: none"])')) {
        vbox.style.display = 'none';
        var wrap = vbox.closest('.vid-toggle-wrap');
        if (wrap && !vbox.closest('.vid-extra-wrap')) {
          var btn = wrap.querySelector('.vid-toggle-btn');
          if (btn) btn.style.display = 'none';
        }
      }
    });

    segBox.appendChild(vid);
    return segBox;
  }

  function renderVideoBlock(containerEl, tid, vmap) {
    if (!containerEl || !tid) return;
    var vids = (vmap && vmap.dang && Array.isArray(vmap.dang[tid])) ? vmap.dang[tid] : [];
    if (!vids.length) return;

    var box = document.createElement('div');
    box.className = 'video-box sol-video';

    var head = document.createElement('div');
    head.className = 'sol-subhead';
    head.textContent = '🎬 Video giải';
    box.appendChild(head);

    box.appendChild(createVideoSegmentEl(vids[0]));

    for (var vi = 1; vi < vids.length; vi++) {
      (function (seg) {
        var s = Number(seg && seg.start) || 0;
        var e = (seg && seg.end !== undefined && seg.end !== null && seg.end !== '') ? Number(seg.end) : NaN;
        var rangeLbl = formatSecClock(s) + (!isNaN(e) ? ' – ' + formatSecClock(e) : '');

        var wrap = document.createElement('div');
        wrap.className = 'vid-extra-wrap';
        wrap.style.marginTop = '8px';

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pill-btn';
        btn.setAttribute('aria-expanded', 'false');
        btn.textContent = '🎬 Xem thêm đoạn video (' + rangeLbl + ')';

        var body = document.createElement('div');
        body.hidden = true;
        var mounted = false;

        btn.onclick = function () {
          if (!mounted) {
            body.appendChild(createVideoSegmentEl(seg));
            mounted = true;
          }
          var nextOpen = body.hidden;
          body.hidden = !nextOpen;
          btn.setAttribute('aria-expanded', String(nextOpen));
          if (!nextOpen) {
            body.querySelectorAll('video').forEach(function (v) { try { v.pause(); } catch (err) {} });
          }
        };

        wrap.appendChild(btn);
        wrap.appendChild(body);
        box.appendChild(wrap);
      })(vids[vi]);
    }

    containerEl.appendChild(box);
  }

  function renderVideoToggle(containerEl, tid, vmap) {
    if (!containerEl || !tid) return;
    var vids = (vmap && vmap.dang && Array.isArray(vmap.dang[tid])) ? vmap.dang[tid] : [];
    if (!vids.length) return;

    var first = vids[0];
    var s = Number(first && first.start) || 0;
    var e = (first && first.end !== undefined && first.end !== null && first.end !== '') ? Number(first.end) : NaN;
    var rangeLbl = formatSecClock(s) + (!isNaN(e) ? ' – ' + formatSecClock(e) : '');

    var wrap = document.createElement('div');
    wrap.className = 'vid-toggle-wrap';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill-btn vid-toggle-btn';
    btn.setAttribute('aria-expanded', 'false');
    btn.textContent = '🎬 Video giải (' + rangeLbl + (vids.length > 1 ? ' +' + (vids.length - 1) : '') + ')';

    var body = document.createElement('div');
    body.className = 'video-box vid-toggle-body';
    body.hidden = true;

    var mounted = false;
    btn.onclick = function () {
      if (!mounted) {
        vids.forEach(function (seg) {
          body.appendChild(createVideoSegmentEl(seg));
        });
        mounted = true;
      }
      var nextOpen = body.hidden;
      body.hidden = !nextOpen;
      btn.setAttribute('aria-expanded', String(nextOpen));
      if (!nextOpen) {
        body.querySelectorAll('video').forEach(function (v) { try { v.pause(); } catch (err) {} });
      }
    };

    wrap.appendChild(btn);
    wrap.appendChild(body);
    containerEl.appendChild(wrap);
  }

  function renderMathBlock(str, extraCls) {
    var s = String(str == null ? '' : str).trim();
    if (!s) return '';
    var cls = 'formula-card dh-formula-big' + (extraCls ? ' ' + extraCls : '');
    if (s.slice(0, 2) === '$$' && s.slice(-2) === '$$' && s.length > 4 && s.slice(2, -2).indexOf('$') < 0) {
      return '<div class="' + cls + '"><div class="formula-scroll">' + tex(s.slice(2, -2), true) + '</div></div>';
    }
    if (s.charAt(0) === '$' && s.charAt(s.length - 1) === '$' && s.length > 2 && s.slice(1, -1).indexOf('$') < 0) {
      return '<div class="' + cls + '"><div class="formula-scroll">' + tex(s.slice(1, -1), true) + '</div></div>';
    }
    if (s.indexOf('$') >= 0) {
      return '<div class="' + cls + ' is-mixed"><div class="formula-scroll">' + rich(s) + '</div></div>';
    }
    return '<div class="' + cls + '"><div class="formula-scroll">' + tex(s, true) + '</div></div>';
  }

  function formulaCardId(tid, idx) {
    return String(tid || '') + ':' + String(idx);
  }

  function renderPhaiNhoCard(item, opts) {
    opts = opts || {};
    if (!item || typeof item !== 'object') return '';
    var isThuoc = String(item.muc || '').toLowerCase() === 'thuoc';
    var badgeHTML = isThuoc
      ? '<span class="dh-muc-badge is-thuoc">THUỘC</span>'
      : '<span class="dh-muc-badge is-hieu">HIỂU</span>';
    var cardId = (opts.tid !== undefined && opts.idx !== undefined) ? formulaCardId(opts.tid, opts.idx) : '';
    var added = cardId && window.STORE && typeof STORE.isNhoAdded === 'function' ? STORE.isNhoAdded(cardId) : false;
    var addBtn = (opts.showAddBtn !== false && cardId)
      ? '<button type="button" class="pill-btn dh-add-nho-btn" data-nho-add="' + esc(cardId) + '" aria-pressed="' + String(added) + '">' +
        (added ? '✓ Đã trong thẻ nhớ' : '+ Thêm vào thẻ nhớ') + '</button>'
      : '';

    return (
      '<article class="dh-nho-card ' + (isThuoc ? 'is-thuoc' : 'is-hieu') + '">' +
      '<div class="dh-nho-head">' +
      '<div class="dh-nho-tags">' + badgeHTML + (opts.titlePrefix ? '<span class="badge">' + esc(opts.titlePrefix) + '</span>' : '') + '</div>' +
      addBtn +
      '</div>' +
      (item.ct ? renderMathBlock(item.ct) : '') +
      (item.doc ? '<div class="dh-nho-line dh-doc"><span class="dh-lbl">Đọc là:</span> <span>' + rich(item.doc) + '</span></div>' : '') +
      (item.meo_nho ? '<div class="dh-nho-line dh-meo"><span class="dh-lbl">💡 Mẹo nhớ:</span> <span>' + rich(item.meo_nho) + '</span></div>' : '') +
      (item.khi_nao ? '<div class="dh-nho-line dh-khinao"><span class="dh-lbl">🔎 Khi nào dùng:</span> <span>' + rich(item.khi_nao) + '</span></div>' : '') +
      '</article>'
    );
  }

  function renderDeHieuBikip(t, opts) {
    opts = opts || {};
    var dh = t && t.de_hieu && typeof t.de_hieu === 'object' ? t.de_hieu : null;
    if (!dh) return '';
    var parts = [];

    if (dh.hinh_dung) {
      parts.push(
        '<div class="dh-section dh-hinhdung">' +
        '<div class="dh-sec-title"><span aria-hidden="true">🖼️</span> <span>Hình dung</span></div>' +
        '<div class="dh-hinhdung-text">' + rich(dh.hinh_dung) + '</div>' +
        '</div>'
      );
    }

    if (Array.isArray(dh.phai_nho) && dh.phai_nho.length) {
      parts.push(
        '<div class="dh-section">' +
        '<div class="dh-sec-title"><span aria-hidden="true">🧠</span> <span>Công thức phải nhớ</span></div>' +
        '<div class="dh-nho-list">' +
        dh.phai_nho.map(function (item, idx) {
          return renderPhaiNhoCard(item, { tid: t.id, idx: idx, showAddBtn: opts.showAddBtn !== false });
        }).join('') +
        '</div>' +
        '</div>'
      );
    }

    if (Array.isArray(dh.khoi_nho) && dh.khoi_nho.length) {
      parts.push(
        '<div class="dh-section dh-khoinho">' +
        '<div class="dh-sec-title"><span aria-hidden="true">🧘</span> <span>Khỏi nhớ (suy ra được)</span></div>' +
        '<ul class="dh-khoinho-list">' +
        dh.khoi_nho.map(function (k) {
          return '<li>' + rich(k) + '</li>';
        }).join('') +
        '</ul>' +
        '</div>'
      );
    }

    if (Array.isArray(dh.quy_trinh) && dh.quy_trinh.length) {
      parts.push(
        '<div class="dh-section dh-quytrinh">' +
        '<div class="dh-sec-title"><span aria-hidden="true">🪜</span> <span>Quy trình giải</span></div>' +
        '<ol class="dh-flow-steps">' +
        dh.quy_trinh.map(function (step, idx) {
          var cleanStep = String(step || '').replace(/^Bước\s*\d+\s*[:.]\s*/i, '');
          return '<li class="dh-flow-item">' +
            '<span class="dh-flow-num">' + (idx + 1) + '</span>' +
            '<span class="dh-flow-txt">' + rich(cleanStep) + '</span>' +
            '</li>';
        }).join('') +
        '</ol>' +
        '</div>'
      );
    }

    if (!parts.length) return '';
    return '<div class="dh-bikip-wrap">' + parts.join('') + '</div>';
  }

  function wireNhoButtons() {
    if (document._nhoWired) return;
    document._nhoWired = true;
    document.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-nho-add]') : null;
      if (!btn || !window.STORE || typeof STORE.toggleNhoAdded !== 'function') return;
      var cardId = btn.getAttribute('data-nho-add');
      var added = STORE.toggleNhoAdded(cardId);
      document.querySelectorAll('[data-nho-add="' + cardId + '"]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(added));
        b.textContent = added ? '✓ Đã trong thẻ nhớ' : '+ Thêm vào thẻ nhớ';
      });
    });
  }

  window.RENDER = {
    esc: esc,
    tex: tex,
    autoMath: autoMath,
    rich: rich,
    para: para,
    formulaCard: formulaCard,
    foldText: foldText,
    wireFolds: wireFolds,
    stepStrip: stepStrip,
    casioLine: casioLine,
    classesOf: classesOf,
    chip: chip,
    legend: legend,
    letter: letter,
    isReducedMotion: isReducedMotion,
    loadIndex: loadIndex,
    loadVideoMap: loadVideoMap,
    loadTopic: loadTopic,
    loadFig: loadFig,
    loadAllTopics: loadAllTopics,
    mountFig: mountFig,
    stepFig: stepFig,
    renderTrap: renderTrap,
    renderVivon: renderVivon,
    hl: hl,
    wireHL: wireHL,
    highlightKeywordsText: highlightKeywordsText,
    showModal: showModal,
    shuffleArray: shuffleArray,
    shuffleOptions: shuffleOptions,
    formatSecClock: formatSecClock,
    createVideoSegmentEl: createVideoSegmentEl,
    renderVideoBlock: renderVideoBlock,
    renderVideoToggle: renderVideoToggle,
    renderMathBlock: renderMathBlock,
    formulaCardId: formulaCardId,
    renderPhaiNhoCard: renderPhaiNhoCard,
    renderDeHieuBikip: renderDeHieuBikip,
    wireNhoButtons: wireNhoButtons
  };
})();
