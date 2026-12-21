(function () {
  var CHEER = [
    'Ngon! Phản xạ thế là chuẩn.',
    'Đúng rồi, giữ nhịp này.',
    'Chuẩn pro luôn.',
    'Lên tay rồi đấy.',
    'Mắt pro đã mở.'
  ];

  var BOO = [
    'Sai rồi. Soi lời giải bên dưới rồi gỡ câu sau.',
    'Trượt. Chạy lại từng bước đi.',
    'Chưa đúng. Coi lại bẫy kẻo dính tiếp.'
  ];

  var CONF_LIST = [
    ['chac', 'Chắc'],
    ['hoi', 'Hơi chắc'],
    ['doan', 'Đoán']
  ];

  function calcStars(ok, total, dead) {
    if (dead || total <= 0 || ok * 3 < total * 2) return 0;
    if (ok === total) return 3;
    if (ok === total - 1) return 2;
    return 1;
  }

  function renderStepBodyText(text, key) {
    var raw = String(text || '').trim();
    if (!raw) return '';
    if (raw.length <= 140) {
      return '<div class="prose-limit" style="font-weight:700;margin:4px 0 8px">' + RENDER.rich(raw) + '</div>';
    }
    var cut = -1;
    var inMath = false;
    for (var i = 0; i < raw.length; i++) {
      var ch = raw.charAt(i);
      if (ch === '$' && raw.charAt(i - 1) !== '\\') inMath = !inMath;
      if (!inMath && i >= 60 && i <= 140 && (ch === '.' || ch === ';' || /\s/.test(ch))) {
        cut = (ch === '.' || ch === ';') ? i + 1 : i;
      }
      if (!inMath && i > 140 && cut > 0) break;
    }
    if (cut <= 40 || cut >= raw.length - 16) {
      return '<div class="prose-limit" style="font-weight:700;margin:4px 0 8px">' + RENDER.rich(raw) + '</div>';
    }
    var head = raw.slice(0, cut).trim();
    var tail = raw.slice(cut).trim();
    return '<div class="prose-limit" style="font-weight:700;margin:4px 0 6px">' + RENDER.rich(head) + '</div>' +
      '<details class="why-fold" data-fold-key="' + RENDER.esc(key) + '"><summary>Vì sao? \u25BE</summary>' +
      '<div class="fold-body">' + RENDER.rich(tail) + '</div></details>';
  }

  function buildStepperHTML(t, idPrefix) {
    var p = idPrefix ? String(idPrefix) + '-' : '';
    var totalSteps = (t.buoc || []).length;
    var railHTML = '<div class="step-rail" id="' + p + 'step-rail" role="tablist" aria-label="Chọn bước giải">';
    for (var si = 0; si <= totalSteps; si++) {
      if (si > 0) railHTML += '<span class="step-rail-line" aria-hidden="true"></span>';
      railHTML += '<button type="button" class="step-pill" data-step-jump="' + si + '">' + (si === 0 ? 'Đề' : si) + '</button>';
    }
    railHTML += '</div>';

    return (
      '<div class="sol-buoc-wrap">' +
      '<div class="sol-subhead"><span>Lời giải từng bước trên hình</span><span class="badge" id="' + p + 'step-counter">Bước 0/' + totalSteps + '</span></div>' +
      '<div class="stepper-bar">' +
      '<button type="button" class="pill-btn" id="' + p + 'btn-step-prev">◀ Trước</button>' +
      '<button type="button" class="pill-btn pri" id="' + p + 'btn-step-play">▶ Chạy</button>' +
      '<button type="button" class="pill-btn" id="' + p + 'btn-step-next">Tiếp ▶</button>' +
      '<input type="range" id="' + p + 'step-slider" min="0" max="' + totalSteps + '" value="0" aria-label="Thanh trượt bước giải">' +
      '</div>' +
      railHTML +
      '<div class="split-view">' +
      '<div>' +
      '<div id="' + p + 'step-content" class="panel-soft"></div>' +
      (t.hieu_sau ? (
        '<details class="fold-more" data-fold-key="' + RENDER.esc(t.id + ':hieusau:' + (idPrefix || 'main')) + '" style="margin-top:12px">' +
        '<summary>💡 Hiểu sâu: ví von &amp; công thức gốc \u25BE</summary>' +
        '<div style="margin-top:8px">' +
        '<div id="' + p + 'vivon-slot" class="figbox" style="margin-bottom:10px"></div>' +
        (t.hieu_sau.truc_giac ? '<div class="prose-limit" style="margin:6px 0"><b>Trực giác:</b> ' + RENDER.foldText(t.hieu_sau.truc_giac, { limit: 220, key: t.id + ':trucgiac' }) + '</div>' : '') +
        (t.hieu_sau.cong_thuc || []).map(function (c) { return RENDER.formulaCard(c, true); }).join('') +
        '</div></details>'
      ) : '') +
      '</div>' +
      '<div class="split-right-sticky">' +
      '<div class="panel-soft"><div id="' + p + 'main-fig-slot" class="figbox"></div><div class="muted" style="text-align:center;margin-top:6px;font-size:13px">Chạm ký hiệu hoặc dùng phím ← →</div></div>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  function mountStepper(solEl, t, opts) {
    opts = opts || {};
    var p = opts.idPrefix ? String(opts.idPrefix) + '-' : '';
    var totalSteps = (t.buoc || []).length;
    var curStep = 0;
    var autoTimer = null;
    var destroyed = false;
    var figSlot = solEl.querySelector('#' + p + 'main-fig-slot');
    var railEl = solEl.querySelector('#' + p + 'step-rail');

    function applyStep(i) {
      if (destroyed) return;
      curStep = Math.max(0, Math.min(totalSteps, i));
      var cntEl = solEl.querySelector('#' + p + 'step-counter');
      var slEl = solEl.querySelector('#' + p + 'step-slider');
      var prevEl = solEl.querySelector('#' + p + 'btn-step-prev');
      var nextEl = solEl.querySelector('#' + p + 'btn-step-next');
      var contentEl = solEl.querySelector('#' + p + 'step-content');

      if (cntEl) cntEl.textContent = 'Bước ' + curStep + '/' + totalSteps;
      if (slEl) slEl.value = String(curStep);
      if (prevEl) prevEl.disabled = curStep === 0;
      if (nextEl) nextEl.disabled = curStep === totalSteps;

      if (railEl) {
        railEl.querySelectorAll('[data-step-jump]').forEach(function (pill) {
          var sIdx = +pill.getAttribute('data-step-jump');
          pill.classList.toggle('is-cur', sIdx === curStep);
          pill.classList.toggle('is-done', sIdx < curStep);
          if (sIdx === curStep) pill.setAttribute('aria-current', 'step');
          else pill.removeAttribute('aria-current');
        });
      }

      if (contentEl) {
        if (curStep === 0) {
          contentEl.innerHTML =
            '<div class="essence-head"><span class="essence-ico" aria-hidden="true">🎯</span>' +
            '<div class="prose-limit"><b>Bước 0: Quan sát dữ kiện trên hình.</b><div class="muted" style="margin-top:2px">Bấm Tiếp hoặc chạm số bước ở trên để xem từng bước.</div></div></div>';
        } else {
          var b = t.buoc[curStep - 1];
          var kh = b.ky_hieu || {};
          contentEl.innerHTML =
            '<div class="badge real" style="margin-bottom:6px">Bước ' + curStep + '/' + totalSteps + '</div>' +
            renderStepBodyText(b.y || '', t.id + ':stepwhy:' + curStep) +
            (b.tex ? RENDER.formulaCard(b.tex, false) : '') +
            '<div class="chips">' +
            Object.keys(kh).map(function (k) { return RENDER.chip(k, kh[k]); }).join('') +
            '</div>';
          RENDER.wireFolds(contentEl);
        }
      }
      RENDER.stepFig(figSlot, t.id, curStep);
    }

    function stopPlay() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
      var pl = solEl.querySelector('#' + p + 'btn-step-play');
      if (pl) pl.textContent = '▶ Chạy';
    }

    function startPlay() {
      if (destroyed || totalSteps <= 0) return;
      stopPlay();
      if (curStep >= totalSteps) applyStep(0);
      var pl = solEl.querySelector('#' + p + 'btn-step-play');
      if (pl) pl.textContent = '❚❚ Dừng';
      autoTimer = setInterval(function () {
        if (destroyed) { stopPlay(); return; }
        if (curStep >= totalSteps) stopPlay();
        else applyStep(curStep + 1);
      }, 1500);
    }

    if (railEl) {
      railEl.querySelectorAll('[data-step-jump]').forEach(function (pill) {
        pill.onclick = function () {
          stopPlay();
          applyStep(+pill.getAttribute('data-step-jump'));
        };
      });
    }

    var btnPrev = solEl.querySelector('#' + p + 'btn-step-prev');
    var btnNext = solEl.querySelector('#' + p + 'btn-step-next');
    var btnPlay = solEl.querySelector('#' + p + 'btn-step-play');
    var slEl = solEl.querySelector('#' + p + 'step-slider');

    if (btnPrev) btnPrev.onclick = function () { stopPlay(); applyStep(curStep - 1); };
    if (btnNext) btnNext.onclick = function () { stopPlay(); applyStep(curStep + 1); };
    if (slEl) slEl.oninput = function (e) { stopPlay(); applyStep(+e.target.value); };
    if (btnPlay) {
      btnPlay.onclick = function () {
        if (autoTimer) stopPlay();
        else startPlay();
      };
    }

    function onKey(e) {
      if (destroyed) return;
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (document.querySelector('.bikip-drawer, .modal-backdrop')) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault(); stopPlay(); applyStep(curStep + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault(); stopPlay(); applyStep(curStep - 1);
      }
    }
    document.addEventListener('keydown', onKey);

    RENDER.loadFig(t.id).then(function () {
      if (destroyed || (opts.isCancelled && opts.isCancelled())) return;
      if (!document.body.contains(solEl)) return;
      RENDER.mountFig(figSlot, t.id, curStep);
      var vivonSlot = solEl.querySelector('#' + p + 'vivon-slot');
      if (vivonSlot) RENDER.renderVivon(vivonSlot, t);
      applyStep(curStep);
      if (opts.autoPlay && !RENDER.isReducedMotion() && totalSteps > 0) {
        startPlay();
      }
    });

    return {
      cleanup: function () {
        destroyed = true;
        stopPlay();
        document.removeEventListener('keydown', onKey);
      },
      remount: function () {
        if (destroyed || !figSlot) return;
        RENDER.loadFig(t.id).then(function () {
          if (destroyed || !document.body.contains(figSlot)) return;
          RENDER.mountFig(figSlot, t.id, curStep);
          applyStep(curStep);
        });
      }
    };
  }

  function run(opts) {
    opts = opts || {};
    var container = opts.container;
    var questions = Array.isArray(opts.questions) ? opts.questions : [];
    var mode = opts.mode || 'topic';
    var paceSec = Number(opts.paceSec) || 192;
    var maxHearts = typeof opts.maxHearts === 'number' ? opts.maxHearts : (mode === 'topic' ? 3 : 0);
    var askConf = opts.askConf !== undefined ? !!opts.askConf : STORE.getAskConf();
    var vmap = opts.vmap || { videos: [], dang: {} };

    if (!container || !questions.length) {
      return { destroy: function () {} };
    }

    var init = opts.initialState || {};
    var state = {
      idx: Math.max(0, Math.min(questions.length - 1, Number(opts.startIdx) || 0)),
      hearts: typeof init.hearts === 'number' ? init.hearts : maxHearts,
      maxHearts: maxHearts,
      combo: Number(init.combo) || 0,
      xp: Number(init.xp) || 0,
      resultsByIdx: {},
      qStartTs: typeof init.qStartTs === 'number' && init.qStartTs > 0 ? init.qStartTs : Date.now()
    };

    if (Array.isArray(init.results)) {
      init.results.forEach(function (r) {
        if (r && typeof r.idx === 'number') state.resultsByIdx[r.idx] = r;
      });
    }

    var destroyed = false;
    var tickId = null;
    var answered = false;
    var pendingOpt = null;
    var lastPickTs = 0;
    var confEl = null;
    var activeStepper = null;
    var qRenderToken = 0;

    function orderedResults() {
      return Object.keys(state.resultsByIdx)
        .map(function (k) { return Number(k); })
        .sort(function (a, b) { return a - b; })
        .map(function (k) { return state.resultsByIdx[k]; });
    }

    function snapshot() {
      return {
        idx: state.idx,
        hearts: state.hearts,
        maxHearts: state.maxHearts,
        combo: state.combo,
        xp: state.xp,
        qStartTs: state.qStartTs,
        results: orderedResults()
      };
    }

    function buildSummary() {
      var results = orderedResults();
      var okCount = results.filter(function (r) { return r.correct; }).length;
      var totalSec = results.reduce(function (acc, r) { return acc + (Number(r.sec) || 0); }, 0);
      var avgSec = results.length ? totalSec / results.length : 0;
      var dead = state.maxHearts > 0 && state.hearts <= 0;
      var total = questions.length;
      return {
        mode: mode,
        ok: okCount,
        total: total,
        answeredCount: results.length,
        dead: dead,
        stars: calcStars(okCount, total, dead),
        xp: state.xp,
        avgSec: avgSec,
        paceSec: paceSec,
        results: results,
        wrongItems: results.filter(function (r) { return !r.correct; })
      };
    }

    function removeConfBar() {
      if (confEl && confEl.parentNode) confEl.parentNode.removeChild(confEl);
      confEl = null;
    }

    function stopTimer() {
      if (tickId) {
        clearInterval(tickId);
        tickId = null;
      }
      document.removeEventListener('visibilitychange', onVis);
    }

    function stopQuestionExtras() {
      stopTimer();
      removeConfBar();
      if (activeStepper) {
        activeStepper.cleanup();
        activeStepper = null;
      }
      container.querySelectorAll('video').forEach(function (v) {
        try { v.pause(); } catch (e) {}
      });
    }

    function onVis() {
      if (!document.hidden && !destroyed && !answered) updateTimerUI();
    }

    function updateTimerUI() {
      if (destroyed || answered) return;
      var elapsed = Math.max(0, (Date.now() - state.qStartTs) / 1000);
      var rem = paceSec - elapsed;
      var frac = Math.max(0, Math.min(1, rem / paceSec));

      var barWrap = container.querySelector('#play-timer');
      var barFill = container.querySelector('#play-tbar');
      var numEl = container.querySelector('#play-tleft');

      if (barFill) barFill.style.width = (frac * 100).toFixed(1) + '%';
      if (barWrap) {
        barWrap.classList.toggle('is-warn', rem >= 0 && frac < 0.35 && frac >= 0.15);
        barWrap.classList.toggle('is-danger', rem >= 0 && frac < 0.15);
      }
      if (numEl) {
        numEl.textContent = TIMER.fmtSec(Math.max(0, Math.ceil(rem)));
        numEl.classList.toggle('is-danger', rem >= 0 && frac < 0.15);
      }

      if (rem <= 0) {
        grade('__TIMEOUT__', 'doan');
      }
    }

    function renderHeartsStr() {
      if (state.maxHearts <= 0) return '';
      var alive = Math.max(0, state.hearts);
      var lost = Math.max(0, state.maxHearts - alive);
      return '❤️'.repeat(alive) + '🖤'.repeat(lost);
    }

    function updateTopCounters() {
      var hEl = container.querySelector('#play-hearts');
      if (hEl) hEl.textContent = renderHeartsStr();
      var cEl = container.querySelector('#play-combo');
      if (cEl) {
        cEl.textContent = state.combo >= 2 ? ('🔥 combo x' + state.combo) : '';
        cEl.hidden = state.combo < 2;
      }
    }

    function showConfBar(opt) {
      removeConfBar();
      var d = document.createElement('div');
      d.className = 'play-conf-bar';
      d.setAttribute('role', 'dialog');
      d.setAttribute('aria-label', 'Chọn độ chắc');
      d.innerHTML =
        '<div class="play-conf-title">Mày chọn <b>' + RENDER.esc(opt) + '</b>. Chắc cỡ nào?</div>' +
        '<div class="play-conf-btns">' +
        CONF_LIST.map(function (c, ci) {
          return '<button type="button" class="pill-btn play-conf-btn" data-conf="' + c[0] + '"><span>' + c[1] + '</span> <small class="muted">(' + (ci + 1) + ')</small></button>';
        }).join('') +
        '</div>';
      d.addEventListener('click', function (e) {
        var b = e.target.closest('[data-conf]');
        if (!b || answered) return;
        var cVal = b.getAttribute('data-conf');
        removeConfBar();
        grade(opt, cVal);
      });
      ((container && container.closest && container.closest('[data-skin]')) || container || document.body).appendChild(d);
      confEl = d;
    }

    function grade(picked, conf) {
      if (destroyed || answered) return;
      answered = true;
      pendingOpt = null;
      removeConfBar();
      stopTimer();

      var q = questions[state.idx];
      var t = q.topic || null;
      var ans = String(q.dap_an || '').trim();
      var isTimeout = picked === '__TIMEOUT__';
      var elapsedSec = Math.max(0, (Date.now() - state.qStartTs) / 1000);
      var onTime = !isTimeout && elapsedSec <= paceSec;
      var correct = !isTimeout && picked === ans;

      var rec = STORE.recordAttempt({
        qid: q.qid,
        tid: q.tid,
        correct: correct,
        onTime: onTime,
        conf: conf || 'hoi',
        sec: elapsedSec
      });

      if (window.SCRATCH && typeof window.SCRATCH.onAnswered === 'function') {
        try { window.SCRATCH.onAnswered(); } catch (e) {}
      }

      var gain = 0;
      if (correct) {
        state.combo += 1;
        var speedRatio = Math.max(0, 1 - elapsedSec / paceSec);
        var comboMul = 1 + 0.25 * Math.min(state.combo - 1, 8);
        gain = Math.round((100 + 100 * speedRatio) * comboMul);
        state.xp += gain;
        STORE.addXp(gain);
      } else {
        state.combo = 0;
        if (state.maxHearts > 0) {
          state.hearts = Math.max(0, state.hearts - 1);
        }
      }

      updateTopCounters();

      var resObj = {
        idx: state.idx,
        qid: q.qid,
        tid: q.tid,
        so: q.so,
        ten: q.ten,
        label: q.label || '',
        text: q.text || '',
        picked: isTimeout ? '' : picked,
        ans: ans,
        correct: correct,
        onTime: onTime,
        timeout: isTimeout,
        sec: elapsedSec,
        conf: conf || 'hoi',
        gain: gain
      };
      state.resultsByIdx[state.idx] = resObj;

      // Update options styling and reasons
      container.querySelectorAll('#play-choices .choice-btn').forEach(function (btn) {
        var opt = btn.getAttribute('data-opt');
        btn.disabled = true;
        btn.classList.remove('is-picked');
        if (opt === ans) btn.classList.add('is-correct');
        else if (!isTimeout && opt === picked) btn.classList.add('is-wrong');

        var whyText = '';
        if (opt === ans) {
          whyText = 'Đúng';
        } else if (q.sai && q.sai[opt]) {
          whyText = q.sai[opt];
        }
        if (whyText) {
          var span = btn.querySelector('span');
          if (span) {
            var whyEl = document.createElement('span');
            whyEl.className = 'opt-why' + (opt === ans ? ' is-ok' : ' is-bad');
            whyEl.innerHTML = opt === ans ? '✓ Đúng' : RENDER.rich(whyText);
            span.appendChild(whyEl);
          }
        }
      });

      // Highlight keywords on stem
      var qTextEl = container.querySelector('#play-q-text');
      if (qTextEl && t && Array.isArray(t.nhan_dang) && t.nhan_dang.length) {
        qTextEl.innerHTML = RENDER.highlightKeywordsText(q.text, t.nhan_dang, { para: true });
      }

      // Clear pre-fig so FIG[tid] mounts cleanly in stepper
      var preFig = container.querySelector('#play-pre-fig');
      if (preFig) {
        preFig.innerHTML = '';
        preFig.hidden = true;
      }

      var isDead = state.maxHearts > 0 && state.hearts <= 0;
      var isLast = isDead || (state.idx + 1 >= questions.length);

      var msg;
      if (isTimeout) {
        msg = '⏰ Hết giờ! Đáp án đúng là ' + ans;
      } else if (correct) {
        msg = CHEER[state.combo % CHEER.length];
      } else {
        msg = BOO[state.idx % BOO.length];
      }

      var proHTML = '';
      if (q.doc_de) {
        proHTML = '<div class="prose-limit">' + RENDER.rich(q.doc_de) + '</div>';
      } else if (t && Array.isArray(t.nhan_dang) && t.nhan_dang.length) {
        proHTML = '<ul class="play-nd-list">' +
          t.nhan_dang.map(function (line) {
            return '<li>' + RENDER.rich(line) + '</li>';
          }).join('') +
          '</ul>';
      }

      var hasMainStepper = q.kind === 'de' && t && Array.isArray(t.buoc) && t.buoc.length > 0;
      var stepsHTML = '';
      if (hasMainStepper) {
        stepsHTML = buildStepperHTML(t, 'play');
      } else if (Array.isArray(q.loi_giai) && q.loi_giai.length > 0) {
        stepsHTML =
          '<div class="panel play-steps-box">' +
          '<div class="sol-subhead" style="margin-top:0">Lời giải từng bước</div>' +
          RENDER.stepStrip(q.loi_giai, { keyPrefix: 'play:lg:' + q.qid }) +
          '</div>';
      } else if (t && Array.isArray(t.buoc) && t.buoc.length > 0) {
        stepsHTML =
          '<div class="panel play-steps-box">' +
          '<div class="sol-subhead" style="margin-top:0">Các bước giải dạng #' + t.so + '</div>' +
          RENDER.stepStrip(t.buoc.map(function (b) { return b.y; }), { keyPrefix: 'play:buoc:' + q.qid }) +
          '</div>';
      }

      var tipMeo = t && Array.isArray(t.ta_dao) && t.ta_dao[0] && t.ta_dao[0].meo ? t.ta_dao[0].meo : '';

      var deHieu = t && t.de_hieu && typeof t.de_hieu === 'object' ? t.de_hieu : null;
      var phaiNhoList = deHieu && Array.isArray(deHieu.phai_nho) ? deHieu.phai_nho : [];
      var phaiNhoHTML = phaiNhoList.length ? (
        '<section class="panel dh-section dh-play-nho">' +
        '<div class="dh-sec-title"><span aria-hidden="true">🧠</span> <span>Công thức phải nhớ</span></div>' +
        '<div class="dh-nho-list">' +
        phaiNhoList.map(function (item, idx) {
          return RENDER.renderPhaiNhoCard(item, { tid: q.tid, idx: idx, showAddBtn: true });
        }).join('') +
        '</div>' +
        '</section>'
      ) : '';

      var giaiDe = (q.giai_de && typeof q.giai_de === 'object' && Array.isArray(q.giai_de.steps) && q.giai_de.steps.length)
        ? q.giai_de
        : null;

      var solEl = container.querySelector('#play-sol');
      if (solEl) {
        var verdictHTML =
          '<div class="play-verdict ' + (correct ? 'is-good anim-pop' : 'is-bad anim-shake') + '">' +
          '<div class="play-verdict-msg">' + (correct ? '✔ ' : '✘ ') + RENDER.esc(msg) + '</div>' +
          '<div class="play-verdict-meta">' +
          (correct ? ('+' + gain + ' XP · ') : ('Đáp án: ' + RENDER.esc(ans) + ' · ')) +
          elapsedSec.toFixed(1) + 's' +
          '</div>' +
          '</div>';

        var causeBoxHTML = !correct ? (
          '<div class="panel play-cause-box">' +
          '<div style="font-weight:800;margin-bottom:8px">Sai vì… <span class="muted" style="font-weight:600">(lưu vào Sổ lỗi)</span></div>' +
          '<div class="btn-row" id="play-causes">' +
          STORE.CAUSES.map(function (c) {
            return '<button type="button" class="pill-btn" data-cause="' + RENDER.esc(c) + '">' + RENDER.esc(c) + '</button>';
          }).join('') +
          '</div>' +
          '<div class="badge ok" id="play-cause-ok" hidden style="margin-top:8px">✓ Đã ghi vào sổ lỗi</div>' +
          '</div>'
        ) : '';

        var nextRowHTML =
          '<div class="play-next-row">' +
          '<button type="button" class="pill-btn pri play-next-btn" id="play-next">' +
          (isLast ? (isDead ? 'Xem kết quả (hết mạng) →' : 'Xem kết quả →') : 'Câu tiếp →') +
          ' <small>(Enter)</small></button>' +
          '</div>';

        if (giaiDe) {
          var slowTotal = giaiDe.steps.length;
          var slowHTML =
            '<section class="panel dh-slow-wrap" id="dh-slow-wrap">' +
            '<div class="dh-slow-head">' +
            '<div class="dh-sec-title" style="margin-bottom:0"><span aria-hidden="true">🪜</span> <span>Giải kiểu chậm mà chắc</span></div>' +
            '<span class="badge real" id="dh-step-badge">Bước 1/' + slowTotal + '</span>' +
            '</div>' +
            '<div class="dh-step-prog" role="progressbar" aria-valuemin="1" aria-valuemax="' + slowTotal + '" aria-valuenow="1"><i id="dh-step-bar" style="width:' + Math.round(100 / slowTotal) + '%"></i></div>' +
            '<ol class="dh-slow-list" id="dh-slow-list"></ol>' +
            (slowTotal > 1 ? (
              '<div class="btn-row dh-slow-actions" id="dh-slow-actions">' +
              '<button type="button" class="pill-btn pri dh-step-next-btn" id="dh-step-next">Bước tiếp ▶</button>' +
              '<button type="button" class="pill-btn" id="dh-step-all">Hiện hết (' + slowTotal + ' bước)</button>' +
              '</div>'
            ) : '') +
            (giaiDe.may_tinh ? (
              '<div class="dh-casio-box">' +
              '<div class="dh-casio-lbl"><span aria-hidden="true">🔢</span> <span>Bấm Casio câu này</span></div>' +
              '<div class="dh-casio-keys">' + RENDER.casioLine(giaiDe.may_tinh) + '</div>' +
              '</div>'
            ) : '') +
            '</section>';

          var chotHTML = giaiDe.chot ? (
            '<section class="dh-chot-card">' +
            '<div class="dh-chot-head"><span aria-hidden="true">📌</span> <span>Chốt để nhớ cho lần sau</span></div>' +
            '<div class="dh-chot-text">' + RENDER.rich(giaiDe.chot) + '</div>' +
            '</section>'
          ) : '';

          var otherWaysParts = [];
          if (proHTML) {
            otherWaysParts.push(
              '<div class="panel play-pro-box">' +
              '<div class="play-box-title">👁 Pro đọc đề thế này</div>' +
              proHTML +
              '</div>'
            );
          }
          if (stepsHTML) otherWaysParts.push(stepsHTML);
          if (causeBoxHTML) otherWaysParts.push(causeBoxHTML);
          if (tipMeo) {
            otherWaysParts.push('<div class="play-tip">💡 <b>Mẹo:</b> ' + RENDER.rich(tipMeo) + '</div>');
          }

          var moreFoldHTML = otherWaysParts.length ? (
            '<details class="bikip-fold dh-more-fold" id="play-more-fold">' +
            '<summary>Xem thêm cách khác ▾</summary>' +
            '<div class="bikip-body dh-more-body">' + otherWaysParts.join('') + '</div>' +
            '</details>'
          ) : '';

          solEl.innerHTML =
            verdictHTML +
            phaiNhoHTML +
            slowHTML +
            chotHTML +
            '<div id="play-vid-slot"></div>' +
            moreFoldHTML +
            nextRowHTML;

          solEl.removeAttribute('hidden');
          RENDER.wireFolds(solEl);
          RENDER.wireHL(solEl);
          RENDER.wireNhoButtons(solEl);

          var revealedSteps = 1;
          var slowListEl = solEl.querySelector('#dh-slow-list');
          var badgeEl = solEl.querySelector('#dh-step-badge');
          var barEl = solEl.querySelector('#dh-step-bar');
          var progWrap = solEl.querySelector('.dh-step-prog');
          var actionsRow = solEl.querySelector('#dh-slow-actions');
          var btnNextStep = solEl.querySelector('#dh-step-next');
          var btnAllSteps = solEl.querySelector('#dh-step-all');

          function renderSlowSteps() {
            if (!slowListEl) return;
            var shown = giaiDe.steps.slice(0, revealedSteps);
            slowListEl.innerHTML = shown.map(function (st, si) {
              var lamText = (st && st.lam) ? st.lam : ('Bước ' + (si + 1));
              var texStr = (st && st.tex) ? st.tex : '';
              var viSao = (st && st.vi_sao) ? st.vi_sao : '';
              return (
                '<li class="dh-slow-step">' +
                '<div class="dh-slow-step-top">' +
                '<span class="dh-step-num">' + (si + 1) + '</span>' +
                '<div class="dh-step-lam">' + RENDER.rich(lamText) + '</div>' +
                '</div>' +
                (texStr ? RENDER.renderMathBlock(texStr, 'is-step') : '') +
                (viSao ? '<div class="dh-step-visao"><b>vì:</b> ' + RENDER.rich(viSao) + '</div>' : '') +
                '</li>'
              );
            }).join('');

            if (badgeEl) badgeEl.textContent = 'Bước ' + revealedSteps + '/' + slowTotal;
            if (barEl) barEl.style.width = Math.round((revealedSteps * 100) / slowTotal) + '%';
            if (progWrap) progWrap.setAttribute('aria-valuenow', String(revealedSteps));
            if (actionsRow) actionsRow.hidden = revealedSteps >= slowTotal;
          }

          renderSlowSteps();
          if (btnNextStep) {
            btnNextStep.onclick = function () {
              if (revealedSteps < slowTotal) {
                revealedSteps += 1;
                renderSlowSteps();
              }
            };
          }
          if (btnAllSteps) {
            btnAllSteps.onclick = function () {
              revealedSteps = slowTotal;
              renderSlowSteps();
            };
          }

          var moreFoldEl = solEl.querySelector('#play-more-fold');
          if (hasMainStepper && moreFoldEl) {
            moreFoldEl.addEventListener('toggle', function () {
              if (moreFoldEl.open) {
                if (!activeStepper) {
                  activeStepper = mountStepper(solEl, t, {
                    idPrefix: 'play',
                    autoPlay: false,
                    isCancelled: function () { return destroyed; }
                  });
                } else {
                  activeStepper.remount();
                }
              }
            });
          }
        } else {
          solEl.innerHTML =
            verdictHTML +
            phaiNhoHTML +
            (proHTML ? (
              '<div class="panel play-pro-box">' +
              '<div class="play-box-title">👁 Pro đọc đề thế này</div>' +
              proHTML +
              '</div>'
            ) : '') +
            stepsHTML +
            '<div id="play-vid-slot"></div>' +
            causeBoxHTML +
            (tipMeo ? (
              '<div class="play-tip">💡 <b>Mẹo:</b> ' + RENDER.rich(tipMeo) + '</div>'
            ) : '') +
            nextRowHTML;

          solEl.removeAttribute('hidden');
          RENDER.wireFolds(solEl);
          RENDER.wireHL(solEl);
          RENDER.wireNhoButtons(solEl);

          if (hasMainStepper) {
            activeStepper = mountStepper(solEl, t, {
              idPrefix: 'play',
              autoPlay: !correct,
              isCancelled: function () { return destroyed; }
            });
          }
        }

        var vidSlot = solEl.querySelector('#play-vid-slot');
        if (vidSlot) RENDER.renderVideoBlock(vidSlot, q.tid, vmap);

        var causesBox = solEl.querySelector('#play-causes');
        if (causesBox) {
          causesBox.addEventListener('click', function (e) {
            var cb = e.target.closest('[data-cause]');
            if (!cb) return;
            var cause = cb.getAttribute('data-cause');
            STORE.setAttemptCause(rec.ts, cause);
            causesBox.querySelectorAll('[data-cause]').forEach(function (x) {
              x.setAttribute('aria-pressed', String(x === cb));
            });
            var okTag = solEl.querySelector('#play-cause-ok');
            if (okTag) okTag.hidden = false;
          });
        }

        var nextBtn = solEl.querySelector('#play-next');
        if (nextBtn) {
          nextBtn.onclick = function () {
            if (destroyed) return;
            stopQuestionExtras();
            if (isLast) {
              if (typeof opts.onFinish === 'function') opts.onFinish(buildSummary());
            } else {
              state.idx += 1;
              state.qStartTs = Date.now();
              if (typeof opts.onQuestionChange === 'function') {
                opts.onQuestionChange(state.idx, snapshot());
              }
              renderCurrent();
            }
          };
        }

        var vEl = solEl.querySelector('.play-verdict');
        if (vEl && typeof vEl.scrollIntoView === 'function') {
          vEl.scrollIntoView({ behavior: RENDER.isReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
        }
      }

      if (typeof opts.onAnswer === 'function') {
        opts.onAnswer(resObj, snapshot());
      }
    }

    function renderCurrent() {
      if (destroyed) return;
      stopQuestionExtras();
      qRenderToken += 1;
      var myQToken = qRenderToken;

      answered = false;
      pendingOpt = null;
      lastPickTs = 0;

      var q = questions[state.idx];
      var t = q.topic || null;

      var topMetaBadge = '';
      if (mode === 'luyen' || mode === 'solo') {
        topMetaBadge = '<span class="badge real">#' + q.so + ' · ' + RENDER.esc(q.ten) + '</span> ';
      }

      var hasPreFig = q.kind === 'de';

      container.innerHTML =
        '<div class="play-wrap">' +
        '<div class="panel play-top">' +
        '<button type="button" class="pill-btn play-exit-btn" id="play-exit">← Thoát</button>' +
        (state.maxHearts > 0 ? '<span class="play-hearts" id="play-hearts" aria-label="Số mạng còn lại">' + renderHeartsStr() + '</span>' : '') +
        '<span class="play-combo" id="play-combo"' + (state.combo < 2 ? ' hidden' : '') + '>' + (state.combo >= 2 ? '🔥 combo x' + state.combo : '') + '</span>' +
        '<span class="play-prog">Câu ' + (state.idx + 1) + '/' + questions.length + '</span>' +
        '<span class="play-tleft timer-num" id="play-tleft">' + TIMER.fmtSec(paceSec) + '</span>' +
        ((opts.onOpenBikip && t) ? '<button type="button" class="pill-btn play-bikip-btn" id="play-bikip">📚 Bí kíp</button>' : '') +
        '</div>' +
        '<div class="play-timer" id="play-timer"><i id="play-tbar"></i></div>' +
        '<section class="panel play-q">' +
        '<div class="btn-row" style="gap:6px;margin-bottom:8px">' +
        (q.label ? '<span class="' + (q.badgeCls || 'badge') + '">' + RENDER.esc(q.label) + '</span>' : '') +
        topMetaBadge +
        (q.phan ? '<span class="badge">' + RENDER.esc(q.phan) + '</span>' : '') +
        '</div>' +
        (q.nguon ? '<div class="muted" style="margin-bottom:8px">' + RENDER.rich(String(q.nguon).replace(/\s*\([A-Z]:\\[^)]*\)/g, '')) + '</div>' : '') +
        '<div class="q-text" id="play-q-text">' + RENDER.para(q.text) + '</div>' +
        (q.cho_them ? '<div class="panel-soft prose-limit" style="margin-top:8px">' + RENDER.para(q.cho_them) + '</div>' : '') +
        (hasPreFig ? '<div id="play-pre-fig" class="figbox" style="margin:10px 0"></div>' : '') +
        '<div class="choice-list" id="play-choices" data-qid="' + RENDER.esc(q.scratchQid || q.qid) + '">' +
        (q.lua_chon || []).map(function (c) {
          var p = RENDER.letter(c);
          return '<button type="button" class="choice-btn" data-opt="' + RENDER.esc(p[0]) + '">' +
            '<b>' + RENDER.esc(p[0]) + '</b><span>' + RENDER.rich(p[1]) + '</span></button>';
        }).join('') +
        '</div>' +
        '</section>' +
        '<div id="play-sol" class="play-sol" hidden></div>' +
        '</div>';

      RENDER.wireFolds(container);

      if (hasPreFig) {
        var preFigEl = container.querySelector('#play-pre-fig');
        RENDER.loadFig(q.tid).then(function (F) {
          if (destroyed || myQToken !== qRenderToken || answered || !preFigEl) return;
          if (F && typeof F.mount === 'function') {
            RENDER.mountFig(preFigEl, q.tid, 0);
          }
        });
      }

      if (window.SCRATCH && typeof window.SCRATCH.attach === 'function') {
        window.SCRATCH.attach({
          qid: q.scratchQid || q.qid,
          topicId: q.tid,
          phan: q.phan,
          text: (q.text || '') + (q.cho_them ? '\n\n' + q.cho_them : '')
        });
      }

      var exitBtn = container.querySelector('#play-exit');
      if (exitBtn) {
        exitBtn.onclick = function () {
          destroy();
          if (typeof opts.onExit === 'function') opts.onExit();
        };
      }

      var bikipBtn = container.querySelector('#play-bikip');
      if (bikipBtn && opts.onOpenBikip && t) {
        bikipBtn.onclick = function () {
          opts.onOpenBikip(t, function () {
            if (activeStepper) activeStepper.remount();
            else if (hasPreFig && !answered) {
              var preEl = container.querySelector('#play-pre-fig');
              if (preEl) RENDER.mountFig(preEl, q.tid, 0);
            }
          });
        };
      }

      container.querySelectorAll('#play-choices .choice-btn').forEach(function (btn) {
        btn.onclick = function () {
          if (destroyed || answered || pendingOpt) return;
          var now = Date.now();
          if (now - lastPickTs < 250) return;
          lastPickTs = now;

          var opt = btn.getAttribute('data-opt');
          if (askConf) {
            pendingOpt = opt;
            container.querySelectorAll('#play-choices .choice-btn').forEach(function (x) {
              x.classList.toggle('is-picked', x === btn);
            });
            showConfBar(opt);
          } else {
            grade(opt, 'hoi');
          }
        };
      });

      updateTimerUI();
      tickId = setInterval(updateTimerUI, 150);
      document.addEventListener('visibilitychange', onVis);

      try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) {}
    }

    function onKeyDown(e) {
      if (destroyed) return;
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (document.querySelector('.bikip-drawer, .modal-backdrop')) return;
      if (e.target && e.target.closest && e.target.closest('.ink-sheet.is-open, .scratch-sheet.is-open')) return;

      var k = String(e.key || '').toUpperCase();
      if (!answered && !pendingOpt) {
        var idxOpt = -1;
        if (k === 'A' || k === '1') idxOpt = 0;
        else if (k === 'B' || k === '2') idxOpt = 1;
        else if (k === 'C' || k === '3') idxOpt = 2;
        else if (k === 'D' || k === '4') idxOpt = 3;
        if (idxOpt >= 0) {
          var btns = container.querySelectorAll('#play-choices .choice-btn');
          if (btns[idxOpt]) {
            e.preventDefault();
            btns[idxOpt].click();
          }
        }
      } else if (!answered && pendingOpt && confEl) {
        if (k === '1' || k === '2' || k === '3') {
          var cBtns = confEl.querySelectorAll('[data-conf]');
          var ci = Number(k) - 1;
          if (cBtns[ci]) {
            e.preventDefault();
            cBtns[ci].click();
          }
        }
      } else if (answered && e.key === 'Enter') {
        var nextBtn = container.querySelector('#play-next');
        if (nextBtn) {
          e.preventDefault();
          nextBtn.click();
        }
      }
    }

    document.addEventListener('keydown', onKeyDown);

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      stopQuestionExtras();
      document.removeEventListener('keydown', onKeyDown);
    }

    renderCurrent();

    return {
      destroy: destroy,
      getSnapshot: snapshot
    };
  }

  window.PLAY = {
    CHEER: CHEER,
    BOO: BOO,
    calcStars: calcStars,
    buildStepperHTML: buildStepperHTML,
    mountStepper: mountStepper,
    run: run
  };
})();
