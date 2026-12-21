(function () {
  window.VIEWS = window.VIEWS || {};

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

  function buildQuestionsList(t) {
    var list = [];
    var de = t.de || {};
    if (de.text || de.de || (Array.isArray(de.lua_chon) && de.lua_chon.length)) {
      list.push({
        idx: 0,
        kind: 'de',
        label: t.co_de_that ? 'Đề thật' : 'Câu chính',
        badgeCls: t.co_de_that ? 'badge ok' : 'badge',
        attemptQid: t.id + ':de',
        scratchQid: t.id + ':de',
        raw: de
      });
    }
    (t.de_khac || []).forEach(function (dk, i) {
      if (!dk || !(dk.text || dk.de)) return;
      list.push({
        idx: list.length,
        kind: 'de_khac',
        label: 'Đề thật khác',
        badgeCls: 'badge ok',
        attemptQid: t.id + ':dk' + i,
        scratchQid: t.id + ':dk:' + i,
        raw: dk
      });
    });
    (t.bien_the || []).forEach(function (bt, j) {
      if (!bt || !(bt.text || bt.de)) return;
      list.push({
        idx: list.length,
        kind: 'bien_the',
        label: 'Biến thể',
        badgeCls: 'badge',
        attemptQid: t.id + ':bt' + j,
        scratchQid: t.id + ':bt:' + j,
        raw: bt
      });
    });
    return list;
  }

  function buildStepperHTML(t) {
    var totalSteps = (t.buoc || []).length;
    var railHTML = '<div class="step-rail" id="step-rail" role="tablist" aria-label="Chọn bước giải">';
    for (var si = 0; si <= totalSteps; si++) {
      if (si > 0) railHTML += '<span class="step-rail-line" aria-hidden="true"></span>';
      railHTML += '<button type="button" class="step-pill" data-step-jump="' + si + '">' + (si === 0 ? 'Đề' : si) + '</button>';
    }
    railHTML += '</div>';

    return (
      '<div class="sol-buoc-wrap">' +
      '<div class="sol-subhead"><span>Lời giải từng bước trên hình</span><span class="badge" id="step-counter">Bước 0/' + totalSteps + '</span></div>' +
      '<div class="stepper-bar">' +
      '<button type="button" class="pill-btn" id="btn-step-prev">◀ Trước</button>' +
      '<button type="button" class="pill-btn pri" id="btn-step-play">Chạy</button>' +
      '<button type="button" class="pill-btn" id="btn-step-next">Tiếp ▶</button>' +
      '<input type="range" id="step-slider" min="0" max="' + totalSteps + '" value="0" aria-label="Thanh trượt bước giải">' +
      '</div>' +
      railHTML +
      '<div class="split-view">' +
      '<div>' +
      '<div id="step-content" class="panel-soft"></div>' +
      (t.hieu_sau ? (
        '<details class="fold-more" data-fold-key="' + RENDER.esc(t.id + ':hieusau') + '" style="margin-top:12px">' +
        '<summary>💡 Hiểu sâu: ví von &amp; công thức gốc \u25BE</summary>' +
        '<div style="margin-top:8px">' +
        '<div id="vivon-slot" class="figbox" style="margin-bottom:10px"></div>' +
        (t.hieu_sau.truc_giac ? '<div class="prose-limit" style="margin:6px 0"><b>Trực giác:</b> ' + RENDER.foldText(t.hieu_sau.truc_giac, { limit: 220, key: t.id + ':trucgiac' }) + '</div>' : '') +
        (t.hieu_sau.cong_thuc || []).map(function (c) { return RENDER.formulaCard(c, true); }).join('') +
        '</div></details>'
      ) : '') +
      '</div>' +
      '<div class="split-right-sticky">' +
      '<div class="panel-soft"><div id="main-fig-slot" class="figbox"></div><div class="muted" style="text-align:center;margin-top:6px;font-size:13px">Chạm ký hiệu hoặc dùng phím ← → Space</div></div>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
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

  function idleTimerHTML() {
    return '<div class="timer-wrap is-idle" aria-live="off">' +
      '<div class="timer-top"><b class="timer-num">3:12</b><span class="muted">Nhịp 3:12 · Sẵn sàng</span></div>' +
      '<div class="tbar"><i class="prog" style="width:100%"></i></div></div>';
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

      // Không lưu/khóa trạng thái đã mở khi quay lại trang
      STORE.setSessionHot(t.id, { tid: t.id });

      var questions = buildQuestionsList(t);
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

      var tocHTML = '';
      if (questions.length > 0) {
        tocHTML =
          '<nav class="panel q-toc-bar" aria-label="Mục lục câu hỏi">' +
          questions.map(function (q, idx) {
            return '<button type="button" class="q-toc-chip" data-toc-idx="' + idx + '">' +
              (idx === 0 ? 'Câu 1' : String(idx + 1)) + '</button>';
          }).join('') +
          '<button type="button" class="q-toc-chip is-bikip" data-jump-bikip>📚 Bí kíp</button>' +
          '</nav>';
      }

      var cardsHTML = questions.map(function (q, idx) {
        var raw = q.raw;
        var stem = raw.text || raw.de || '';
        return (
          '<section class="panel q-card" id="q-card-' + idx + '">' +
          '<div class="q-card-head">' +
          '<div class="btn-row" style="gap:6px">' +
          '<span class="badge real">Câu ' + (idx + 1) + '</span>' +
          '<span class="' + q.badgeCls + '">' + RENDER.esc(q.label) + '</span>' +
          '</div>' +
          '<button type="button" class="pill-btn btn-mini-bikip" data-jump-bikip>📚 Bí kíp</button>' +
          '</div>' +
          '<div class="q-timer-slot" id="q-timer-' + idx + '">' + idleTimerHTML() + '</div>' +
          (raw.nguon ? '<div class="muted" style="margin-bottom:8px">' + RENDER.rich(raw.nguon) + '</div>' : '') +
          '<div class="q-text" id="q-text-' + idx + '">' + RENDER.para(stem) + '</div>' +
          (raw.cho_them ? '<div class="panel-soft prose-limit" style="margin-top:8px">' + RENDER.para(raw.cho_them) + '</div>' : '') +
          '<div class="choice-list" data-qid="' + RENDER.esc(q.scratchQid) + '">' +
          (raw.lua_chon || []).map(function (c) {
            var p = RENDER.letter(c);
            return '<button type="button" class="choice-btn" data-opt="' + RENDER.esc(p[0]) + '">' +
              '<b>' + RENDER.esc(p[0]) + '</b><span>' + RENDER.rich(p[1]) + '</span></button>';
          }).join('') +
          '</div>' +
          '<div class="conf-row" id="q-conf-' + idx + '">' +
          '<span class="muted">Độ chắc:</span>' +
          '<button type="button" class="pill-btn" data-conf="chac" aria-pressed="false">Chắc</button>' +
          '<button type="button" class="pill-btn" data-conf="hoi" aria-pressed="true">Hơi chắc</button>' +
          '<button type="button" class="pill-btn" data-conf="doan" aria-pressed="false">Đoán</button>' +
          '<button type="button" class="pill-btn" data-skip style="margin-left:auto">Bỏ qua, xem luôn</button>' +
          '</div>' +
          '<div class="q-solution" id="q-sol-' + idx + '" hidden></div>' +
          '</section>'
        );
      }).join('');

      // Khối Bí kíp dạng này ở cuối trang (mặc định gập)
      var bikipParts = [];
      if (Array.isArray(t.nhan_dang) && t.nhan_dang.length > 0) {
        bikipParts.push(
          '<details class="bikip-fold">' +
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

      var taDaoCasioBikip = buildTaDaoCasioHTML(t, 'bk');
      if (taDaoCasioBikip) {
        bikipParts.push(
          '<details class="bikip-fold">' +
          '<summary>⚡ Mẹo Tà đạo &amp; Casio \u25BE</summary>' +
          '<div class="bikip-body">' + taDaoCasioBikip + '</div></details>'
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
            '<div id="trap-slot-' + k + '" class="figbox" style="margin-top:8px"></div>' +
            '<div class="trap-grid">' +
            '<div class="trap-col sai"><div class="badge bad" style="margin-bottom:4px">❌ Sai</div><div class="prose-limit">' + RENDER.foldText(b.sai || '', { limit: 220, key: t.id + ':bsai:' + k }) + '</div></div>' +
            '<div class="trap-col dung"><div class="badge ok" style="margin-bottom:4px">✅ Đúng</div><div class="prose-limit">' + RENDER.foldText(b.dung || '', { limit: 220, key: t.id + ':bdung:' + k }) + '</div></div>' +
            '</div>' +
            (b.mat_diem ? '<details class="why-fold" data-fold-key="' + RENDER.esc(t.id + ':bmd:' + k) + '"><summary>Vì sao mất điểm? \u25BE</summary><div class="fold-body">' + RENDER.rich(b.mat_diem) + '</div></details>' : '') +
            '</div>';
        }).join('') + '</div>';

        bikipParts.push(
          '<details class="bikip-fold" id="bikip-traps">' +
          '<summary>⚠️ Bẫy mất điểm thường gặp (' + t.bay.length + ' bẫy) \u25BE</summary>' +
          '<div class="bikip-body">' + trapsHTML + '</div></details>'
        );
      }

      if (t.the_on) {
        var theOnHTML =
          '<div style="display:flex;justify-content:flex-end;margin-bottom:10px">' +
          '<button type="button" class="pill-btn pri" id="btn-pin-a4-2" aria-pressed="' + isPinned + '">' + (isPinned ? '✓ Đã đưa vào tờ A4' : '+ Đưa vào tờ A4') + '</button>' +
          '</div>' +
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

        bikipParts.push(
          '<details class="bikip-fold">' +
          '<summary>🔖 Thẻ ôn nhanh &amp; đưa vào tờ A4 \u25BE</summary>' +
          '<div class="bikip-body">' + theOnHTML + '</div></details>'
        );
      }

      var bikipHTML = '';
      if (bikipParts.length) {
        bikipHTML =
          '<section class="panel" id="sec-bikip">' +
          '<h2 class="section-title">📚 Bí kíp dạng này</h2>' +
          '<div class="bikip-list">' + bikipParts.join('') + '</div>' +
          '</section>';
      }

      container.innerHTML = headerHTML + tocHTML + cardsHTML + bikipHTML;
      RENDER.wireHL(container);
      RENDER.wireFolds(container);

      // Pin A4 buttons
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

      // Jump to Bí kíp buttons
      container.querySelectorAll('[data-jump-bikip]').forEach(function (btn) {
        btn.onclick = function () {
          var target = container.querySelector('#sec-bikip');
          if (target) {
            target.scrollIntoView({ behavior: RENDER.isReducedMotion() ? 'auto' : 'smooth', block: 'start' });
          }
        };
      });

      // Lazy mount traps inside Bí kíp when opened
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

      var states = questions.map(function () {
        return {
          conf: 'hoi',
          answered: false,
          picked: '',
          timer: null,
          q1Cleanups: []
        };
      });

      function stopQ1Extras(st) {
        if (st && st.q1Cleanups && st.q1Cleanups.length) {
          st.q1Cleanups.forEach(function (fn) { try { fn(); } catch (e) {} });
          st.q1Cleanups = [];
        }
      }

      function attachCardScratch(idx) {
        var q = questions[idx];
        if (!q || !window.SCRATCH || typeof window.SCRATCH.attach !== 'function') return;
        var raw = q.raw;
        var txt = (raw.text || raw.de || '') + (raw.cho_them ? '\n\n' + raw.cho_them : '');
        window.SCRATCH.attach({
          qid: q.scratchQid,
          topicId: t.id,
          phan: t.phan,
          text: txt
        });
      }

      function ensureTimerStarted(idx) {
        var st = states[idx];
        if (!st || st.timer || st.answered) return;
        var timerSlot = container.querySelector('#q-timer-' + idx);
        if (!timerSlot) return;
        st.timer = TIMER.createRingTimer(timerSlot, 192, Date.now(), { label: 'Nhịp 3:12' });
      }

      cleanupFns.push(function () {
        states.forEach(function (st) {
          if (st.timer) {
            st.timer.destroy();
            st.timer = null;
          }
          stopQ1Extras(st);
        });
      });

      if (questions.length > 0) {
        attachCardScratch(0);
      }

      // IntersectionObserver để chỉ bật đồng hồ khi cuộn tới thẻ câu
      if (typeof window.IntersectionObserver === 'function' && questions.length > 0) {
        var obs = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var card = entry.target;
            var idx = Number(card.getAttribute('data-q-idx'));
            if (!isNaN(idx)) {
              ensureTimerStarted(idx);
              obs.unobserve(card);
            }
          });
        }, { threshold: 0.45 });

        questions.forEach(function (_, idx) {
          var card = container.querySelector('#q-card-' + idx);
          if (card) {
            card.setAttribute('data-q-idx', String(idx));
            obs.observe(card);
          }
        });
        cleanupFns.push(function () { obs.disconnect(); });
      } else if (questions.length > 0) {
        ensureTimerStarted(0);
      }

      // TOC jump chips
      container.querySelectorAll('.q-toc-chip[data-toc-idx]').forEach(function (chip) {
        chip.onclick = function () {
          var idx = +chip.getAttribute('data-toc-idx');
          var card = container.querySelector('#q-card-' + idx);
          if (card) {
            card.scrollIntoView({ behavior: RENDER.isReducedMotion() ? 'auto' : 'smooth', block: 'start' });
          }
          ensureTimerStarted(idx);
          attachCardScratch(idx);
        };
      });

      function mountQ1Stepper(solEl, st) {
        stopQ1Extras(st);
        var totalSteps = (t.buoc || []).length;
        var curStep = 0;
        var autoTimer = null;
        var figSlot = solEl.querySelector('#main-fig-slot');

        function applyStep(i) {
          curStep = Math.max(0, Math.min(totalSteps, i));
          var cntEl = solEl.querySelector('#step-counter');
          var slEl = solEl.querySelector('#step-slider');
          var prevEl = solEl.querySelector('#btn-step-prev');
          var nextEl = solEl.querySelector('#btn-step-next');
          var contentEl = solEl.querySelector('#step-content');

          if (cntEl) cntEl.textContent = 'Bước ' + curStep + '/' + totalSteps;
          if (slEl) slEl.value = String(curStep);
          if (prevEl) prevEl.disabled = curStep === 0;
          if (nextEl) nextEl.disabled = curStep === totalSteps;

          solEl.querySelectorAll('#step-rail [data-step-jump]').forEach(function (pill) {
            var sIdx = +pill.getAttribute('data-step-jump');
            pill.classList.toggle('is-cur', sIdx === curStep);
            pill.classList.toggle('is-done', sIdx < curStep);
            if (sIdx === curStep) pill.setAttribute('aria-current', 'step');
            else pill.removeAttribute('aria-current');
          });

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
          var pl = solEl.querySelector('#btn-step-play');
          if (pl) pl.textContent = 'Chạy';
        }
        st.q1Cleanups.push(stopPlay);

        solEl.querySelectorAll('#step-rail [data-step-jump]').forEach(function (pill) {
          pill.onclick = function () {
            stopPlay();
            applyStep(+pill.getAttribute('data-step-jump'));
          };
        });

        var btnPrev = solEl.querySelector('#btn-step-prev');
        var btnNext = solEl.querySelector('#btn-step-next');
        var btnPlay = solEl.querySelector('#btn-step-play');
        var slEl = solEl.querySelector('#step-slider');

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
          if (!st.answered) return;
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
        st.q1Cleanups.push(function () { document.removeEventListener('keydown', onKey); });

        RENDER.loadFig(t.id).then(function () {
          if (ctx.isCancelled && ctx.isCancelled()) return;
          if (!st.answered) return;
          RENDER.mountFig(figSlot, t.id, curStep);
          var vivonSlot = solEl.querySelector('#vivon-slot');
          if (vivonSlot) RENDER.renderVivon(vivonSlot, t);
          applyStep(curStep);
        });
      }

      // Wire per-question cards
      questions.forEach(function (q, idx) {
        var card = container.querySelector('#q-card-' + idx);
        var st = states[idx];
        var raw = q.raw;
        var stem = raw.text || raw.de || '';
        var ans = String(raw.dap_an || '').trim();
        var solEl = card.querySelector('#q-sol-' + idx);
        var skipBtn = card.querySelector('[data-skip]');
        var tocChip = container.querySelector('.q-toc-chip[data-toc-idx="' + idx + '"]');

        function activateCard() {
          ensureTimerStarted(idx);
          attachCardScratch(idx);
        }
        card.addEventListener('pointerdown', activateCard);
        card.addEventListener('focusin', activateCard);

        card.querySelectorAll('#q-conf-' + idx + ' [data-conf]').forEach(function (cb) {
          cb.onclick = function () {
            st.conf = cb.getAttribute('data-conf');
            card.querySelectorAll('#q-conf-' + idx + ' [data-conf]').forEach(function (x) {
              x.setAttribute('aria-pressed', String(x === cb));
            });
          };
        });

        function openSolution(opts) {
          if (skipBtn) skipBtn.disabled = true;

          if (q.kind === 'de') {
            var qt = card.querySelector('#q-text-' + idx);
            if (qt) {
              qt.innerHTML = RENDER.highlightKeywordsText(stem, t.nhan_dang, { para: true });
            }
          }

          var headHTML = '';
          if (opts.skipped) {
            headHTML =
              '<div class="panel-soft">' +
              '<span class="badge warn">Đã bỏ qua · Ghi nhận chưa làm</span> ' +
              '<b>Đáp án: ' + RENDER.esc(ans) + '</b>' +
              '</div>';
          } else {
            var tRes = opts.tRes;
            var timeTag = tRes.onTime
              ? ('trong giờ (' + RENDER.formatSecClock(tRes.elapsedSec) + ')')
              : ('quá giờ (+' + RENDER.formatSecClock(tRes.elapsedSec - 192) + ')');
            headHTML =
              '<div class="panel-soft">' +
              '<span class="badge ' + (opts.isOk ? 'ok' : 'bad') + '">' + (opts.isOk ? 'Đúng!' : 'Sai · Đáp án đúng là ' + RENDER.esc(ans)) + '</span> ' +
              '<span class="badge ' + (tRes.onTime ? 'ok' : 'bad') + '">' + timeTag + '</span>' +
              (raw.ghi_chu ? '<div class="muted prose-limit" style="margin-top:6px">' + RENDER.foldText(raw.ghi_chu, { limit: 220, key: t.id + ':ghichu:' + idx }) + '</div>' : '') +
              '</div>';
          }

          var bodyHTML = '';
          if (q.kind === 'de') {
            bodyHTML += buildStepperHTML(t);
            var q1TaDao = buildTaDaoCasioHTML(t, 'q1');
            if (q1TaDao) {
              bodyHTML +=
                '<details class="fold-more" style="margin-top:12px">' +
                '<summary>⚡ Mẹo Tà đạo &amp; Casio cho dạng này \u25BE</summary>' +
                '<div class="fold-body">' + q1TaDao + '</div></details>';
            }
          } else if (Array.isArray(raw.loi_giai) && raw.loi_giai.length > 0) {
            bodyHTML +=
              '<div class="sol-steps-wrap">' +
              '<div class="sol-subhead">Lời giải từng bước</div>' +
              RENDER.stepStrip(raw.loi_giai, { keyPrefix: t.id + ':lg:' + idx }) +
              '</div>';
          }

          solEl.innerHTML =
            '<div class="sol-head-row">' +
            '<div class="sol-subhead" style="margin:0">Lời giải câu ' + (idx + 1) + '</div>' +
            '</div>' +
            headHTML +
            bodyHTML +
            '<div class="sol-vid-slot"></div>' +
            '<div class="sol-cause-slot"></div>' +
            '<div class="btn-row" style="margin-top:12px">' +
            '<button type="button" class="pill-btn" data-redo>🔄 Làm lại câu này</button>' +
            '</div>';

          solEl.removeAttribute('hidden');
          RENDER.wireFolds(solEl);

          if (q.kind === 'de') {
            mountQ1Stepper(solEl, st);
          }

          var vidSlot = solEl.querySelector('.sol-vid-slot');
          RENDER.renderVideoBlock(vidSlot, t.id, vmap);

          if (!opts.skipped && !opts.isOk && opts.attemptTs) {
            renderCausePicker(solEl.querySelector('.sol-cause-slot'), opts.attemptTs);
          }

          if (tocChip) {
            tocChip.classList.remove('is-ok', 'is-bad', 'is-skip');
            if (opts.skipped) tocChip.classList.add('is-skip');
            else tocChip.classList.add(opts.isOk ? 'is-ok' : 'is-bad');
          }

          var redoBtn = solEl.querySelector('[data-redo]');
          if (redoBtn) {
            redoBtn.onclick = function () {
              stopQ1Extras(st);
              solEl.querySelectorAll('video').forEach(function (v) { try { v.pause(); } catch (e) {} });
              solEl.innerHTML = '';
              solEl.setAttribute('hidden', '');
              st.answered = false;
              st.picked = '';
              if (skipBtn) skipBtn.disabled = false;

              if (q.kind === 'de') {
                var qt = card.querySelector('#q-text-' + idx);
                if (qt) qt.innerHTML = RENDER.para(stem);
              }

              card.querySelectorAll('.choice-btn').forEach(function (b) {
                b.classList.remove('is-picked', 'is-correct', 'is-wrong');
              });

              if (tocChip) {
                tocChip.classList.remove('is-ok', 'is-bad', 'is-skip');
              }

              if (st.timer) {
                st.timer.destroy();
                st.timer = null;
              }
              var timerSlot = card.querySelector('#q-timer-' + idx);
              if (timerSlot) {
                st.timer = TIMER.createRingTimer(timerSlot, 192, Date.now(), { label: 'Nhịp 3:12' });
              }
              attachCardScratch(idx);
            };
          }
        }

        card.querySelectorAll('.choice-btn').forEach(function (btn) {
          btn.onclick = function () {
            if (st.answered) return;
            st.answered = true;
            st.picked = btn.getAttribute('data-opt');
            attachCardScratch(idx);

            var tRes = st.timer ? st.timer.stop() : { elapsedSec: 0, onTime: true };
            if (st.timer) { st.timer.destroy(); }
            var isOk = st.picked === ans;
            var rec = STORE.recordAttempt({
              qid: q.attemptQid,
              tid: t.id,
              correct: isOk,
              onTime: tRes.onTime,
              conf: st.conf,
              sec: tRes.elapsedSec
            });

            card.querySelectorAll('.choice-btn').forEach(function (b) {
              var opt = b.getAttribute('data-opt');
              b.classList.toggle('is-picked', opt === st.picked);
              if (opt === ans) b.classList.add('is-correct');
              else if (opt === st.picked && !isOk) b.classList.add('is-wrong');
            });

            openSolution({
              skipped: false,
              isOk: isOk,
              tRes: tRes,
              attemptTs: rec.ts
            });

            if (window.SCRATCH && typeof window.SCRATCH.onAnswered === 'function') {
              window.SCRATCH.onAnswered();
            }
          };
        });

        if (skipBtn) {
          skipBtn.onclick = function () {
            if (st.answered) return;
            st.answered = true;
            if (st.timer) st.timer.stop();
            STORE.markSkipped(t.id);
            openSolution({ skipped: true });
            if (window.SCRATCH && typeof window.SCRATCH.onAnswered === 'function') {
              window.SCRATCH.onAnswered();
            }
          };
        }
      });
    });

    return cleanup;
  }

  window.VIEWS.topic = { render: render };
})();
