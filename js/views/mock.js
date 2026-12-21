(function () {
  window.VIEWS = window.VIEWS || {};

  function isAutomata(q) {
    return /automata/i.test(q.phan || '');
  }

  function pickWeighted(pool, count) {
    var sorted = pool.slice().sort(function (a, b) {
      var wa = (a.co_de_that ? 10 : 0) + (a.so_lan_n || 0) * 2 + (a.kind === 'de' ? 2 : 0);
      var wb = (b.co_de_that ? 10 : 0) + (b.so_lan_n || 0) * 2 + (b.kind === 'de' ? 2 : 0);
      if (wb !== wa) return wb - wa;
      return Math.random() - 0.5;
    });
    // Ensure topic diversity first, then fill up to count
    var picked = [];
    var usedQid = {};
    var usedTid = {};
    sorted.forEach(function (q) {
      if (picked.length < count && !usedTid[q.tid]) {
        picked.push(q);
        usedTid[q.tid] = true;
        usedQid[q.qid] = true;
      }
    });
    if (picked.length < count) {
      RENDER.shuffleArray(sorted).forEach(function (q) {
        if (picked.length < count && !usedQid[q.qid]) {
          picked.push(q);
          usedQid[q.qid] = true;
        }
      });
    }
    return picked;
  }

  function buildMockPaper(bank) {
    var dlPool = bank.filter(function (q) { return !isAutomata(q); });
    var auPool = bank.filter(function (q) { return isAutomata(q); });
    var dl = pickWeighted(dlPool, 15);
    var au = pickWeighted(auPool, 10);
    var combined = dl.concat(au);
    if (combined.length < 25) {
      var used = {};
      combined.forEach(function (q) { used[q.qid] = true; });
      RENDER.shuffleArray(bank).forEach(function (q) {
        if (combined.length < 25 && !used[q.qid]) {
          combined.push(q);
          used[q.qid] = true;
        }
      });
    }
    return RENDER.shuffleArray(combined).slice(0, 25).map(function (q) {
      var sh = RENDER.shuffleOptions(q.lua_chon, q.dap_an);
      return {
        qid: q.qid,
        tid: q.tid,
        so: q.so,
        ten: q.ten,
        phan: q.phan,
        text: q.text,
        cho_them: q.cho_them,
        lua_chon: sh.lua_chon,
        dap_an: sh.dap_an,
        nguon: q.nguon,
        picked: '',
        flagged: false,
        spentSec: 0
      };
    });
  }

  function render(container, ctx) {
    container.setAttribute('data-skin', 'sheet');
    var countdown = null;
    var cleanup = function () {
      if (countdown) {
        countdown.destroy();
        countdown = null;
      }
    };

    container.innerHTML = '<div class="panel">Đang chuẩn bị đề thi thử 25 câu…</div>';

    Promise.all([
      RENDER.loadAllTopics(),
      RENDER.loadVideoMap()
    ]).then(function (res) {
      if (ctx.isCancelled && ctx.isCancelled()) return;
      var allData = res[0];
      var vmap = res[1];

      var hot = (ctx.hotData && ctx.hotData.mode === 'thithu') ? ctx.hotData : null;
      var exam = hot || {
        mode: 'thithu',
        active: false,
        submitted: false,
        startTs: Date.now(),
        lastSwitchTs: Date.now(),
        curIdx: 0,
        questions: [],
        lastResult: null
      };

      function syncHot() {
        STORE.setSessionHot('thithu', exam);
      }

      function recordTimeOnCurrent() {
        if (!exam.active || exam.submitted) return;
        var q = exam.questions[exam.curIdx];
        if (q) {
          var delta = Math.max(0, (Date.now() - exam.lastSwitchTs) / 1000);
          q.spentSec = (q.spentSec || 0) + delta;
        }
        exam.lastSwitchTs = Date.now();
      }

      function submitExam() {
        recordTimeOnCurrent();
        var tRes = countdown ? countdown.stop() : { elapsedSec: (Date.now() - exam.startTs) / 1000 };
        exam.active = false;
        exam.submitted = true;

        var correctCount = 0;
        var byPart = {
          dl: { ok: 0, total: 0 },
          auto: { ok: 0, total: 0 }
        };

        var items = exam.questions.map(function (q) {
          var ok = q.picked === q.dap_an;
          if (ok) correctCount += 1;
          var partKey = isAutomata(q) ? 'auto' : 'dl';
          byPart[partKey].total += 1;
          if (ok) byPart[partKey].ok += 1;

          STORE.recordAttempt({
            qid: q.qid,
            tid: q.tid,
            correct: ok,
            onTime: (q.spentSec || 0) <= 192,
            conf: q.picked ? 'hoi' : 'doan',
            sec: Math.round(q.spentSec || 0)
          });

          return {
            qid: q.qid,
            tid: q.tid,
            so: q.so,
            ten: q.ten,
            phan: q.phan,
            picked: q.picked,
            ans: q.dap_an,
            correct: ok,
            sec: Math.round(q.spentSec || 0),
            cause: ''
          };
        });

        var score = Math.round(correctCount * 0.4 * 10) / 10;
        var record = {
          ts: Date.now(),
          score: score,
          correctCount: correctCount,
          total: exam.questions.length,
          elapsedSec: Math.round(tRes.elapsedSec),
          byPart: byPart,
          items: items,
          actions: []
        };
        STORE.saveMock(record);
        exam.lastResult = record;
        syncHot();
        renderResult(record);
      }

      function renderLobby() {
        cleanup();
        if (window.SCRATCH && typeof window.SCRATCH.attach === 'function') window.SCRATCH.attach(null);
        var history = STORE.getState().mocks || [];
        var html =
          '<div class="panel">' +
          '<div class="badge real">Khuôn đề cuối kỳ CO2011</div>' +
          '<h1 class="page-title" style="margin-top:8px">Thi thử 25 câu · 80 phút</h1>' +
          '<div class="mini-strip">' +
          '<span class="rule-chip">🧮 15 câu Hệ ĐL</span>' +
          '<span class="rule-chip">🤖 10 câu Automata</span>' +
          '<span class="rule-chip">⏱️ 80 phút · Chấm khi nộp</span>' +
          '</div>' +
          '<div class="btn-row" style="margin-top:14px">' +
          '<button type="button" class="pill-btn pri" id="btn-start-mock">Bắt đầu làm bài (80:00) ▶</button>' +
          '</div>' +
          '</div>';

        if (history.length > 0) {
          html += '<div class="panel" style="margin-top:14px"><h2 class="section-title">Lịch sử các lần thi thử</h2>';
          html += history.slice(0, 6).map(function (m, hi) {
            return '<div class="panel-soft" style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
              '<div><b>Điểm ' + m.score.toFixed(1) + '/10</b> (' + m.correctCount + '/' + m.total + ' câu) · ' +
              '<span class="muted">' + new Date(m.ts).toLocaleString('vi-VN') + ' · ' + TIMER.fmtSec(m.elapsedSec) + '</span></div>' +
              '<button type="button" class="pill-btn" data-view-hist="' + hi + '">Xem exam wrapper</button>' +
              '</div>';
          }).join('');
          html += '</div>';
        }

        container.innerHTML = html;
        RENDER.wireFolds(container);
        container.querySelector('#btn-start-mock').onclick = function () {
          exam.questions = buildMockPaper(allData.bank);
          exam.active = true;
          exam.submitted = false;
          exam.startTs = Date.now();
          exam.lastSwitchTs = Date.now();
          exam.curIdx = 0;
          exam.lastResult = null;
          syncHot();
          renderExam();
        };
        container.querySelectorAll('[data-view-hist]').forEach(function (b) {
          b.onclick = function () {
            var rec = history[+b.getAttribute('data-view-hist')];
            if (rec) renderResult(rec);
          };
        });
      }

      function renderExam() {
        cleanup();
        var q = exam.questions[exam.curIdx];
        var answeredCount = exam.questions.filter(function (x) { return !!x.picked; }).length;

        container.innerHTML =
          '<div class="panel timer-stick" style="margin-bottom:14px">' +
          '<div id="mock-bar" class="tbar" style="height:18px;margin-bottom:8px"><i></i></div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
          '<div>' +
          '<span class="badge real">Câu ' + (exam.curIdx + 1) + '/' + exam.questions.length + '</span> ' +
          '<span class="badge">Đã làm ' + answeredCount + '/' + exam.questions.length + '</span>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
          '<div class="panel-soft" style="padding:6px 12px"><b class="timer-num" id="mock-clock">80:00</b> · <span id="mock-pace" class="muted">Đúng nhịp</span></div>' +
          '<button type="button" class="pill-btn bad" id="btn-submit-mock">Nộp bài</button>' +
          '</div>' +
          '</div>' +
          '</div>' +
          '<div class="split-view">' +
          '<div class="panel">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px">' +
          '<span class="badge">' + RENDER.esc(q.phan) + '</span>' +
          '<button type="button" class="pill-btn" id="btn-flag-q" aria-pressed="' + (!!q.flagged) + '">' + (q.flagged ? '⚑ Đã đánh dấu' : '⚐ Đánh dấu xem lại') + '</button>' +
          '</div>' +
          '<div class="q-text">' + RENDER.para(q.text) + '</div>' +
          (q.cho_them ? '<div class="panel-soft prose-limit" style="margin-top:8px">' + RENDER.para(q.cho_them) + '</div>' : '') +
          '<div class="choice-list" id="mock-choices" data-qid="mock:' + exam.startTs + ':' + exam.curIdx + '">' +
          q.lua_chon.map(function (c) {
            var p = RENDER.letter(c);
            return '<button type="button" class="choice-btn' + (q.picked === p[0] ? ' is-picked' : '') + '" data-opt="' + RENDER.esc(p[0]) + '">' +
              '<b>' + RENDER.esc(p[0]) + '</b><span>' + RENDER.rich(p[1]) + '</span></button>';
          }).join('') +
          '</div>' +
          '<div class="btn-row" style="margin-top:14px;justify-content:space-between">' +
          '<button type="button" class="pill-btn" id="btn-mock-prev" ' + (exam.curIdx === 0 ? 'disabled' : '') + '>◀ Câu trước</button>' +
          '<button type="button" class="pill-btn pri" id="btn-mock-next" ' + (exam.curIdx === exam.questions.length - 1 ? 'disabled' : '') + '>Câu tiếp ▶</button>' +
          '</div>' +
          '</div>' +
          '<div class="panel split-right-sticky">' +
          '<h2 class="section-title">Bảng câu hỏi (25 ô)</h2>' +
          '<div class="q-palette" id="mock-palette">' +
          exam.questions.map(function (item, idx) {
            var cls = 'q-cell';
            if (idx === exam.curIdx) cls += ' is-cur';
            else if (item.picked) cls += ' is-done';
            if (item.flagged) cls += ' is-flag';
            return '<button type="button" class="' + cls + '" data-jump="' + idx + '">' + (idx + 1) + '</button>';
          }).join('') +
          '</div>' +
          '<div class="muted" style="margin-top:10px;font-size:13px">Ô xanh: đã chọn đáp án · Viền vàng: đã đánh dấu.</div>' +
          '</div>' +
          '</div>';

        var clockEl = container.querySelector('#mock-clock');
        RENDER.wireFolds(container);
        if (window.SCRATCH && typeof window.SCRATCH.attach === 'function') {
          window.SCRATCH.attach({
            qid: 'mock:' + exam.startTs + ':' + exam.curIdx,
            topicId: q.tid,
            phan: q.phan,
            text: (q.text || '') + (q.cho_them ? '\n\n' + q.cho_them : ''),
            isMock: true
          });
        }
        var paceEl = container.querySelector('#mock-pace');
        var barEl = container.querySelector('#mock-bar');
        countdown = TIMER.createCountdown(4800, exam.startTs, function (t) {
          if (clockEl) {
            clockEl.textContent = t.onTime ? TIMER.fmtSec(Math.ceil(t.remainSec)) : ('+' + TIMER.fmtSec(Math.floor(-t.remainSec)));
            clockEl.style.color = t.onTime ? '' : 'var(--c-bad)';
          }
          if (barEl) {
            barEl.className = 'tbar ' + TIMER.barClass(t.remainSec, 4800);
            barEl.firstChild.style.width = (Math.max(0, Math.min(1, t.remainSec / 4800)) * 100).toFixed(1) + '%';
          }
          if (paceEl) {
            var expectedSec = (exam.curIdx + 1) * 192;
            var diff = Math.round(expectedSec - t.elapsedSec);
            if (diff >= 0) paceEl.textContent = 'Nhanh hơn nhịp ' + TIMER.fmtSec(diff);
            else paceEl.textContent = 'Chậm hơn nhịp ' + TIMER.fmtSec(-diff);
          }
        });

        container.querySelectorAll('#mock-choices [data-opt]').forEach(function (b) {
          b.onclick = function () {
            q.picked = b.getAttribute('data-opt');
            container.querySelectorAll('#mock-choices [data-opt]').forEach(function (x) {
              x.classList.toggle('is-picked', x.getAttribute('data-opt') === q.picked);
            });
            var cell = container.querySelector('#mock-palette [data-jump="' + exam.curIdx + '"]');
            if (cell && exam.curIdx !== +cell.getAttribute('data-jump')) cell.classList.add('is-done');
            var doneNow = exam.questions.filter(function (x) { return !!x.picked; }).length;
            var doneBadge = container.querySelector('.panel .badge:nth-child(2)');
            if (doneBadge) doneBadge.textContent = 'Đã làm ' + doneNow + '/' + exam.questions.length;
            syncHot();
          };
        });

        container.querySelector('#btn-flag-q').onclick = function () {
          q.flagged = !q.flagged;
          syncHot();
          renderExam();
        };

        container.querySelector('#btn-mock-prev').onclick = function () {
          recordTimeOnCurrent();
          exam.curIdx = Math.max(0, exam.curIdx - 1);
          syncHot();
          renderExam();
        };

        container.querySelector('#btn-mock-next').onclick = function () {
          recordTimeOnCurrent();
          exam.curIdx = Math.min(exam.questions.length - 1, exam.curIdx + 1);
          syncHot();
          renderExam();
        };

        container.querySelectorAll('#mock-palette [data-jump]').forEach(function (b) {
          b.onclick = function () {
            recordTimeOnCurrent();
            exam.curIdx = +b.getAttribute('data-jump');
            syncHot();
            renderExam();
          };
        });

        container.querySelector('#btn-submit-mock').onclick = function () {
          var left = exam.questions.filter(function (x) { return !x.picked; }).length;
          RENDER.showModal({
            title: 'Xác nhận nộp bài thi thử',
            bodyHTML: left > 0
              ? '<p>Còn <b>' + left + ' câu</b> chưa chọn đáp án. Bạn muốn nộp bài ngay bây giờ?</p>'
              : '<p>Bạn đã chọn đủ 25/25 câu. Nộp bài để chấm điểm?</p>',
            actions: [
              { label: 'Làm tiếp', cls: '' },
              {
                label: 'Nộp bài ngay',
                cls: 'pri',
                onClick: function (close) {
                  close();
                  submitExam();
                }
              }
            ]
          });
        };
      }

      function renderResult(rec) {
        cleanup();
        if (window.SCRATCH && typeof window.SCRATCH.attach === 'function') window.SCRATCH.attach(null);
        var actionPresets = [
          'Đọc gạch chân từ khóa trước khi đặt công thức',
          'Quá 3 phút không ra hướng → đánh dấu, nhảy câu khác ngay',
          'Ôn lại các dạng vừa sai trong Sổ lỗi và Tờ A4'
        ];
        var wrongItems = (rec.items || []).map(function (it, idx) {
          return Object.assign({ origIdx: idx }, it);
        }).filter(function (it) { return !it.correct; });

        var html =
          '<div class="panel">' +
          '<div class="badge ok">Kết quả thi thử</div>' +
          '<h1 class="page-title" style="margin-top:8px" id="mock-final-score">' + rec.score.toFixed(1) + ' / 10 điểm (' + rec.correctCount + '/' + rec.total + ' câu)</h1>' +
          '<div class="btn-row" style="margin-top:10px">' +
          '<span class="badge real">Hệ động lực: ' + rec.byPart.dl.ok + '/' + rec.byPart.dl.total + '</span>' +
          '<span class="badge real">Automata: ' + rec.byPart.auto.ok + '/' + rec.byPart.auto.total + '</span>' +
          '<span class="badge">Tổng thời gian: ' + TIMER.fmtSec(rec.elapsedSec) + '</span>' +
          '</div>' +
          '<div class="btn-row" style="margin-top:14px">' +
          '<button type="button" class="pill-btn pri" id="btn-new-mock">Làm đề thi thử mới</button>' +
          '<a class="pill-btn" href="#solo">Sang Sổ lỗi</a>' +
          '<a class="pill-btn" href="#home">Về Trang chủ</a>' +
          '</div>' +
          '</div>' +

          '<div class="panel" style="margin-top:14px">' +
          '<h2 class="section-title">Exam Wrapper: rút kinh nghiệm sau thi</h2>' +
          '<div class="panel-soft">' +
          '<div style="font-weight:800;margin-bottom:6px">Chọn 2–3 việc cụ thể làm tốt hơn ở lần sau:</div>' +
          actionPresets.map(function (act, ai) {
            var checked = (rec.actions || []).indexOf(act) >= 0;
            return '<label style="display:flex;align-items:center;gap:8px;min-height:40px;cursor:pointer">' +
              '<input type="checkbox" data-wrap-act="' + ai + '" ' + (checked ? 'checked' : '') + ' style="width:20px;height:20px"> ' +
              '<span>' + RENDER.esc(act) + '</span></label>';
          }).join('') +
          '</div>' +
          (wrongItems.length === 0
            ? '<div class="badge ok" style="margin-top:12px">Không có câu sai nào — xuất sắc!</div>'
            : '<div style="margin-top:12px;font-weight:800">Phân loại nguyên nhân ' + wrongItems.length + ' câu sai:</div>' +
              wrongItems.map(function (it) {
                return '<div class="panel-soft" style="margin-top:8px">' +
                  '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
                  '<b>Câu ' + (it.origIdx + 1) + ' (#' + it.so + ' ' + RENDER.esc(it.ten) + ')</b>' +
                  '<span class="badge bad">Chọn: ' + (it.picked || 'Bỏ trống') + ' · Đúng: ' + it.ans + ' (' + TIMER.fmtSec(it.sec) + ')</span>' +
                  '</div>' +
                  '<div class="btn-row" style="margin-top:8px">' +
                  '<a class="pill-btn" href="#' + RENDER.esc(it.tid) + '">Xem dạng #' + it.so + '</a>' +
                  '</div>' +
                  '<div class="mock-vid-slot" data-vid-tid="' + RENDER.esc(it.tid) + '" style="margin-top:8px"></div>' +
                  '<details class="fold-more" data-fold-key="mock:w:' + it.origIdx + '">' +
                  '<summary id="mock-cause-sum-' + it.origIdx + '">🏷️ Gắn nguyên nhân sai' + (it.cause ? ' (' + RENDER.esc(it.cause) + ')' : '') + ' \u25BE</summary>' +
                  '<div class="fold-body btn-row">' +
                  STORE.CAUSES.map(function (c) {
                    return '<button type="button" class="pill-btn" data-w-idx="' + it.origIdx + '" data-w-cause="' + RENDER.esc(c) + '" aria-pressed="' + (it.cause === c) + '">' + RENDER.esc(c) + '</button>';
                  }).join('') +
                  '</div></details>' +
                  '</div>';
              }).join('')) +
          '</div>' +

          '<div class="panel" style="margin-top:14px">' +
          '<h2 class="section-title">Thời gian &amp; kết quả từng câu</h2>' +
          '<div class="q-palette">' +
          rec.items.map(function (it, idx) {
            return '<a class="q-cell ' + (it.correct ? 'is-done' : '') + '" style="' + (!it.correct ? 'background:color-mix(in srgb,var(--c-bad) 20%,var(--spanel));color:var(--c-bad);' : '') + 'display:flex;flex-direction:column;align-items:center;justify-content:center;text-decoration:none;padding:4px" href="#' + RENDER.esc(it.tid) + '">' +
              '<span>' + (idx + 1) + '</span><small style="font-size:11px">' + TIMER.fmtSec(it.sec) + '</small></a>';
          }).join('') +
          '</div>' +
          '<details class="fold-more" id="mock-all-review" style="margin-top:12px">' +
          '<summary>🎬 Xem lại tất cả ' + (rec.items || []).length + ' câu &amp; video giải \u25BE</summary>' +
          '<div class="fold-body">' +
          (rec.items || []).map(function (it, idx) {
            return '<div class="panel-soft" style="margin-top:8px">' +
              '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center">' +
              '<b>Câu ' + (idx + 1) + ' (#' + it.so + ' ' + RENDER.esc(it.ten) + ')</b>' +
              '<span class="badge ' + (it.correct ? 'ok' : 'bad') + '">' +
              (it.correct ? ('Đúng (' + it.ans + ')') : ('Chọn: ' + (it.picked || 'Bỏ trống') + ' · Đúng: ' + it.ans)) +
              ' · ' + TIMER.fmtSec(it.sec) + '</span>' +
              '</div>' +
              '<div class="btn-row" style="margin-top:8px">' +
              '<a class="pill-btn" href="#' + RENDER.esc(it.tid) + '">Xem dạng #' + it.so + '</a>' +
              '</div>' +
              '<div class="mock-vid-slot" data-vid-tid="' + RENDER.esc(it.tid) + '" style="margin-top:8px"></div>' +
              '</div>';
          }).join('') +
          '</div></details>' +
          '</div>';

        container.innerHTML = html;
        RENDER.wireFolds(container);
        container.querySelectorAll('.mock-vid-slot[data-vid-tid]').forEach(function (slot) {
          RENDER.renderVideoToggle(slot, slot.getAttribute('data-vid-tid'), vmap);
        });

        container.querySelector('#btn-new-mock').onclick = function () {
          exam.active = false;
          exam.submitted = false;
          syncHot();
          renderLobby();
        };

        container.querySelectorAll('[data-wrap-act]').forEach(function (chk) {
          chk.onchange = function () {
            var chosen = [];
            container.querySelectorAll('[data-wrap-act]:checked').forEach(function (c) {
              chosen.push(actionPresets[+c.getAttribute('data-wrap-act')]);
            });
            rec.actions = chosen;
            STORE.updateMockWrapper(rec.ts, null, null, chosen);
          };
        });

        container.querySelectorAll('[data-w-cause]').forEach(function (btn) {
          btn.onclick = function () {
            var idx = +btn.getAttribute('data-w-idx');
            var cause = btn.getAttribute('data-w-cause');
            rec.items[idx].cause = cause;
            STORE.updateMockWrapper(rec.ts, idx, cause, null);
            container.querySelectorAll('[data-w-idx="' + idx + '"]').forEach(function (x) {
              x.setAttribute('aria-pressed', String(x === btn));
            });
            var sumEl = container.querySelector('#mock-cause-sum-' + idx);
            if (sumEl) sumEl.textContent = '🏷️ Gắn nguyên nhân sai (' + cause + ') \u25BE';
          };
        });
      }

      if (exam.active) renderExam();
      else if (exam.submitted && exam.lastResult) renderResult(exam.lastResult);
      else renderLobby();
    });

    return cleanup;
  }

  window.VIEWS.thithu = { render: render };
})();
