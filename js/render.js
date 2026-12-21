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

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function tex(t, disp) {
    try {
      if (window.katex && window.katex.renderToString) {
        return window.katex.renderToString(String(t || ''), {
          trust: true,
          strict: 'ignore',
          displayMode: !!disp,
          throwOnError: false
        });
      }
    } catch (e) {}
    return '<code>' + esc(t) + '</code>';
  }

  function rich(s) {
    return String(s == null ? '' : s)
      .split(/\$([^$]+)\$/)
      .map(function (p, i) { return i % 2 ? tex(p, false) : esc(p); })
      .join('');
  }

  function para(s) {
    return String(s == null ? '' : s)
      .split(/\n\n/)
      .map(function (p) { return '<p>' + p.split('\n').map(rich).join('<br>') + '</p>'; })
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
      loi_giai: Array.isArray(raw.loi_giai) ? raw.loi_giai : []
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

  function highlightKeywordsText(text, nhanDang) {
    var html = para(text);
    var kws = extractKeywords(nhanDang);
    if (!kws.length) return html;
    kws.forEach(function (kw) {
      var safeKw = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var re = new RegExp('(' + safeKw + ')(?![^<]*>)', 'gi');
      html = html.replace(re, '<mark class="kw-hit">$1</mark>');
    });
    return html;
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

  function shuffleOptions(luaChon, ansLetter) {
    var parsed = (luaChon || []).map(function (item) {
      var p = letter(item);
      return { origLetter: p[0], body: p[1], isAns: p[0] === ansLetter };
    });
    if (parsed.length < 2) {
      return { lua_chon: luaChon.slice(), dap_an: ansLetter };
    }
    var mixed = shuffleArray(parsed);
    var letters = ['A', 'B', 'C', 'D'];
    var newAns = ansLetter;
    var out = mixed.map(function (item, idx) {
      var l = letters[idx] || String.fromCharCode(65 + idx);
      if (item.isAns) newAns = l;
      return l + '. ' + item.body;
    });
    return { lua_chon: out, dap_an: newAns };
  }

  window.RENDER = {
    esc: esc,
    tex: tex,
    rich: rich,
    para: para,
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
    shuffleOptions: shuffleOptions
  };
})();
