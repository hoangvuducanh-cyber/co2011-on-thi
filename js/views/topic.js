(function () {
  window.VIEWS = window.VIEWS || {};

  function formatSecClock(sec) {
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ':' + String(s).padStart(2, '0');
  }

  function render(container, ctx) {
    var tid = ctx.tid;
    var indexItem = (ctx.index || []).find(function (x) { return x.id === tid; });
    var isBlue = indexItem && /automata/i.test(indexItem.phan || '');
    container.setAttribute('data-skin', isBlue ? 'blue' : 'note');

    var cleanupFns = [];
    var cleanup = function () {
      cleanupFns.forEach(function (fn) { try { fn(); } catch (e) {} });
      cleanupFns = [];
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

      var hot = (ctx.hotData && ctx.hotData.tid === t.id) ? ctx.hotData : {};
      var unlocked = !!hot.unlocked;
      var picked = hot.picked || '';
      var conf = hot.conf || 'hoi';
      var curStep = typeof hot.step === 'number' ? hot.step : 0;
      var qStartTs = typeof hot.startTs === 'number' ? hot.startTs : Date.now();
      var autoTimer = null;
      var mainTimer = null;
      var variantTimers = [];
      var activeFigureEl = null;
      var lastAttemptTs = null;

      function syncHot() {
        STORE.setSessionHot(t.id, {
          tid: t.id,
          unlocked: unlocked,
          picked: picked,
          conf: conf,
          step: curStep,
          startTs: mainTimer ? mainTimer.getStartTs() : qStartTs
        });
      }

      var isPinned = (STORE.getState().a4Pinned || []).indexOf(t.id) >= 0;

      var headerHTML =
        '<div class="panel" style="margin-bottom:14px">' +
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
        '<a class="pill-btn" href="#home">Bản đồ 39 dạng</a>' +
        '<button type="button" class="pill-btn" id="btn-pin-a4" aria-pressed="' + isPinned + '">' + (isPinned ? '✓ Đã đưa vào A4' : '+ Đưa vào tờ A4') + '</button>' +
        '</div>' +
        '</div>' +
        '</div>';

      // 1. Đề + đồng hồ 3:12
      var de = t.de || {};
      var sec1HTML =
        '<section class="panel" id="sec-de">' +
        '<div class="section-title">' +
        '<span>1. Tự làm trước khi xem lời giải</span>' +
        '<div id="main-ring-timer"></div>' +
        '</div>' +
        '<div class="muted" style="margin-bottom:8px">' + RENDER.rich(de.nguon || '') + '</div>' +
        '<div class="q-text" id="main-q-text">' + RENDER.para(de.text || '') + '</div>' +
        (de.cho_them ? '<div class="panel-soft" style="margin-top:8px">' + RENDER.rich(de.cho_them) + '</div>' : '') +
        '<div class="choice-list" id="main-choices">' +
        (de.lua_chon || []).map(function (c) {
          var p = RENDER.letter(c);
          return '<button type="button" class="choice-btn" data-opt="' + RENDER.esc(p[0]) + '">' +
            '<b>' + RENDER.esc(p[0]) + '</b><span>' + RENDER.rich(p[1]) + '</span></button>';
        }).join('') +
        '</div>' +
        '<div class="conf-row" id="main-conf-row">' +
        '<span class="muted">Độ chắc:</span>' +
        '<button type="button" class="pill-btn" data-conf="chac" aria-pressed="' + (conf === 'chac') + '">Chắc</button>' +
        '<button type="button" class="pill-btn" data-conf="hoi" aria-pressed="' + (conf === 'hoi') + '">Hơi chắc</button>' +
        '<button type="button" class="pill-btn" data-conf="doan" aria-pressed="' + (conf === 'doan') + '">Đoán</button>' +
        '<button type="button" class="pill-btn" id="btn-skip-de" style="margin-left:auto">Bỏ qua, xem luôn</button>' +
        '</div>' +
        '<div id="main-feedback" style="margin-top:12px"></div>' +
        '</section>';

      var solutionHTML = '<div id="solution-blocks"' + (unlocked ? '' : ' hidden') + ' style="margin-top:14px">';

      // 2. Nhận dạng
      solutionHTML +=
        '<section class="panel" id="sec-nhan">' +
        '<h2 class="section-title">2. Nhận dạng trong đề thi</h2>' +
        '<ul class="nd-list">' +
        (t.nhan_dang || []).map(function (s, idx) {
          return '<li><span class="nd-num">' + (idx + 1) + '</span><span>' + RENDER.rich(s) + '</span></li>';
        }).join('') +
        '</ul>' +
        '</section>';

      // 3. Tà đạo / Casio (đặt TRƯỚC lời giải chính thống nếu có)
      var hasTaDao = Array.isArray(t.ta_dao) && t.ta_dao.length > 0;
      var hasCasio = t.casio && typeof t.casio === 'object';
      if (hasTaDao || hasCasio) {
        solutionHTML += '<section class="panel" id="sec-tadao"><h2 class="section-title">3. Mẹo Tà đạo &amp; Casio (dùng trước khi đi thi)</h2>';
        if (hasTaDao) {
          t.ta_dao.forEach(function (td) {
            solutionHTML +=
              '<div class="ta-dao-card">' +
              '<div style="font-weight:800">⚡ ' + RENDER.rich(td.meo || '') + '</div>' +
              (Array.isArray(td.lam) && td.lam.length
                ? '<ol style="margin:6px 0;padding-left:20px">' + td.lam.map(function (b) { return '<li>' + RENDER.rich(b) + '</li>'; }).join('') + '</ol>'
                : '') +
              (td.khi_sai ? '<div class="badge bad" style="margin-top:4px">Khi nào sai: ' + RENDER.rich(td.khi_sai) + '</div>' : '') +
              '</div>';
          });
        }
        if (hasCasio) {
          var phimList = Array.isArray(t.casio.phim) ? t.casio.phim : [];
          var isLongLines = phimList.some(function (k) { return String(k).length > 18; });
          solutionHTML +=
            '<div class="casio-card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<div><span class="badge ok">Casio</span> <b>Bấm máy: ' + RENDER.esc(t.casio.may || 'fx-580VN X') + '</b></div>' +
            (t.casio.kiem ? '<span class="badge">' + RENDER.esc(t.casio.kiem) + '</span>' : '') +
            '</div>' +
            (phimList.length
              ? (isLongLines
                ? '<ol style="margin:8px 0 0;padding-left:20px">' + phimList.map(function (k) { return '<li class="mono" style="margin:4px 0;font-size:13.5px">' + RENDER.rich(k) + '</li>'; }).join('') + '</ol>'
                : '<div class="casio-keys">' + phimList.map(function (k) { return '<span class="key-cap">' + RENDER.esc(k) + '</span>'; }).join('') + '</div>')
              : '') +
            '</div>';
        }
        solutionHTML += '</section>';
      }

      // 4. Lời giải từng bước trên hình (split view trên >=768px)
      var totalSteps = (t.buoc || []).length;
      solutionHTML +=
        '<section class="panel" id="sec-buoc">' +
        '<h2 class="section-title"><span>4. Lời giải từng bước trên hình</span><span class="badge" id="step-counter">Bước 0/' + totalSteps + '</span></h2>' +
        '<div class="stepper-bar">' +
        '<button type="button" class="pill-btn" id="btn-step-prev">◀ Trước</button>' +
        '<button type="button" class="pill-btn pri" id="btn-step-play">Chạy</button>' +
        '<button type="button" class="pill-btn" id="btn-step-next">Tiếp ▶</button>' +
        '<input type="range" id="step-slider" min="0" max="' + totalSteps + '" value="' + curStep + '" aria-label="Thanh trượt bước giải">' +
        '</div>' +
        '<div class="split-view">' +
        '<div>' +
        '<div id="step-content" class="panel-soft"></div>' +
        (t.hieu_sau ? (
          '<details style="margin-top:12px">' +
          '<summary style="cursor:pointer;font-weight:800;min-height:44px;display:flex;align-items:center">Hiểu sâu: ví von &amp; công thức gốc</summary>' +
          '<div style="margin-top:8px">' +
          '<div id="vivon-slot" class="figbox" style="margin-bottom:10px"></div>' +
          (t.hieu_sau.truc_giac ? '<p style="margin:6px 0"><b>Trực giác:</b> ' + RENDER.rich(t.hieu_sau.truc_giac) + '</p>' : '') +
          (t.hieu_sau.cong_thuc || []).map(function (c) { return '<div class="panel-soft" style="margin-top:6px;overflow-x:auto">' + RENDER.tex(c, true) + '</div>'; }).join('') +
          '</div></details>'
        ) : '') +
        '</div>' +
        '<div class="split-right-sticky">' +
        '<div class="panel-soft"><div id="main-fig-slot" class="figbox"></div><div class="muted" style="text-align:center;margin-top:6px;font-size:13px">Chạm ký hiệu hoặc dùng phím ← → Space</div></div>' +
        '</div>' +
        '</div>' +
        '</section>';

      // 5. Video (theo video-map.json)
      var vids = (vmap && vmap.dang && Array.isArray(vmap.dang[t.id])) ? vmap.dang[t.id] : [];
      if (vids.length > 0) {
        solutionHTML += '<section class="panel video-box" id="sec-video"><h2 class="section-title">5. Video giảng đoạn này</h2>';
        vids.forEach(function (v, vi) {
          var rangeLbl = formatSecClock(v.start || 0) + (v.end ? ' – ' + formatSecClock(v.end) : '');
          if (v.kho) {
            solutionHTML +=
              '<div class="panel-soft" style="margin-top:8px">' +
              '<div style="margin-bottom:6px;font-weight:800">Đoạn trọng tâm (' + rangeLbl + ')</div>' +
              '<video controls playsinline preload="none" data-vfile="' + RENDER.esc(v.file) + '" data-vstart="' + (v.start || 0) + '" data-vend="' + (v.end || '') + '" src="' + RENDER.esc(v.file) + '#t=' + (v.start || 0) + '"></video>' +
              '</div>';
          } else {
            solutionHTML +=
              '<div class="panel-soft" style="margin-top:8px">' +
              '<button type="button" class="pill-btn" data-toggle-vid="' + vi + '">Xem video đoạn này (' + rangeLbl + ')</button>' +
              '<div id="vid-wrap-' + vi + '" hidden style="margin-top:10px">' +
              '<video controls playsinline preload="none" data-vfile="' + RENDER.esc(v.file) + '" data-vstart="' + (v.start || 0) + '" data-vend="' + (v.end || '') + '" src="' + RENDER.esc(v.file) + '#t=' + (v.start || 0) + '"></video>' +
              '</div></div>';
          }
        });
        solutionHTML += '</section>';
      }

      // 6. Bẫy
      if (Array.isArray(t.bay) && t.bay.length > 0) {
        solutionHTML += '<section class="panel" id="sec-bay"><h2 class="section-title">6. Bẫy mất điểm thường gặp</h2>';
        t.bay.forEach(function (b, k) {
          solutionHTML +=
            '<div class="panel-soft" style="margin-top:10px">' +
            '<div id="trap-slot-' + k + '" class="figbox"></div>' +
            '<div class="trap-grid">' +
            '<div class="trap-col sai"><b>Sai:</b> ' + RENDER.rich(b.sai || '') + '</div>' +
            '<div class="trap-col dung"><b>Đúng:</b> ' + RENDER.rich(b.dung || '') + '</div>' +
            '</div>' +
            '<div style="margin-top:8px;font-size:14px"><b>Lệch ở đâu:</b> ' + RENDER.rich(b.lech || '') + ' · <b>Mất điểm vì:</b> ' + RENDER.rich(b.mat_diem || '') + '</div>' +
            '</div>';
        });
        solutionHTML += '</section>';
      }

      // 7. Biến thể
      if (Array.isArray(t.bien_the) && t.bien_the.length > 0) {
        solutionHTML += '<section class="panel" id="sec-bienthe"><h2 class="section-title">7. Luyện biến thể (có đồng hồ)</h2>';
        t.bien_the.forEach(function (bt, j) {
          solutionHTML +=
            '<div class="panel-soft" style="margin-top:10px" id="bt-card-' + j + '">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">' +
            '<span class="badge">Biến thể ' + (j + 1) + '</span>' +
            '<div id="bt-timer-' + j + '"></div>' +
            '</div>' +
            '<div class="q-text">' + RENDER.para(bt.de || bt.text || '') + '</div>' +
            '<div class="choice-list" data-bt-choices="' + j + '">' +
            (bt.lua_chon || []).map(function (c) {
              var p = RENDER.letter(c);
              return '<button type="button" class="choice-btn" data-bt="' + j + '" data-opt="' + RENDER.esc(p[0]) + '">' +
                '<b>' + RENDER.esc(p[0]) + '</b><span>' + RENDER.rich(p[1]) + '</span></button>';
            }).join('') +
            '</div>' +
            '<div class="conf-row" data-bt-conf="' + j + '">' +
            '<span class="muted">Độ chắc:</span>' +
            '<button type="button" class="pill-btn" data-bt-c="' + j + '" data-val="chac" aria-pressed="false">Chắc</button>' +
            '<button type="button" class="pill-btn" data-bt-c="' + j + '" data-val="hoi" aria-pressed="true">Hơi chắc</button>' +
            '<button type="button" class="pill-btn" data-bt-c="' + j + '" data-val="doan" aria-pressed="false">Đoán</button>' +
            '</div>' +
            '<div id="bt-feedback-' + j + '" style="margin-top:10px"></div>' +
            '</div>';
        });
        solutionHTML += '</section>';
      }

      // 8. Thẻ ôn
      if (t.the_on) {
        solutionHTML +=
          '<section class="panel" id="sec-theon">' +
          '<div class="section-title">' +
          '<span>8. Thẻ ôn nhanh &amp; đưa vào tờ A4</span>' +
          '<button type="button" class="pill-btn pri" id="btn-pin-a4-2" aria-pressed="' + isPinned + '">' + (isPinned ? '✓ Đã đưa vào tờ A4' : '+ Đưa vào tờ A4') + '</button>' +
          '</div>' +
          '<div class="btn-row" style="align-items:stretch">' +
          (t.the_on.tex || []).map(function (x) {
            return '<div class="panel-soft" style="flex:1 1 240px;overflow-x:auto">' + RENDER.tex(x, true) + '</div>';
          }).join('') +
          '</div>' +
          '<ul style="margin:10px 0 0;padding-left:20px">' +
          (t.the_on.meo || []).map(function (m) { return '<li>' + RENDER.rich(m) + '</li>'; }).join('') +
          '</ul>' +
          '</section>';
      }

      solutionHTML += '</div>';

      container.innerHTML = headerHTML + sec1HTML + solutionHTML;
      RENDER.wireHL(container);

      // Pin buttons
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

      // Hydrate figures & traps & vivon
      var figSlot = container.querySelector('#main-fig-slot');
      activeFigureEl = figSlot;

      function applyStep(i) {
        var max = (t.buoc || []).length;
        curStep = Math.max(0, Math.min(max, i));
        var cntEl = container.querySelector('#step-counter');
        var slEl = container.querySelector('#step-slider');
        var prevEl = container.querySelector('#btn-step-prev');
        var nextEl = container.querySelector('#btn-step-next');
        var contentEl = container.querySelector('#step-content');

        if (cntEl) cntEl.textContent = 'Bước ' + curStep + '/' + max;
        if (slEl) slEl.value = String(curStep);
        if (prevEl) prevEl.disabled = curStep === 0;
        if (nextEl) nextEl.disabled = curStep === max;

        if (contentEl) {
          if (curStep === 0) {
            contentEl.innerHTML = '<div style="font-weight:800">Bước 0: Đọc đề và quan sát dữ kiện ban đầu trên hình.</div><div class="muted" style="margin-top:4px">Bấm Tiếp hoặc phím → để xem từng bước giải.</div>';
          } else {
            var b = t.buoc[curStep - 1];
            var kh = b.ky_hieu || {};
            contentEl.innerHTML =
              '<div class="badge real" style="margin-bottom:6px">Bước ' + curStep + '/' + max + '</div>' +
              '<p style="margin:4px 0 8px;font-weight:700">' + RENDER.rich(b.y || '') + '</p>' +
              '<div style="overflow-x:auto;padding:4px 0">' + RENDER.tex(b.tex || '', true) + '</div>' +
              '<div class="chips">' +
              Object.keys(kh).map(function (k) { return RENDER.chip(k, kh[k]); }).join('') +
              '</div>';
          }
        }
        RENDER.stepFig(figSlot, t.id, curStep);
        syncHot();
      }

      RENDER.loadFig(t.id).then(function () {
        if (ctx.isCancelled && ctx.isCancelled()) return;
        RENDER.mountFig(figSlot, t.id, curStep);
        var vivonSlot = container.querySelector('#vivon-slot');
        if (vivonSlot) RENDER.renderVivon(vivonSlot, t);
        (t.bay || []).forEach(function (_, k) {
          var trapEl = container.querySelector('#trap-slot-' + k);
          if (trapEl) RENDER.renderTrap(trapEl, t, k);
        });
        applyStep(curStep);
      });

      function stopPlay() {
        if (autoTimer) {
          clearInterval(autoTimer);
          autoTimer = null;
        }
        var pl = container.querySelector('#btn-step-play');
        if (pl) pl.textContent = 'Chạy';
      }
      cleanupFns.push(stopPlay);

      var btnPrev = container.querySelector('#btn-step-prev');
      var btnNext = container.querySelector('#btn-step-next');
      var btnPlay = container.querySelector('#btn-step-play');
      var slEl = container.querySelector('#step-slider');

      if (btnPrev) btnPrev.onclick = function () { stopPlay(); applyStep(curStep - 1); };
      if (btnNext) btnNext.onclick = function () { stopPlay(); applyStep(curStep + 1); };
      if (slEl) slEl.oninput = function (e) { stopPlay(); applyStep(+e.target.value); };
      if (btnPlay) {
        btnPlay.onclick = function () {
          if (autoTimer) return stopPlay();
          if (curStep >= totalSteps) curStep = 0;
          btnPlay.textContent = 'Dừng';
          autoTimer = setInterval(function () {
            if (curStep >= totalSteps) stopPlay();
            else applyStep(curStep + 1);
          }, 1500);
        };
      }

      function onKey(e) {
        if (!unlocked) return;
        var tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === 'ArrowRight') {
          e.preventDefault(); stopPlay(); applyStep(curStep + 1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault(); stopPlay(); applyStep(curStep - 1);
        } else if (e.key === ' ' && e.target === document.body) {
          e.preventDefault(); btnPlay && btnPlay.click();
        }
      }
      document.addEventListener('keydown', onKey);
      cleanupFns.push(function () { document.removeEventListener('keydown', onKey); });

      // Video segment setup & error hiding
      container.querySelectorAll('video[data-vfile]').forEach(function (vid) {
        var vstart = parseFloat(vid.getAttribute('data-vstart') || '0');
        var vend = parseFloat(vid.getAttribute('data-vend') || '');
        vid.addEventListener('loadedmetadata', function () {
          if (!isNaN(vstart) && vstart > 0) {
            try { vid.currentTime = vstart; } catch (e) {}
          }
        });
        if (!isNaN(vend)) {
          vid.addEventListener('timeupdate', function () {
            // pause once at segment end; later the learner may keep watching
            if (!vid._endDone && vid.currentTime >= vend && !vid.paused) { vid._endDone = true; vid.pause(); }
          });
        }
        vid.addEventListener('error', function () {
          var box = vid.closest('#sec-video');
          vid.closest('.panel-soft').style.display = 'none';
          if (box && !box.querySelector('.panel-soft:not([style*="display: none"])')) {
            box.style.display = 'none';
          }
        });
      });
      container.querySelectorAll('[data-toggle-vid]').forEach(function (btn) {
        btn.onclick = function () {
          var w = container.querySelector('#vid-wrap-' + btn.getAttribute('data-toggle-vid'));
          if (w) w.toggleAttribute('hidden');
        };
      });

      // Main problem timer & answer flow
      var ringSlot = container.querySelector('#main-ring-timer');
      if (!unlocked) {
        mainTimer = TIMER.createRingTimer(ringSlot, 192, qStartTs, { label: 'Nhịp 3:12' });
        cleanupFns.push(function () { mainTimer && mainTimer.destroy(); });
      } else {
        ringSlot.innerHTML = '<span class="badge ok">Đã mở lời giải</span>';
        var qt = container.querySelector('#main-q-text');
        if (qt) qt.innerHTML = RENDER.highlightKeywordsText(de.text || '', t.nhan_dang);
      }

      function revealSolution(feedbackHTML) {
        unlocked = true;
        var solEl = container.querySelector('#solution-blocks');
        if (solEl) solEl.removeAttribute('hidden');
        var qt = container.querySelector('#main-q-text');
        if (qt) qt.innerHTML = RENDER.highlightKeywordsText(de.text || '', t.nhan_dang);
        var fb = container.querySelector('#main-feedback');
        if (fb && feedbackHTML) fb.innerHTML = feedbackHTML;
        syncHot();
      }

      function renderCausePicker(targetEl, attemptTs) {
        var box = document.createElement('div');
        box.style.marginTop = '10px';
        box.innerHTML = '<div style="font-weight:800;margin-bottom:6px">Chọn nguyên nhân sai (lưu vào Sổ lỗi):</div>' +
          '<div class="btn-row">' +
          STORE.CAUSES.map(function (c) {
            return '<button type="button" class="pill-btn" data-cause="' + RENDER.esc(c) + '">' + RENDER.esc(c) + '</button>';
          }).join('') +
          '</div>';
        targetEl.appendChild(box);
        box.addEventListener('click', function (e) {
          var b = e.target.closest('[data-cause]');
          if (!b) return;
          var cause = b.getAttribute('data-cause');
          STORE.setAttemptCause(attemptTs, cause);
          box.querySelectorAll('[data-cause]').forEach(function (x) {
            x.setAttribute('aria-pressed', String(x === b));
          });
        });
      }

      // Confidence toggles
      container.querySelectorAll('#main-conf-row [data-conf]').forEach(function (btn) {
        btn.onclick = function () {
          conf = btn.getAttribute('data-conf');
          container.querySelectorAll('#main-conf-row [data-conf]').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b === btn));
          });
          syncHot();
        };
      });

      // Main choices
      container.querySelectorAll('#main-choices .choice-btn').forEach(function (btn) {
        btn.onclick = function () {
          if (unlocked && picked) return;
          picked = btn.getAttribute('data-opt');
          var tRes = mainTimer ? mainTimer.stop() : { elapsedSec: 0, onTime: true };
          var isOk = picked === String(de.dap_an || '').trim();
          var rec = STORE.recordAttempt({
            qid: t.id + ':de',
            tid: t.id,
            correct: isOk,
            onTime: tRes.onTime,
            conf: conf,
            sec: tRes.elapsedSec
          });
          lastAttemptTs = rec.ts;
          container.querySelectorAll('#main-choices .choice-btn').forEach(function (b) {
            var opt = b.getAttribute('data-opt');
            b.classList.toggle('is-picked', opt === picked);
            if (opt === de.dap_an) b.classList.add('is-correct');
            else if (opt === picked && !isOk) b.classList.add('is-wrong');
          });
          var timeTag = tRes.onTime ? ('trong giờ (' + formatSecClock(tRes.elapsedSec) + ')') : ('quá giờ (+' + formatSecClock(tRes.elapsedSec - 192) + ')');
          var fbHTML =
            '<div class="panel-soft">' +
            '<span class="badge ' + (isOk ? 'ok' : 'bad') + '">' + (isOk ? 'Đúng!' : 'Sai · Đáp án đúng là ' + RENDER.esc(de.dap_an)) + '</span> ' +
            '<span class="badge ' + (tRes.onTime ? 'ok' : 'bad') + '">' + timeTag + '</span>' +
            (de.ghi_chu ? '<div class="muted" style="margin-top:6px">' + RENDER.rich(de.ghi_chu) + '</div>' : '') +
            '</div>';
          revealSolution(fbHTML);
          if (!isOk) {
            renderCausePicker(container.querySelector('#main-feedback'), lastAttemptTs);
          }
        };
      });

      var btnSkip = container.querySelector('#btn-skip-de');
      if (btnSkip) {
        btnSkip.onclick = function () {
          if (mainTimer) mainTimer.stop();
          STORE.markSkipped(t.id);
          revealSolution('<div class="panel-soft"><span class="badge warn">Đã bỏ qua · Ghi nhận chưa làm</span> <b>Đáp án: ' + RENDER.esc(de.dap_an) + '</b></div>');
        };
      }

      // Variants (section 7)
      (t.bien_the || []).forEach(function (bt, j) {
        var timerSlot = container.querySelector('#bt-timer-' + j);
        var vt = TIMER.createRingTimer(timerSlot, 192, Date.now(), { label: 'Nhịp 3:12' });
        variantTimers.push(vt);
        cleanupFns.push(function () { vt.destroy(); });

        var btConf = 'hoi';
        var btAnswered = false;
        var card = container.querySelector('#bt-card-' + j);
        card.querySelectorAll('[data-bt-c]').forEach(function (cb) {
          cb.onclick = function () {
            btConf = cb.getAttribute('data-val');
            card.querySelectorAll('[data-bt-c]').forEach(function (x) {
              x.setAttribute('aria-pressed', String(x === cb));
            });
          };
        });
        card.querySelectorAll('[data-bt]').forEach(function (ob) {
          ob.onclick = function () {
            if (btAnswered) return;
            btAnswered = true;
            var opt = ob.getAttribute('data-opt');
            var r = vt.stop();
            var ok = opt === String(bt.dap_an || '').trim();
            var rec = STORE.recordAttempt({
              qid: t.id + ':bt' + j,
              tid: t.id,
              correct: ok,
              onTime: r.onTime,
              conf: btConf,
              sec: r.elapsedSec
            });
            card.querySelectorAll('[data-bt]').forEach(function (x) {
              var o = x.getAttribute('data-opt');
              if (o === bt.dap_an) x.classList.add('is-correct');
              else if (o === opt && !ok) x.classList.add('is-wrong');
            });
            var fb = card.querySelector('#bt-feedback-' + j);
            fb.innerHTML =
              '<div class="badge ' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'Đúng!' : 'Sai · Đáp án ' + RENDER.esc(bt.dap_an)) + '</div> ' +
              '<span class="badge">' + formatSecClock(r.elapsedSec) + '</span>' +
              (Array.isArray(bt.loi_giai) && bt.loi_giai.length
                ? '<ol style="margin:8px 0 0;padding-left:20px">' + bt.loi_giai.map(function (s) { return '<li>' + RENDER.rich(s) + '</li>'; }).join('') + '</ol>'
                : '');
            if (!ok) renderCausePicker(fb, rec.ts);
          };
        });
      });

      syncHot();
    });

    return cleanup;
  }

  window.VIEWS.topic = { render: render };
})();
