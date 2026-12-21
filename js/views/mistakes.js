(function () {
  window.VIEWS = window.VIEWS || {};

  function renderBars(entries, totalMax, barCls) {
    if (!entries.length) return '<div class="muted">Chưa có dữ liệu ghi nhận.</div>';
    return entries.map(function (e) {
      var pct = totalMax ? Math.round((e.count * 100) / totalMax) : 0;
      return '<div class="bar-stat">' +
        '<div class="bar-stat-head"><span>' + RENDER.esc(e.label) + '</span><span>' + e.count + ' lỗi</span></div>' +
        '<div class="bar-track"><div class="bar-fill ' + (barCls || '') + '" style="width:' + pct + '%"></div></div>' +
        '</div>';
    }).join('');
  }

  function render(container, ctx) {
    container.setAttribute('data-skin', 'card');
    var activeTimer = null;
    var cleanup = function () {
      if (activeTimer) {
        activeTimer.destroy();
        activeTimer = null;
      }
    };

    container.innerHTML = '<div class="panel">Đang tổng hợp Sổ lỗi…</div>';

    Promise.all([
      RENDER.loadAllTopics(),
      RENDER.loadVideoMap()
    ]).then(function (res) {
      if (ctx.isCancelled && ctx.isCancelled()) return;
      var allData = res[0];
      var vmap = res[1];

      var qMap = {};
      allData.bank.forEach(function (q) { qMap[q.qid] = q; });
      var tMap = {};
      allData.topics.forEach(function (t) { tMap[t.id] = t; });

      var drill = { active: false, list: [], idx: 0, conf: 'hoi', answered: false, qStartTs: Date.now() };

      function renderOverview() {
        cleanup();
        if (window.SCRATCH && typeof window.SCRATCH.attach === 'function') window.SCRATCH.attach(null);
        var st = STORE.getState();
        var active = STORE.activeMistakes();
        var cal = STORE.calibration();
        var misses = st.attempts.filter(function (a) { return !a.correct; });

        var byCause = {};
        misses.forEach(function (m) {
          var c = m.cause || 'Chưa gắn nguyên nhân';
          byCause[c] = (byCause[c] || 0) + 1;
        });
        var causeList = Object.keys(byCause).map(function (k) { return { label: k, count: byCause[k] }; })
          .sort(function (a, b) { return b.count - a.count; });

        var byTopic = {};
        misses.forEach(function (m) {
          var t = tMap[m.tid];
          var label = t ? ('#' + t.so + ' · ' + t.ten) : m.tid;
          byTopic[label] = (byTopic[label] || 0) + 1;
        });
        var topicList = Object.keys(byTopic).map(function (k) { return { label: k, count: byTopic[k] }; })
          .sort(function (a, b) { return b.count - a.count; }).slice(0, 8);

        var maxC = causeList.length ? causeList[0].count : 1;
        var maxT = topicList.length ? topicList[0].count : 1;

        var html =
          '<div class="panel">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
          '<div>' +
          '<div class="badge bad">Sổ lỗi &amp; Hiệu chỉnh tự tin</div>' +
          '<h1 class="page-title" style="margin-top:6px">Đang tồn ' + active.length + ' câu cần ôn lại</h1>' +
          '<div class="mini-strip">' +
          '<span class="rule-chip">✓ Đúng 2 phiên → xóa</span>' +
          '<span class="rule-chip">🔥 Sai lúc "Chắc" → ưu tiên đầu</span>' +
          '</div>' +
          '</div>' +
          '<button type="button" class="pill-btn pri" id="btn-start-drill" ' + (active.length ? '' : 'disabled') + '>Ôn lỗi ngay (' + active.length + ' câu) ▶</button>' +
          '</div>' +
          '</div>' +

          '<div class="panel" style="margin-top:14px">' +
          '<h2 class="section-title">Thanh hiệu chỉnh tự tin</h2>' +
          '<div class="bar-stat">' +
          '<div class="bar-stat-head"><span>Tỷ lệ "Chắc" mà làm đúng thật</span><span>' + (cal.totalChac ? (cal.rightChac + '/' + cal.totalChac + ' (' + cal.pct + '%)') : 'Chưa có lượt chọn "Chắc"') + '</span></div>' +
          '<div class="bar-track"><div class="bar-fill ok" style="width:' + cal.pct + '%"></div></div>' +
          '</div>' +
          '</div>' +

          '<div class="split-view" style="margin-top:14px">' +
          '<div class="panel"><h2 class="section-title">Theo nguyên nhân sai</h2>' + renderBars(causeList, maxC, 'bad') + '</div>' +
          '<div class="panel"><h2 class="section-title">Theo dạng bài</h2>' + renderBars(topicList, maxT, '') + '</div>' +
          '</div>' +

          '<div class="panel" style="margin-top:14px">' +
          '<h2 class="section-title" style="margin-bottom:4px">Sao lưu &amp; khôi phục tiến độ</h2>' +
          '<details class="fold-more" data-fold-key="solo:backup">' +
          '<summary>💾 Mở sao lưu / khôi phục mã (tránh mất khi đổi máy) \u25BE</summary>' +
          '<div class="fold-body" style="margin-top:8px">' +
          '<div class="btn-row">' +
          '<button type="button" class="pill-btn pri" id="btn-copy-backup">Copy mã sao lưu</button>' +
          '<span class="badge" id="backup-status" hidden></span>' +
          '</div>' +
          '<textarea id="txt-restore" rows="3" placeholder="Dán mã sao lưu vào đây để khôi phục…" style="width:100%;margin-top:10px"></textarea>' +
          '<div class="btn-row" style="margin-top:8px">' +
          '<button type="button" class="pill-btn" id="btn-do-restore">Khôi phục tiến độ</button>' +
          '</div>' +
          '</div>' +
          '</details>' +
          '</div>';

        container.innerHTML = html;
        RENDER.wireFolds(container);

        var btnDrill = container.querySelector('#btn-start-drill');
        if (btnDrill) {
          btnDrill.onclick = function () {
            drill.list = active.map(function (m) { return qMap[m.qid]; }).filter(Boolean);
            drill.idx = 0;
            drill.active = true;
            drill.answered = false;
            drill.conf = 'hoi';
            drill.qStartTs = Date.now();
            renderDrill();
          };
        }

        var btnCopy = container.querySelector('#btn-copy-backup');
        var statusEl = container.querySelector('#backup-status');
        if (btnCopy) {
          btnCopy.onclick = function () {
            var code = STORE.exportCode();
            var txt = container.querySelector('#txt-restore');
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(code).then(function () {
                statusEl.hidden = false;
                statusEl.className = 'badge ok';
                statusEl.textContent = 'Đã copy mã sao lưu (' + code.length + ' ký tự)';
              }).catch(function () {
                if (txt) txt.value = code;
                statusEl.hidden = false;
                statusEl.className = 'badge warn';
                statusEl.textContent = 'Trình duyệt chặn clipboard: mã đã hiện ở ô dưới, hãy copy thủ công.';
              });
            } else {
              if (txt) txt.value = code;
              statusEl.hidden = false;
              statusEl.className = 'badge warn';
              statusEl.textContent = 'Mã đã hiện ở ô dưới.';
            }
          };
        }

        var btnRestore = container.querySelector('#btn-do-restore');
        if (btnRestore) {
          btnRestore.onclick = function () {
            var txt = container.querySelector('#txt-restore');
            try {
              STORE.importCode(txt ? txt.value : '');
              statusEl.hidden = false;
              statusEl.className = 'badge ok';
              statusEl.textContent = 'Khôi phục thành công!';
              renderOverview();
            } catch (e) {
              statusEl.hidden = false;
              statusEl.className = 'badge bad';
              statusEl.textContent = 'Lỗi: ' + e.message;
            }
          };
        }
      }

      function renderDrill() {
        cleanup();
        if (!drill.list.length || drill.idx >= drill.list.length) {
          drill.active = false;
          return renderOverview();
        }
        var raw = drill.list[drill.idx];
        var sh = RENDER.shuffleOptions(raw.lua_chon, raw.dap_an);
        var q = Object.assign({}, raw, { lua_chon: sh.lua_chon, dap_an: sh.dap_an });
        drill.answered = false;
        drill.qStartTs = Date.now();

        container.innerHTML =
          '<div class="panel">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
          '<span class="badge bad">Ôn lỗi câu ' + (drill.idx + 1) + '/' + drill.list.length + ' · #' + q.so + ' ' + RENDER.esc(q.ten) + '</span>' +
          '<div id="drill-timer"></div>' +
          '</div>' +
          '<div class="q-text" style="margin-top:12px">' + RENDER.para(q.text) + '</div>' +
          (q.cho_them ? '<div class="panel-soft prose-limit" style="margin-top:8px">' + RENDER.para(q.cho_them) + '</div>' : '') +
          '<div class="choice-list" id="drill-choices" data-qid="solo:' + RENDER.esc(q.qid) + '">' +
          q.lua_chon.map(function (c) {
            var p = RENDER.letter(c);
            return '<button type="button" class="choice-btn" data-opt="' + RENDER.esc(p[0]) + '">' +
              '<b>' + RENDER.esc(p[0]) + '</b><span>' + RENDER.rich(p[1]) + '</span></button>';
          }).join('') +
          '</div>' +
          '<div class="conf-row" id="drill-conf">' +
          '<span class="muted">Độ chắc:</span>' +
          '<button type="button" class="pill-btn" data-conf="chac" aria-pressed="false">Chắc</button>' +
          '<button type="button" class="pill-btn" data-conf="hoi" aria-pressed="true">Hơi chắc</button>' +
          '<button type="button" class="pill-btn" data-conf="doan" aria-pressed="false">Đoán</button>' +
          '</div>' +
          '<div id="drill-fb" style="margin-top:12px"></div>' +
          '<div class="btn-row" style="margin-top:14px;justify-content:space-between">' +
          '<button type="button" class="pill-btn" id="btn-back-solo">Quay lại Sổ lỗi</button>' +
          '<button type="button" class="pill-btn pri" id="btn-next-drill" hidden>Câu lỗi tiếp ▶</button>' +
          '</div>' +
          '</div>';

        RENDER.wireFolds(container);
        if (window.SCRATCH && typeof window.SCRATCH.attach === 'function') {
          window.SCRATCH.attach({
            qid: 'solo:' + q.qid,
            topicId: q.tid,
            phan: q.phan,
            text: q.text || ''
          });
        }
        activeTimer = TIMER.createRingTimer(container.querySelector('#drill-timer'), 192, drill.qStartTs, { label: 'Nhịp 3:12' });

        container.querySelector('#btn-back-solo').onclick = function () {
          drill.active = false;
          renderOverview();
        };
        container.querySelectorAll('#drill-conf [data-conf]').forEach(function (cb) {
          cb.onclick = function () {
            drill.conf = cb.getAttribute('data-conf');
            container.querySelectorAll('#drill-conf [data-conf]').forEach(function (x) {
              x.setAttribute('aria-pressed', String(x === cb));
            });
          };
        });
        container.querySelectorAll('#drill-choices [data-opt]').forEach(function (b) {
          b.onclick = function () {
            if (drill.answered) return;
            drill.answered = true;
            var opt = b.getAttribute('data-opt');
            var tRes = activeTimer.stop();
            var ok = opt === q.dap_an;
            STORE.recordAttempt({
              qid: q.qid,
              tid: q.tid,
              correct: ok,
              onTime: tRes.onTime,
              conf: drill.conf,
              sec: tRes.elapsedSec
            });
            container.querySelectorAll('#drill-choices [data-opt]').forEach(function (x) {
              var o = x.getAttribute('data-opt');
              if (o === q.dap_an) x.classList.add('is-correct');
              else if (o === opt && !ok) x.classList.add('is-wrong');
            });
            var fb = container.querySelector('#drill-fb');
            var t = tMap[q.tid];
            var steps = (q.loi_giai && q.loi_giai.length) ? q.loi_giai : (t && t.buoc ? t.buoc.map(function (b) { return b.y; }) : []);
            fb.innerHTML =
              '<div class="badge ' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'Đúng! Đã cộng 1 lần vượt lỗi cho phiên này.' : 'Vẫn nhầm · Đáp án ' + RENDER.esc(q.dap_an)) + '</div> ' +
              '<span class="badge">' + TIMER.fmtSec(tRes.elapsedSec) + '</span>' +
              '<div class="panel-soft" style="margin-top:8px">' +
              (steps.length
                ? '<div style="font-weight:800;margin-bottom:4px">Lời giải từng bước:</div>' +
                  RENDER.stepStrip(steps, { keyPrefix: 'solo:lg:' + q.qid })
                : '') +
              '<div class="solo-vid-slot" style="margin-top:8px"></div>' +
              '<div class="btn-row" style="margin-top:8px"><a class="pill-btn" href="#' + RENDER.esc(q.tid) + '">Xem lại dạng #' + q.so + '</a></div>' +
              '</div>';
            RENDER.wireFolds(fb);
            RENDER.renderVideoToggle(fb.querySelector('.solo-vid-slot'), q.tid, vmap);
            container.querySelector('#btn-next-drill').removeAttribute('hidden');
            if (window.SCRATCH && typeof window.SCRATCH.onAnswered === 'function') {
              window.SCRATCH.onAnswered();
            }
          };
        });
        container.querySelector('#btn-next-drill').onclick = function () {
          drill.idx += 1;
          renderDrill();
        };
      }

      renderOverview();
    });

    return cleanup;
  }

  window.VIEWS.solo = { render: render };
})();
