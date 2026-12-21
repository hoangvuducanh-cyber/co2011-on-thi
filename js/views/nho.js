(function () {
  window.VIEWS = window.VIEWS || {};

  var PART_FILTERS = [
    { id: 'all', label: 'Tất cả' },
    { id: 'roirac', label: 'Rời rạc', match: /rời rạc/i },
    { id: 'lientuc', label: 'Liên tục', match: /liên tục/i },
    { id: 'dungmohinh', label: 'Dựng mô hình', match: /dựng mô hình/i },
    { id: 'automata', label: 'Automata', match: /automata/i }
  ];

  function collectCards(topics) {
    var cards = [];
    (topics || []).forEach(function (t) {
      var list = t && t.de_hieu && Array.isArray(t.de_hieu.phai_nho) ? t.de_hieu.phai_nho : [];
      list.forEach(function (item, idx) {
        if (!item || !item.ct) return;
        var cardId = RENDER.formulaCardId(t.id, idx);
        cards.push({
          cardId: cardId,
          tid: t.id,
          so: t.so,
          ten: t.ten,
          phan: t.phan || '',
          ct: item.ct || '',
          doc: item.doc || '',
          meo_nho: item.meo_nho || '',
          khi_nao: item.khi_nao || '',
          muc: String(item.muc || 'hieu').toLowerCase() === 'thuoc' ? 'thuoc' : 'hieu'
        });
      });
    });
    cards.sort(function (a, b) {
      if (a.so !== b.so) return a.so - b.so;
      return a.cardId.localeCompare(b.cardId);
    });
    return cards;
  }

  function render(container, ctx) {
    container.setAttribute('data-skin', 'card');
    STORE.setSessionHot('nho', {});
    var destroyed = false;

    container.innerHTML = '<div class="panel">Đang gom thẻ nhớ công thức…</div>';

    RENDER.loadAllTopics().then(function (allData) {
      if (destroyed || (ctx.isCancelled && ctx.isCancelled())) return;

      var allCards = collectCards(allData.topics);
      var partFilter = 'all';
      var onlyThuoc = false;
      var onlyAdded = false;
      var queue = [];
      var flipped = false;
      var doneCount = 0;

      function getFilteredCards() {
        var partObj = PART_FILTERS.find(function (p) { return p.id === partFilter; });
        return allCards.filter(function (c) {
          if (partObj && partObj.match && !partObj.match.test(c.phan)) return false;
          if (onlyThuoc && c.muc !== 'thuoc') return false;
          if (onlyAdded && !STORE.isNhoAdded(c.cardId)) return false;
          return true;
        });
      }

      function rebuildQueue(focusCardId) {
        var list = getFilteredCards();
        var unmastered = [];
        var mastered = [];
        list.forEach(function (c) {
          if (STORE.isNhoMastered(c.cardId)) mastered.push(c);
          else unmastered.push(c);
        });
        queue = unmastered.concat(mastered);
        if (focusCardId) {
          var idx = queue.findIndex(function (c) { return c.cardId === focusCardId; });
          if (idx > 0) {
            var picked = queue.splice(idx, 1)[0];
            queue.unshift(picked);
          }
        }
        flipped = false;
        doneCount = 0;
      }

      rebuildQueue();

      function renderUI() {
        if (destroyed) return;
        var allIds = allCards.map(function (c) { return c.cardId; });
        var totalY = allCards.length;
        var masteredX = STORE.countNhoMastered(allIds);
        var pct = totalY ? Math.round((masteredX * 100) / totalY) : 0;
        var filtered = getFilteredCards();
        var cur = queue.length ? queue[0] : null;
        var addedCount = allCards.filter(function (c) { return STORE.isNhoAdded(c.cardId); }).length;

        var headerHTML =
          '<section class="panel nho-hero">' +
          '<div class="nho-head-row">' +
          '<div>' +
          '<div class="badge real">Nhớ đúng 3 ngày khác nhau = Thuộc hẳn</div>' +
          '<h1 class="page-title" style="margin-top:6px">🧠 Thẻ nhớ công thức</h1>' +
          '<div class="muted" style="margin-top:2px">Xem tình huống đề trước → tự viết ra nháp → lật kiểm tra → tự chấm Nhớ / Quên.</div>' +
          '</div>' +
          '<div class="nho-stat-pill">' +
          '<b>Đã thuộc ' + masteredX + '/' + totalY + '</b>' +
          '<div class="nho-stat-bar"><i style="width:' + pct + '%"></i></div>' +
          '</div>' +
          '</div>' +
          '<div class="nho-filter-row" role="group" aria-label="Lọc theo phần">' +
          PART_FILTERS.map(function (pf) {
            return '<button type="button" class="pill-btn" data-nho-part="' + pf.id + '" aria-pressed="' + String(partFilter === pf.id) + '">' + RENDER.esc(pf.label) + '</button>';
          }).join('') +
          '<button type="button" class="pill-btn" id="btn-only-thuoc" aria-pressed="' + String(onlyThuoc) + '">Chỉ THUỘC</button>' +
          (addedCount > 0 ? '<button type="button" class="pill-btn" id="btn-only-added" aria-pressed="' + String(onlyAdded) + '">Đã lưu (' + addedCount + ')</button>' : '') +
          '</div>' +
          '</section>';

        var stageHTML = '';
        if (!allCards.length) {
          stageHTML =
            '<section class="panel" style="margin-top:14px">' +
            '<h2 class="section-title">Chưa có thẻ công thức nào</h2>' +
            '<p class="muted">Các dạng có phần <code>de_hieu.phai_nho</code> sẽ tự xuất hiện tại đây.</p>' +
            '<div class="btn-row" style="margin-top:10px"><a class="pill-btn pri" href="#home">← Về Trang chủ</a></div>' +
            '</section>';
        } else if (!filtered.length) {
          stageHTML =
            '<section class="panel" style="margin-top:14px">' +
            '<h2 class="section-title">Không có thẻ nào khớp bộ lọc</h2>' +
            '<p class="muted">Thử tắt bớt bộ lọc hoặc chọn "Tất cả".</p>' +
            '<div class="btn-row" style="margin-top:10px"><button type="button" class="pill-btn pri" id="btn-nho-reset-filter">Hiện tất cả thẻ</button></div>' +
            '</section>';
        } else if (!cur) {
          stageHTML =
            '<section class="panel nho-done-card" style="margin-top:14px">' +
            '<div style="font-size:36px" aria-hidden="true">🎉</div>' +
            '<h2 class="page-title" style="margin-top:6px">Xong 1 vòng ' + doneCount + ' thẻ!</h2>' +
            '<p class="muted">Đã thuộc tổng cộng ' + masteredX + '/' + totalY + ' công thức (đạt mốc 3 ngày khác nhau).</p>' +
            '<div class="btn-row" style="margin-top:12px;justify-content:center">' +
            '<button type="button" class="pill-btn pri" id="btn-nho-replay">🔁 Ôn lại vòng mới</button>' +
            '<a class="pill-btn" href="#home">← Về Bản đồ</a>' +
            '</div>' +
            '</section>';
        } else {
          var info = STORE.getNhoCard(cur.cardId);
          var isMastered = STORE.isNhoMastered(cur.cardId);
          var daysDone = info.dates.length;
          var isThuoc = cur.muc === 'thuoc';

          var frontHTML =
            '<div class="nho-card-top">' +
            '<div class="btn-row" style="gap:6px">' +
            '<span class="dh-muc-badge ' + (isThuoc ? 'is-thuoc' : 'is-hieu') + '">' + (isThuoc ? 'THUỘC' : 'HIỂU') + '</span>' +
            '<a class="badge real" href="#' + RENDER.esc(cur.tid) + '" style="text-decoration:none">#' + cur.so + ' · ' + RENDER.esc(cur.ten) + '</a>' +
            '</div>' +
            '<span class="badge ' + (isMastered ? 'ok' : '') + '">' + (isMastered ? '✓ Đã thuộc (' + daysDone + ' ngày)' : 'Nhớ ' + daysDone + '/3 ngày') + '</span>' +
            '</div>' +
            '<div class="nho-queue-meta muted">Còn ' + queue.length + ' thẻ trong lượt này' + (doneCount ? ' · đã lật ' + doneCount + ' thẻ' : '') + '</div>' +
            '<div class="nho-front-box">' +
            '<div class="nho-prompt-lbl">🔎 Đề bài cho dấu hiệu này → dùng công thức gì?</div>' +
            '<div class="nho-prompt-text">' + RENDER.rich(cur.khi_nao || ('Công thức chính của dạng #' + cur.so + ': ' + cur.ten)) + '</div>' +
            '</div>';

          var actionFrontHTML = !flipped ? (
            '<div class="nho-action-row">' +
            '<button type="button" class="pill-btn" id="btn-nho-scratch">✍️ Tự viết ra giấy nháp trước khi lật</button>' +
            '<button type="button" class="pill-btn pri nho-flip-btn" id="btn-nho-flip">👆 Lật xem công thức</button>' +
            '</div>'
          ) : '';

          var backHTML = flipped ? (
            '<div class="nho-back-box">' +
            RENDER.renderMathBlock(cur.ct) +
            (cur.doc ? '<div class="dh-nho-line dh-doc"><span class="dh-lbl">Đọc là:</span> <span>' + RENDER.rich(cur.doc) + '</span></div>' : '') +
            (cur.meo_nho ? '<div class="dh-nho-line dh-meo"><span class="dh-lbl">💡 Mẹo nhớ:</span> <span>' + RENDER.rich(cur.meo_nho) + '</span></div>' : '') +
            '<div class="nho-grade-row">' +
            '<button type="button" class="pill-btn nho-btn-forget" id="btn-nho-forget">Quên ✗ <small>(gặp lại sau 3 thẻ)</small></button>' +
            '<button type="button" class="pill-btn nho-btn-remember" id="btn-nho-remember">Nhớ ✓</button>' +
            '</div>' +
            '</div>'
          ) : '';

          stageHTML =
            '<section class="panel nho-stage" style="margin-top:14px">' +
            '<div class="nho-flashcard' + (flipped ? ' is-flipped' : '') + '">' +
            frontHTML +
            actionFrontHTML +
            backHTML +
            '</div>' +
            '</section>';
        }

        var listHTML = '';
        if (filtered.length) {
          listHTML =
            '<section class="panel" style="margin-top:14px">' +
            '<details class="bikip-fold" data-fold-key="nho:list">' +
            '<summary>📋 Danh sách công thức đang lọc (' + filtered.length + ' thẻ) \u25BE</summary>' +
            '<div class="bikip-body">' +
            '<div class="nho-mini-list">' +
            filtered.map(function (c) {
              var d = STORE.getNhoCard(c.cardId).dates.length;
              var mast = d >= 3;
              return (
                '<div class="nho-mini-item">' +
                '<div class="nho-mini-top">' +
                '<div class="btn-row" style="gap:6px">' +
                '<span class="dh-muc-badge ' + (c.muc === 'thuoc' ? 'is-thuoc' : 'is-hieu') + '">' + (c.muc === 'thuoc' ? 'THUỘC' : 'HIỂU') + '</span>' +
                '<a href="#' + RENDER.esc(c.tid) + '" style="font-weight:800;color:var(--acc);text-decoration:none">#' + c.so + ' · ' + RENDER.esc(c.ten) + '</a>' +
                '</div>' +
                '<div class="btn-row" style="gap:6px">' +
                '<span class="badge ' + (mast ? 'ok' : '') + '">' + (mast ? '✓ Thuộc' : d + '/3 ngày') + '</span>' +
                '<button type="button" class="pill-btn" data-nho-jump="' + RENDER.esc(c.cardId) + '">Ôn thẻ này</button>' +
                '</div>' +
                '</div>' +
                RENDER.renderMathBlock(c.ct, 'is-compact') +
                (c.khi_nao ? '<div class="muted" style="font-size:13.5px">🔎 ' + RENDER.rich(c.khi_nao) + '</div>' : '') +
                '</div>'
              );
            }).join('') +
            '</div>' +
            '</div>' +
            '</details>' +
            '</section>';
        }

        container.innerHTML = headerHTML + stageHTML + listHTML;
        RENDER.wireFolds(container);

        if (cur && window.SCRATCH && typeof window.SCRATCH.attach === 'function') {
          window.SCRATCH.attach({
            qid: 'nho:' + cur.cardId,
            topicId: cur.tid,
            phan: cur.phan,
            text: 'Công thức dạng #' + cur.so + ' (' + cur.ten + '):\n' + (cur.khi_nao || '')
          });
        } else if (window.SCRATCH && typeof window.SCRATCH.attach === 'function') {
          window.SCRATCH.attach(null);
        }

        container.querySelectorAll('[data-nho-part]').forEach(function (b) {
          b.onclick = function () {
            partFilter = b.getAttribute('data-nho-part');
            rebuildQueue();
            renderUI();
          };
        });

        var btnThuoc = container.querySelector('#btn-only-thuoc');
        if (btnThuoc) {
          btnThuoc.onclick = function () {
            onlyThuoc = !onlyThuoc;
            rebuildQueue();
            renderUI();
          };
        }

        var btnAdded = container.querySelector('#btn-only-added');
        if (btnAdded) {
          btnAdded.onclick = function () {
            onlyAdded = !onlyAdded;
            rebuildQueue();
            renderUI();
          };
        }

        var btnReset = container.querySelector('#btn-nho-reset-filter');
        if (btnReset) {
          btnReset.onclick = function () {
            partFilter = 'all';
            onlyThuoc = false;
            onlyAdded = false;
            rebuildQueue();
            renderUI();
          };
        }

        var btnReplay = container.querySelector('#btn-nho-replay');
        if (btnReplay) {
          btnReplay.onclick = function () {
            rebuildQueue();
            renderUI();
          };
        }

        var btnFlip = container.querySelector('#btn-nho-flip');
        if (btnFlip) {
          btnFlip.onclick = function () {
            flipped = true;
            renderUI();
          };
        }

        var btnScratch = container.querySelector('#btn-nho-scratch');
        if (btnScratch && cur) {
          btnScratch.onclick = function () {
            if (window.SCRATCH && typeof window.SCRATCH.open === 'function') {
              window.SCRATCH.open({
                qid: 'nho:' + cur.cardId,
                topicId: cur.tid,
                phan: cur.phan,
                text: 'Tự viết lại công thức dạng #' + cur.so + ' (' + cur.ten + '):\n' + (cur.khi_nao || '')
              });
            }
          };
        }

        var btnRemember = container.querySelector('#btn-nho-remember');
        if (btnRemember && cur) {
          btnRemember.onclick = function () {
            STORE.markNhoResult(cur.cardId, true);
            queue.shift();
            doneCount += 1;
            flipped = false;
            if (window.SCRATCH && typeof window.SCRATCH.onAnswered === 'function') {
              try { window.SCRATCH.onAnswered(); } catch (e) {}
            }
            renderUI();
          };
        }

        var btnForget = container.querySelector('#btn-nho-forget');
        if (btnForget && cur) {
          btnForget.onclick = function () {
            STORE.markNhoResult(cur.cardId, false);
            var item = queue.shift();
            var reinsertAt = Math.min(queue.length, 3);
            queue.splice(reinsertAt, 0, item);
            doneCount += 1;
            flipped = false;
            if (window.SCRATCH && typeof window.SCRATCH.onAnswered === 'function') {
              try { window.SCRATCH.onAnswered(); } catch (e) {}
            }
            renderUI();
          };
        }

        container.querySelectorAll('[data-nho-jump]').forEach(function (jb) {
          jb.onclick = function () {
            var id = jb.getAttribute('data-nho-jump');
            rebuildQueue(id);
            renderUI();
            try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
          };
        });
      }

      renderUI();
    });

    return function () {
      destroyed = true;
      if (window.SCRATCH && typeof window.SCRATCH.attach === 'function') {
        try { window.SCRATCH.attach(null); } catch (e) {}
      }
    };
  }

  window.VIEWS.nho = { render: render };
})();
