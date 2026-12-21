(function () {
  window.VIEWS = window.VIEWS || {};

  var RUN_PREFIX = 'co2011_run_v1:';

  function loadRun(tid) {
    try {
      var raw = sessionStorage.getItem(RUN_PREFIX + tid);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveRun(tid, runObj) {
    try {
      sessionStorage.setItem(RUN_PREFIX + tid, JSON.stringify(runObj));
    } catch (e) {}
  }

  function buildQuestionsList(t) {
    var list = [];
    var base = {
      tid: t.id,
      so: t.so,
      ten: t.ten,
      phan: t.phan,
      topic: t
    };
    var de = t.de || {};
    if (de.text || de.de || (Array.isArray(de.lua_chon) && de.lua_chon.length)) {
      list.push(Object.assign({}, base, {
        idx: 0,
        kind: 'de',
        label: t.co_de_that ? 'Đề thật' : 'Câu chính',
        badgeCls: t.co_de_that ? 'badge ok' : 'badge',
        qid: t.id + ':de',
        scratchQid: t.id + ':de',
        text: de.text || de.de || '',
        cho_them: de.cho_them || '',
        lua_chon: Array.isArray(de.lua_chon) ? de.lua_chon : [],
        dap_an: String(de.dap_an || '').trim(),
        nguon: de.nguon || '',
        ghi_chu: de.ghi_chu || '',
        loi_giai: Array.isArray(de.loi_giai) ? de.loi_giai : [],
        sai: (de.sai && typeof de.sai === 'object') ? de.sai : null,
        doc_de: de.doc_de || '',
        giai_de: (de.giai_de && typeof de.giai_de === 'object') ? de.giai_de : null
      }));
    }
    (t.de_khac || []).forEach(function (dk, i) {
      if (!dk || !(dk.text || dk.de)) return;
      list.push(Object.assign({}, base, {
        idx: list.length,
        kind: 'de_khac',
        label: 'Đề thật khác',
        badgeCls: 'badge ok',
        qid: t.id + ':dk' + i,
        scratchQid: t.id + ':dk:' + i,
        text: dk.text || dk.de || '',
        cho_them: dk.cho_them || '',
        lua_chon: Array.isArray(dk.lua_chon) ? dk.lua_chon : [],
        dap_an: String(dk.dap_an || '').trim(),
        nguon: dk.nguon || '',
        ghi_chu: dk.ghi_chu || '',
        loi_giai: Array.isArray(dk.loi_giai) ? dk.loi_giai : [],
        sai: (dk.sai && typeof dk.sai === 'object') ? dk.sai : null,
        doc_de: dk.doc_de || '',
        giai_de: (dk.giai_de && typeof dk.giai_de === 'object') ? dk.giai_de : null
      }));
    });
    (t.bien_the || []).forEach(function (bt, j) {
      if (!bt || !(bt.text || bt.de)) return;
      list.push(Object.assign({}, base, {
        idx: list.length,
        kind: 'bien_the',
        label: 'Biến thể',
        badgeCls: 'badge',
        qid: t.id + ':bt' + j,
        scratchQid: t.id + ':bt:' + j,
        text: bt.text || bt.de || '',
        cho_them: bt.cho_them || '',
        lua_chon: Array.isArray(bt.lua_chon) ? bt.lua_chon : [],
        dap_an: String(bt.dap_an || '').trim(),
        nguon: bt.nguon || '',
        ghi_chu: bt.ghi_chu || '',
        loi_giai: Array.isArray(bt.loi_giai) ? bt.loi_giai : [],
        sai: (bt.sai && typeof bt.sai === 'object') ? bt.sai : null,
        doc_de: bt.doc_de || '',
        giai_de: (bt.giai_de && typeof bt.giai_de === 'object') ? bt.giai_de : null
      }));
    });
    return list;
  }

  function buildTaDaoCasioHTML(t, keySuffix) {
    var hasTaDao = Array.isArray(t.ta_dao) && t.ta_dao.length > 0;
    var hasCasio = t.casio && typeof t.casio === 'object';
    if (!hasTaDao && !hasCasio) return '';

    var html = '<div class="essence-grid">';
    if (hasTaDao) {
      t.ta_dao.forEach(function (td, ti) {
        var stepsHTML = '';
        if (Array.isArray(td.lam) && td.lam.length) {
          var strip = RENDER.stepStrip(td.lam, { keyPrefix: t.id + ':td:' + keySuffix + ':' + ti });
          var joinedLen = td.lam.join(' ').length;
          if (td.lam.length > 2 || joinedLen > 200) {
            stepsHTML = '<details class="fold-more" data-fold-key="' + RENDER.esc(t.id + ':tdlam:' + keySuffix + ':' + ti) + '">' +
              '<summary>Xem thêm (' + td.lam.length + ' bước) \u25BE</summary>' +
              '<div class="fold-body">' + strip + '</div></details>';
          } else {
            stepsHTML = '<div class="essence-body">' + strip + '</div>';
          }
        }
        html +=
          '<div class="essence-card is-tip">' +
          '<div class="essence-head"><span class="essence-ico" aria-hidden="true">⚡</span>' +
          '<div class="essence-title">' + RENDER.foldText(td.meo || '', { limit: 220, key: t.id + ':tdm:' + keySuffix + ':' + ti }) + '</div></div>' +
          stepsHTML +
          (td.khi_sai ? '<div class="a4-pill is-trap" style="margin-top:8px"><b>⚠️ Khi sai:</b> ' + RENDER.foldText(td.khi_sai, { limit: 220, key: t.id + ':tdsai:' + keySuffix + ':' + ti }) + '</div>' : '') +
          '</div>';
      });
    }
    if (hasCasio) {
      var phimList = Array.isArray(t.casio.phim) ? t.casio.phim : [];
      var isLongLines = phimList.some(function (k) { return String(k).length > 18; });
      var casioBody = '';
      if (phimList.length) {
        if (!isLongLines) {
          casioBody = '<div class="casio-keys">' + phimList.map(function (k) { return '<span class="key-cap">' + RENDER.esc(k) + '</span>'; }).join('') + '</div>';
        } else {
          var headLines = phimList.slice(0, 2);
          var tailLines = phimList.slice(2);
          casioBody = '<ol class="casio-steps">' + headLines.map(function (k, ci) {
            return '<li><span class="step-dot">' + (ci + 1) + '</span><span>' + RENDER.casioLine(k) + '</span></li>';
          }).join('') + '</ol>';
          if (tailLines.length) {
            casioBody += '<details class="fold-more" data-fold-key="' + RENDER.esc(t.id + ':casio:' + keySuffix) + '">' +
              '<summary>Xem thêm (' + tailLines.length + ' dòng bấm) \u25BE</summary>' +
              '<ol class="casio-steps">' + tailLines.map(function (k, ci) {
                return '<li><span class="step-dot">' + (ci + 3) + '</span><span>' + RENDER.casioLine(k) + '</span></li>';
              }).join('') + '</ol></details>';
          }
        }
      }
      html +=
        '<div class="essence-card is-casio">' +
        '<div class="essence-head" style="justify-content:space-between;align-items:center;flex-wrap:wrap">' +
        '<div style="display:flex;align-items:center;gap:10px">' +
        '<span class="essence-ico" aria-hidden="true">🔢</span>' +
        '<div class="essence-title">Casio: ' + RENDER.esc(t.casio.may || 'fx-580VN X') + '</div>' +
        '</div>' +
        (t.casio.kiem ? '<span class="badge">' + RENDER.esc(t.casio.kiem) + '</span>' : '') +
        '</div>' +
        casioBody +
        '</div>';
    }
    html += '</div>';
    return html;
  }

  function buildFullBikipInnerHTML(t, isPinned, opts) {
    opts = opts || {};
    var parts = [];
    if (Array.isArray(t.nhan_dang) && t.nhan_dang.length > 0) {
      parts.push(
        '<details class="bikip-fold"' + (opts.openFirst ? ' open' : '') + '>' +
        '<summary>🎯 Nhận dạng nhanh trong đề (' + t.nhan_dang.length + ' dấu hiệu) \u25BE</summary>' +
        '<div class="bikip-body"><div class="essence-grid">' +
        t.nhan_dang.map(function (s, idx) {
          return '<div class="essence-card is-detect"><div class="essence-head">' +
            '<span class="essence-ico" aria-hidden="true">🎯</span>' +
            '<div class="prose-limit">' + RENDER.foldText(s, { limit: 220, key: t.id + ':nd:' + idx }) + '</div>' +
            '</div></div>';
        }).join('') +
        '</div></div></details>'
      );
    }

    var taDaoCasio = buildTaDaoCasioHTML(t, opts.keySuffix || 'bk');
    if (taDaoCasio) {
      parts.push(
        '<details class="bikip-fold">' +
        '<summary>⚡ Mẹo Tà đạo &amp; Casio \u25BE</summary>' +
        '<div class="bikip-body">' + taDaoCasio + '</div></details>'
      );
    }

    if (!opts.skipStepper && Array.isArray(t.buoc) && t.buoc.length > 0 && window.PLAY) {
      parts.push(
        '<details class="bikip-fold" id="sanh-bikip-stepper">' +
        '<summary>🎞️ Lời giải từng bước trên hình (' + t.buoc.length + ' bước) \u25BE</summary>' +
        '<div class="bikip-body">' + window.PLAY.buildStepperHTML(t, 'sanh') + '</div></details>'
      );
    }

    if (Array.isArray(t.bay) && t.bay.length > 0) {
      var trapsHTML = '<div class="essence-grid">' + t.bay.map(function (b, k) {
        var lechStr = String(b.lech || '').trim();
        var shortLech = lechStr && lechStr.length <= 28;
        return '<div class="essence-card is-trap">' +
          '<div class="essence-head" style="justify-content:space-between;align-items:center;flex-wrap:wrap">' +
          '<div style="display:flex;align-items:center;gap:10px">' +
          '<span class="essence-ico" aria-hidden="true">⚠️</span>' +
          '<div class="essence-title">Bẫy #' + (k + 1) + '</div>' +
          '</div>' +
          (shortLech ? '<span class="badge bad">Lệch: ' + RENDER.rich(lechStr) + '</span>' : '') +
          '</div>' +
          (!shortLech && lechStr ? '<div class="a4-pill is-trap" style="margin-top:8px"><b>Lệch:</b> ' + RENDER.foldText(lechStr, { limit: 220, key: t.id + ':blech:' + k }) + '</div>' : '') +
          (opts.skipTrapFig ? '' : '<div id="trap-slot-' + k + '" class="figbox" style="margin-top:8px"></div>') +
          '<div class="trap-grid">' +
          '<div class="trap-col sai"><div class="badge bad" style="margin-bottom:4px">❌ Sai</div><div class="prose-limit">' + RENDER.foldText(b.sai || '', { limit: 220, key: t.id + ':bsai:' + k }) + '</div></div>' +
          '<div class="trap-col dung"><div class="badge ok" style="margin-bottom:4px">✅ Đúng</div><div class="prose-limit">' + RENDER.foldText(b.dung || '', { limit: 220, key: t.id + ':bdung:' + k }) + '</div></div>' +
          '</div>' +
          (b.mat_diem ? '<details class="why-fold" data-fold-key="' + RENDER.esc(t.id + ':bmd:' + k) + '"><summary>Vì sao mất điểm? \u25BE</summary><div class="fold-body">' + RENDER.rich(b.mat_diem) + '</div></details>' : '') +
          '</div>';
      }).join('') + '</div>';

      parts.push(
        '<details class="bikip-fold" id="bikip-traps">' +
        '<summary>⚠️ Bẫy mất điểm thường gặp (' + t.bay.length + ' bẫy) \u25BE</summary>' +
        '<div class="bikip-body">' + trapsHTML + '</div></details>'
      );
    }

    if (t.the_on) {
      var theOnHTML =
        (opts.hidePin ? '' : (
          '<div style="display:flex;justify-content:flex-end;margin-bottom:10px">' +
          '<button type="button" class="pill-btn pri" id="btn-pin-a4-2" aria-pressed="' + isPinned + '">' + (isPinned ? '✓ Đã đưa vào tờ A4' : '+ Đưa vào tờ A4') + '</button>' +
          '</div>'
        )) +
        '<div class="essence-grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">' +
        (t.the_on.tex || []).map(function (x) { return RENDER.formulaCard(x, true); }).join('') +
        '</div>' +
        ((t.the_on.meo && t.the_on.meo.length)
          ? '<div class="essence-grid" style="margin-top:10px">' +
            t.the_on.meo.map(function (m, mi) {
              return '<div class="essence-card is-tip"><div class="essence-head"><span class="essence-ico" aria-hidden="true">⚡</span><div class="prose-limit">' + RENDER.foldText(m, { limit: 220, key: t.id + ':meo:' + mi }) + '</div></div></div>';
            }).join('') +
            '</div>'
          : '');

      parts.push(
        '<details class="bikip-fold">' +
        '<summary>🔖 Thẻ ôn nhanh &amp; công thức \u25BE</summary>' +
        '<div class="bikip-body">' + theOnHTML + '</div></details>'
      );
    }

    if (!opts.skipVideo && opts.hasVideo) {
      parts.push(
        '<details class="bikip-fold" id="sanh-bikip-video">' +
        '<summary>🎬 Video tổng dạng này \u25BE</summary>' +
        '<div class="bikip-body"><div id="sanh-bikip-vid-slot"></div></div></details>'
      );
    }

    return '<div class="bikip-list">' + parts.join('') + '</div>';
  }

  function openBikipDrawer(t, vmap, onClose) {
    var root = document.getElementById('modal-root');
    if (!root || !t) return;
    var isPinned = (STORE.getState().a4Pinned || []).indexOf(t.id) >= 0;

    function close() {
      document.removeEventListener('keydown', onEsc);
      root.innerHTML = '';
      if (typeof onClose === 'function') onClose();
    }
    function onEsc(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    }

    var deHieuDrawerHTML = RENDER.renderDeHieuBikip(t, { showAddBtn: true });
    var texList = (t.the_on && Array.isArray(t.the_on.tex) && t.the_on.tex.length)
      ? t.the_on.tex
      : ((t.hieu_sau && Array.isArray(t.hieu_sau.cong_thuc)) ? t.hieu_sau.cong_thuc : []);

    var bodyHTML = '';
    if (deHieuDrawerHTML) {
      bodyHTML += '<div style="margin-bottom:14px">' + deHieuDrawerHTML + '</div>';
    } else if (texList.length) {
      bodyHTML += '<div style="margin-bottom:12px">' +
        '<div style="font-weight:800;margin-bottom:6px">📐 Công thức chính</div>' +
        texList.slice(0, 3).map(function (c) { return RENDER.formulaCard(c, true); }).join('') +
        '</div>';
    }
    bodyHTML += buildFullBikipInnerHTML(t, isPinned, {
      keySuffix: 'drawer',
      openFirst: !deHieuDrawerHTML,
      skipStepper: true,
      skipTrapFig: true,
      skipVideo: true,
      hidePin: true
    });

    root.innerHTML =
      '<div class="bikip-drawer-backdrop" role="dialog" aria-modal="true" aria-label="Bí kíp dạng ' + RENDER.esc(t.ten) + '">' +
      '<aside class="bikip-drawer">' +
      '<div class="bikip-drawer-head">' +
      '<div><div class="badge real">Dạng #' + t.so + '</div><div style="font-weight:800;font-size:17px;margin-top:4px">' + RENDER.esc(t.ten) + '</div></div>' +
      '<button type="button" class="pill-btn" id="drawer-close">✕ Đóng</button>' +
      '</div>' +
      '<div class="bikip-drawer-body">' + bodyHTML + '</div>' +
      '</aside></div>';

    RENDER.wireFolds(root);
    RENDER.wireHL(root);
    RENDER.wireNhoButtons(root);
    root.querySelector('#drawer-close').onclick = close;
    root.querySelector('.bikip-drawer-backdrop').addEventListener('click', function (e) {
      if (e.target === e.currentTarget) close();
    });
    document.addEventListener('keydown', onEsc);
  }

  function topicWrongQids(t, questions) {
    var attempts = STORE.getState().attempts || [];
    var latest = {};
    attempts.forEach(function (a) {
      if (a.tid === t.id && a.qid) {
        if (!latest[a.qid] || a.ts >= latest[a.qid].ts) latest[a.qid] = a;
      }
    });
    var activeSet = {};
    STORE.activeMistakes().forEach(function (m) {
      if (m.tid === t.id) activeSet[m.qid] = true;
    });
    return questions.filter(function (q) {
      return activeSet[q.qid] || (latest[q.qid] && !latest[q.qid].correct);
    });
  }

  function topicCorrectCount(t, questions) {
    var attempts = STORE.getState().attempts || [];
    var okMap = {};
    attempts.forEach(function (a) {
      if (a.tid === t.id && a.correct && a.qid) okMap[a.qid] = true;
    });
    return questions.filter(function (q) { return okMap[q.qid]; }).length;
  }

  function startTopicRun(tid, mode, qList, startIdx) {
    var runObj = {
      mode: mode,
      qids: qList.map(function (q) { return q.qid; }),
      idx: Math.max(0, Math.min(qList.length - 1, Number(startIdx) || 0)),
      hearts: 3,
      maxHearts: 3,
      combo: 0,
      xp: 0,
      results: [],
      qStartTs: Date.now(),
      finished: false,
      dead: false,
      summary: null
    };
    saveRun(tid, runObj);
    var targetHash = '#' + tid + '/q/' + (runObj.idx + 1);
    if (location.hash === targetHash) {
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    } else {
      location.hash = targetHash;
    }
  }

  function starsStr(n) {
    var k = Math.max(0, Math.min(3, Number(n) || 0));
    return '★'.repeat(k) + '☆'.repeat(3 - k);
  }

  function safeSnippet(str, maxLen) {
    var s = String(str || '').replace(/\s+/g, ' ').trim();
    if (s.length <= maxLen) return s;
    var inMath = false;
    var lastSafeSpace = -1;
    for (var i = 0; i < s.length && i <= maxLen; i++) {
      var ch = s.charAt(i);
      if (ch === '$' && s.charAt(i - 1) !== '\\') inMath = !inMath;
      if (!inMath && /\s/.test(ch)) lastSafeSpace = i;
    }
    var cut = lastSafeSpace > 20 ? lastSafeSpace : maxLen;
    var sub = s.slice(0, cut).trim();
    // Ensure even count of unescaped $ so KaTeX never sees an unclosed delimiter
    var count = 0;
    for (var j = 0; j < sub.length; j++) {
      if (sub.charAt(j) === '$' && sub.charAt(j - 1) !== '\\') count++;
    }
    if (count % 2 === 1) {
      var lastDollar = sub.lastIndexOf('$');
      if (lastDollar > 0) sub = sub.slice(0, lastDollar).trim();
    }
    return sub + '…';
  }

  function render(container, ctx) {
    var tid = ctx.tid;
    var subRoute = ctx.subRoute || '';
    var indexItem = (ctx.index || []).find(function (x) { return x.id === tid; });
    var isBlue = indexItem && /automata/i.test(indexItem.phan || '');
    container.setAttribute('data-skin', isBlue ? 'blue' : 'note');

    var cleanupFns = [];
    var cleanup = function () {
      cleanupFns.forEach(function (fn) { try { fn(); } catch (e) {} });
      cleanupFns = [];
      var modalRoot = document.getElementById('modal-root');
      if (modalRoot && modalRoot.querySelector('.bikip-drawer')) modalRoot.innerHTML = '';
    };

    container.innerHTML = '<div class="panel">Đang tải dạng ' + RENDER.esc(tid) + '…</div>';

    Promise.all([
      RENDER.loadTopic(tid),
      RENDER.loadVideoMap()
    ]).then(function (res) {
      if (ctx.isCancelled && ctx.isCancelled()) return;
      var t = res[0];
      var vmap = res[1];

      if (!t) {
        container.innerHTML =
          '<div class="panel">' +
          '<h1 class="page-title">#' + (indexItem ? indexItem.so : tid) + ' · ' + RENDER.esc(indexItem ? indexItem.ten : tid) + '</h1>' +
          '<p class="muted" style="margin-top:8px">Nội dung dạng này đang được cập nhật. Chọn dạng khác trong bản đồ hoặc quay về Trang chủ.</p>' +
          '<div class="btn-row" style="margin-top:12px"><a class="pill-btn pri" href="#home">Về Trang chủ</a></div>' +
          '</div>';
        return;
      }

      STORE.setLastTopic(t.id);
      if (/automata/i.test(t.phan || '')) container.setAttribute('data-skin', 'blue');
      else container.setAttribute('data-skin', 'note');

      var questions = buildQuestionsList(t);
      var qMatch = /^q\/(\d+)$/.exec(subRoute);

      // ---------- Màn chơi: #tNN/q/K ----------
      if (qMatch) {
        if (!questions.length) {
          location.replace('#' + tid);
          return;
        }
        var kNum = Math.max(1, parseInt(qMatch[1], 10) || 1);
        var qById = {};
        questions.forEach(function (q) { qById[q.qid] = q; });

        var runObj = loadRun(tid);
        var runQuestions = questions;
        if (runObj && !runObj.finished && Array.isArray(runObj.qids) && runObj.qids.length) {
          var mapped = runObj.qids.map(function (id) { return qById[id]; }).filter(Boolean);
          if (mapped.length) runQuestions = mapped;
        } else {
          runObj = {
            mode: 'all',
            qids: questions.map(function (q) { return q.qid; }),
            idx: Math.min(questions.length - 1, kNum - 1),
            hearts: 3,
            maxHearts: 3,
            combo: 0,
            xp: 0,
            results: [],
            qStartTs: Date.now(),
            finished: false,
            dead: false,
            summary: null
          };
        }

        var targetIdx = Math.max(0, Math.min(runQuestions.length - 1, kNum - 1));
        if (runObj.idx !== targetIdx) {
          runObj.idx = targetIdx;
          runObj.qStartTs = Date.now();
        }
        if (!runObj.qStartTs) runObj.qStartTs = Date.now();
        saveRun(tid, runObj);

        var activeRoute = tid + '/q/' + (targetIdx + 1);
        STORE.setSessionHot(activeRoute, { tid: tid });
        if (location.hash !== '#' + activeRoute) {
          history.replaceState(null, '', '#' + activeRoute);
        }

        var playHandle = PLAY.run({
          container: container,
          questions: runQuestions,
          mode: 'topic',
          paceSec: 192,
          maxHearts: 3,
          askConf: STORE.getAskConf(),
          vmap: vmap,
          startIdx: targetIdx,
          initialState: {
            hearts: runObj.hearts,
            combo: runObj.combo,
            xp: runObj.xp,
            results: runObj.results,
            qStartTs: runObj.qStartTs
          },
          onExit: function () {
            location.hash = '#' + tid;
          },
          onQuestionChange: function (newIdx, snap) {
            runObj.idx = newIdx;
            runObj.qStartTs = snap.qStartTs;
            runObj.hearts = snap.hearts;
            runObj.combo = snap.combo;
            runObj.xp = snap.xp;
            runObj.results = snap.results;
            saveRun(tid, runObj);
            var nextRoute = tid + '/q/' + (newIdx + 1);
            STORE.setSessionHot(nextRoute, { tid: tid });
            history.replaceState(null, '', '#' + nextRoute);
          },
          onAnswer: function (_, snap) {
            runObj.idx = snap.idx;
            runObj.hearts = snap.hearts;
            runObj.combo = snap.combo;
            runObj.xp = snap.xp;
            runObj.results = snap.results;
            saveRun(tid, runObj);
          },
          onOpenBikip: function (topicObj, onClose) {
            openBikipDrawer(topicObj, vmap, onClose);
          },
          onFinish: function (summary) {
            runObj.finished = true;
            runObj.dead = summary.dead;
            runObj.summary = summary;
            saveRun(tid, runObj);
            if (runObj.mode === 'all') {
              STORE.setTopicStars(t.id, summary.stars);
            }
            location.hash = '#' + tid + '/ket-qua';
          }
        });

        cleanupFns.push(function () { playHandle.destroy(); });
        return;
      }

      // ---------- Màn kết quả: #tNN/ket-qua ----------
      if (subRoute === 'ket-qua') {
        if (window.SCRATCH && typeof window.SCRATCH.attach === 'function') window.SCRATCH.attach(null);
        STORE.setSessionHot(tid + '/ket-qua', { tid: tid });
        var doneRun = loadRun(tid);
        if (!doneRun || !doneRun.summary) {
          location.replace('#' + tid);
          return;
        }
        var sum = doneRun.summary;
        var stCount = sum.stars || 0;
        var paceDiff = Math.round(sum.paceSec - sum.avgSec);
        var paceMsg = sum.answeredCount
          ? (paceDiff >= 0 ? ('Nhanh hơn nhịp ' + TIMER.fmtSec(paceDiff)) : ('Chậm hơn nhịp ' + TIMER.fmtSec(-paceDiff)))
          : 'Chưa ghi thời gian';

        var headline;
        if (sum.dead) {
          headline = '💀 Chết ải, đọc bí kíp rồi đánh lại';
        } else if (stCount === 3) {
          headline = '🏆 Tuyệt đối! Mày đã làm chủ dạng #' + t.so + '.';
        } else if (stCount === 2) {
          headline = '🔥 Sát nút 3 sao! Xem lại 1 câu hụt rồi đánh lại.';
        } else if (stCount === 1) {
          headline = '✅ Qua ải! Ôn thêm để kéo lên 2–3 sao.';
        } else {
          headline = 'Chưa qua ải (cần đúng ≥ 2/3). Đọc bí kíp rồi đánh lại.';
        }

        // Tìm dạng tiếp theo trong index
        var idxList = (ctx.index || []).filter(function (x) {
          return !ctx.availableIds || ctx.availableIds[x.id];
        });
        var curPos = idxList.findIndex(function (x) { return x.id === tid; });
        var nextTopic = (curPos >= 0 && curPos + 1 < idxList.length) ? idxList[curPos + 1] : null;

        var origIdxMap = {};
        questions.forEach(function (q, qi) { origIdxMap[q.qid] = qi; });

        var wrongItems = sum.wrongItems || [];
        var wrongHTML = '';
        if (wrongItems.length) {
          wrongHTML =
            '<div class="panel" style="margin-top:14px">' +
            '<h2 class="section-title">Câu làm sai (' + wrongItems.length + ' câu)</h2>' +
            '<div class="result-wrong-list">' +
            wrongItems.map(function (w) {
              var origK = (origIdxMap[w.qid] !== undefined) ? (origIdxMap[w.qid] + 1) : (w.idx + 1);
              return '<button type="button" class="result-wrong-btn" data-open-orig="' + origK + '" data-qid="' + RENDER.esc(w.qid) + '">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
                '<b>Câu ' + origK + (w.label ? ' · ' + RENDER.esc(w.label) : '') + '</b>' +
                '<span class="badge bad">' + (w.timeout ? 'Hết giờ' : ('Chọn: ' + (w.picked || '—'))) + ' · Đúng: ' + RENDER.esc(w.ans) + '</span>' +
                '</div>' +
                '<div class="muted result-wrong-snippet">' + RENDER.rich(safeSnippet(w.text, 110)) + '</div>' +
                '</button>';
            }).join('') +
            '</div>' +
            '</div>';
        }

        container.innerHTML =
          '<div class="panel result-hero">' +
          '<div class="badge real">Kết quả · Dạng #' + t.so + '</div>' +
          '<h1 class="page-title" style="margin-top:8px">' + RENDER.esc(t.ten) + '</h1>' +
          '<div class="result-stars" aria-label="' + stCount + ' trên 3 sao">' + starsStr(stCount) + '</div>' +
          '<div class="result-headline ' + (sum.dead ? 'is-dead' : '') + '">' + RENDER.esc(headline) + '</div>' +
          '<div class="result-kpis">' +
          '<div class="result-kpi"><b>' + sum.ok + '/' + sum.total + '</b><span>Câu đúng</span></div>' +
          '<div class="result-kpi"><b>' + sum.avgSec.toFixed(1) + 's</b><span>TB/câu · ' + RENDER.esc(paceMsg) + '</span></div>' +
          '<div class="result-kpi"><b>+' + sum.xp + '</b><span>XP</span></div>' +
          '</div>' +
          '<div class="btn-row" style="margin-top:16px">' +
          '<button type="button" class="pill-btn pri" id="btn-res-retry">⚔️ Đánh lại</button>' +
          (wrongItems.length ? '<button type="button" class="pill-btn" id="btn-res-wrong">↺ Chỉ làm câu sai (' + wrongItems.length + ' câu)</button>' : '') +
          (nextTopic ? '<a class="pill-btn ok" href="#' + RENDER.esc(nextTopic.id) + '">Dạng tiếp →</a>' : '') +
          '<a class="pill-btn" href="#home">← Bản đồ</a>' +
          '</div>' +
          '</div>' +
          wrongHTML;

        container.querySelector('#btn-res-retry').onclick = function () {
          startTopicRun(tid, 'all', questions, 0);
        };
        var btnResWrong = container.querySelector('#btn-res-wrong');
        if (btnResWrong) {
          btnResWrong.onclick = function () {
            var wrongQids = {};
            wrongItems.forEach(function (w) { wrongQids[w.qid] = true; });
            var subList = questions.filter(function (q) { return wrongQids[q.qid]; });
            if (subList.length) startTopicRun(tid, 'wrong', subList, 0);
          };
        }
        container.querySelectorAll('.result-wrong-btn').forEach(function (b) {
          b.onclick = function () {
            var k = parseInt(b.getAttribute('data-open-orig'), 10) || 1;
            startTopicRun(tid, 'all', questions, k - 1);
          };
        });
        return;
      }

      // ---------- Sảnh của dạng: #tNN ----------
      if (window.SCRATCH && typeof window.SCRATCH.attach === 'function') window.SCRATCH.attach(null);
      STORE.setSessionHot(t.id, { tid: t.id });

      var isPinned = (STORE.getState().a4Pinned || []).indexOf(t.id) >= 0;
      var bestStars = STORE.getTopicStars(t.id);
      var okQCount = topicCorrectCount(t, questions);
      var wrongQs = topicWrongQids(t, questions);
      var askConfOn = STORE.getAskConf();

      var mainFormulas = (t.the_on && Array.isArray(t.the_on.tex) && t.the_on.tex.length)
        ? t.the_on.tex.slice(0, 2)
        : ((t.hieu_sau && Array.isArray(t.hieu_sau.cong_thuc)) ? t.hieu_sau.cong_thuc.slice(0, 2) : []);
      var detectQuick = Array.isArray(t.nhan_dang) ? t.nhan_dang.slice(0, 2) : [];
      var tipQuick = (Array.isArray(t.ta_dao) && t.ta_dao[0] && t.ta_dao[0].meo) ? t.ta_dao[0].meo : '';

      var briefCardsHTML = '';
      if (detectQuick.length) {
        briefCardsHTML +=
          '<div class="essence-card is-detect">' +
          '<div class="essence-head"><span class="essence-ico" aria-hidden="true">🎯</span>' +
          '<div><div class="essence-title">Nhận dạng nhanh</div>' +
          detectQuick.map(function (d) { return '<div style="margin-top:4px">' + RENDER.rich(d) + '</div>'; }).join('') +
          '</div></div></div>';
      }
      if (mainFormulas.length) {
        briefCardsHTML +=
          '<div class="essence-card is-formula">' +
          '<div class="essence-head"><span class="essence-ico" aria-hidden="true">📐</span>' +
          '<div style="flex:1;min-width:0"><div class="essence-title">Công thức chính</div>' +
          mainFormulas.map(function (f) { return RENDER.formulaCard(f, true); }).join('') +
          '</div></div></div>';
      }
      if (tipQuick) {
        briefCardsHTML +=
          '<div class="essence-card is-tip">' +
          '<div class="essence-head"><span class="essence-ico" aria-hidden="true">⚡</span>' +
          '<div><div class="essence-title">Mẹo tà đạo</div>' +
          '<div style="margin-top:4px">' + RENDER.rich(tipQuick) + '</div>' +
          '</div></div></div>';
      }

      var deHieuHTML = RENDER.renderDeHieuBikip(t, { showAddBtn: true });
      var briefSectionHTML = '';
      if (deHieuHTML) {
        briefSectionHTML =
          '<section class="panel sanh-brief" style="margin-top:14px">' +
          '<h2 class="section-title">🧠 Bí kíp dễ hiểu</h2>' +
          deHieuHTML +
          '</section>';
      } else if (briefCardsHTML) {
        briefSectionHTML =
          '<section class="panel sanh-brief" style="margin-top:14px">' +
          '<h2 class="section-title">⚡ Bí kíp trước ải</h2>' +
          '<div class="essence-grid">' + briefCardsHTML + '</div>' +
          '</section>';
      }

      var hasVideo = !!(vmap && vmap.dang && Array.isArray(vmap.dang[t.id]) && vmap.dang[t.id].length);
      var fullBikipHTML = buildFullBikipInnerHTML(t, isPinned, {
        keySuffix: 'sanh',
        hasVideo: hasVideo
      });

      container.innerHTML =
        '<div class="panel sanh-hero">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:10px">' +
        '<div>' +
        '<div class="btn-row" style="gap:6px;margin-bottom:6px">' +
        '<span class="badge real">Dạng #' + t.so + '</span>' +
        '<span class="badge">' + RENDER.esc(t.phan) + '</span>' +
        (t.co_de_that ? '<span class="badge ok">Có đề thật</span>' : '<span class="badge warn">Chưa có đề thật</span>') +
        '</div>' +
        '<h1 class="page-title">' + RENDER.esc(t.ten) + '</h1>' +
        '<div class="muted" style="margin-top:4px">' + RENDER.esc(t.vi_tri || '') + (t.so_lan ? ' · ' + RENDER.esc(t.so_lan) : '') + '</div>' +
        '</div>' +
        '<div class="btn-row">' +
        '<a class="pill-btn" href="#home">← Bản đồ</a>' +
        '<button type="button" class="pill-btn" id="btn-pin-a4" aria-pressed="' + isPinned + '">' + (isPinned ? '✓ Đã đưa vào A4' : '+ Đưa vào tờ A4') + '</button>' +
        '</div>' +
        '</div>' +
        '<div class="sanh-stats">' +
        '<span class="sanh-stars" aria-label="Sao tốt nhất: ' + bestStars + ' trên 3">' + starsStr(bestStars) + '</span>' +
        '<span class="badge ok">Đã đúng ' + okQCount + '/' + questions.length + ' câu</span>' +
        '<span class="badge real">Tổng ' + STORE.getXp() + ' XP</span>' +
        '<span class="badge">⏱ 3:12/câu · 3 mạng</span>' +
        '</div>' +
        '</div>' +

        briefSectionHTML +

        '<section class="panel sanh-cta-panel" style="margin-top:14px">' +
        '<div class="sanh-cta-row">' +
        '<button type="button" class="pill-btn pri sanh-go-btn" id="btn-enter-stage" ' + (questions.length ? '' : 'disabled') + '>⚔️ Vào ải (' + questions.length + ' câu)</button>' +
        '<button type="button" class="pill-btn sanh-wrong-btn" id="btn-only-wrong" ' + (wrongQs.length ? '' : 'disabled') + '>↺ Chỉ làm câu sai (' + wrongQs.length + ' câu)</button>' +
        '</div>' +
        '<label class="sanh-toggle">' +
        '<input type="checkbox" id="chk-ask-conf" ' + (askConfOn ? 'checked' : '') + '>' +
        '<span>Hỏi độ chắc trước khi chấm (Chắc / Hơi chắc / Đoán)</span>' +
        '</label>' +
        '</section>' +

        '<section class="panel" style="margin-top:14px" id="sec-bikip">' +
        '<details class="bikip-fold" id="sanh-full-bikip">' +
        '<summary>📚 Bí kíp đầy đủ (nhận dạng, tà đạo &amp; Casio, lời giải trên hình, bẫy, video) \u25BE</summary>' +
        '<div class="bikip-body">' + fullBikipHTML + '</div>' +
        '</details>' +
        '</section>';

      RENDER.wireFolds(container);
      RENDER.wireHL(container);
      RENDER.wireNhoButtons(container);

      function updatePinBtns() {
        var pinned = (STORE.getState().a4Pinned || []).indexOf(t.id) >= 0;
        ['#btn-pin-a4', '#btn-pin-a4-2'].forEach(function (sel) {
          var b = container.querySelector(sel);
          if (b) {
            b.setAttribute('aria-pressed', String(pinned));
            b.textContent = pinned ? '✓ Đã đưa vào tờ A4' : '+ Đưa vào tờ A4';
          }
        });
      }
      ['#btn-pin-a4', '#btn-pin-a4-2'].forEach(function (sel) {
        var b = container.querySelector(sel);
        if (b) b.onclick = function () { STORE.toggleA4Pin(t.id); updatePinBtns(); };
      });

      var chkConf = container.querySelector('#chk-ask-conf');
      if (chkConf) {
        chkConf.onchange = function () {
          STORE.setAskConf(chkConf.checked);
        };
      }

      var btnEnter = container.querySelector('#btn-enter-stage');
      if (btnEnter) {
        btnEnter.onclick = function () {
          if (questions.length) startTopicRun(tid, 'all', questions, 0);
        };
      }

      var btnWrong = container.querySelector('#btn-only-wrong');
      if (btnWrong) {
        btnWrong.onclick = function () {
          if (wrongQs.length) startTopicRun(tid, 'wrong', wrongQs, 0);
        };
      }

      // Lazy mount stepper, traps & video bên trong "Bí kíp đầy đủ"
      var stepperEl = container.querySelector('#sanh-bikip-stepper');
      var sanhStepperHandle = null;
      if (stepperEl && window.PLAY) {
        stepperEl.addEventListener('toggle', function () {
          if (stepperEl.open && !sanhStepperHandle) {
            sanhStepperHandle = window.PLAY.mountStepper(stepperEl, t, {
              idPrefix: 'sanh',
              autoPlay: false,
              isCancelled: ctx.isCancelled
            });
            cleanupFns.push(function () {
              if (sanhStepperHandle) sanhStepperHandle.cleanup();
            });
          }
        });
      }

      var bikipTrapsEl = container.querySelector('#bikip-traps');
      if (bikipTrapsEl && Array.isArray(t.bay) && t.bay.length) {
        var trapsMounted = false;
        bikipTrapsEl.addEventListener('toggle', function () {
          if (!bikipTrapsEl.open || trapsMounted) return;
          trapsMounted = true;
          RENDER.loadFig(t.id).then(function () {
            if (ctx.isCancelled && ctx.isCancelled()) return;
            t.bay.forEach(function (_, k) {
              var trapEl = container.querySelector('#trap-slot-' + k);
              if (trapEl) RENDER.renderTrap(trapEl, t, k);
            });
          });
        });
      }

      var sanhVidFold = container.querySelector('#sanh-bikip-video');
      if (sanhVidFold && hasVideo) {
        var vidMounted = false;
        sanhVidFold.addEventListener('toggle', function () {
          if (!sanhVidFold.open || vidMounted) return;
          vidMounted = true;
          var slot = sanhVidFold.querySelector('#sanh-bikip-vid-slot');
          if (slot) RENDER.renderVideoBlock(slot, t.id, vmap);
        });
      }
    });

    return cleanup;
  }

  window.VIEWS.topic = {
    render: render,
    openBikipDrawer: openBikipDrawer
  };
})();
