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
    var playHandle = null;
    var cleanup = function () {
      if (playHandle) {
        playHandle.destroy();
        playHandle = null;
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
            var drillList = active.map(function (m) {
              var raw = qMap[m.qid];
              if (!raw) return null;
              var sh = RENDER.shuffleOptions(raw.lua_chon, raw.dap_an, raw.sai);
              return Object.assign({}, raw, {
                lua_chon: sh.lua_chon,
                dap_an: sh.dap_an,
                sai: sh.sai,
                scratchQid: 'solo:' + raw.qid,
                label: 'Ôn lỗi',
                badgeCls: 'badge bad',
                topic: tMap[raw.tid] || null
              });
            }).filter(Boolean);
            if (!drillList.length) return;
            startDrill(drillList);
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

      function renderDrillSummary(summary) {
        cleanup();
        if (window.SCRATCH && typeof window.SCRATCH.attach === 'function') window.SCRATCH.attach(null);
        container.innerHTML =
          '<div class="panel result-hero">' +
          '<div class="badge ok">Hoàn thành lượt ôn lỗi</div>' +
          '<h1 class="page-title" style="margin-top:8px">Đúng ' + summary.ok + '/' + summary.total + ' câu lỗi</h1>' +
          '<div class="result-kpis">' +
          '<div class="result-kpi"><b>' + summary.ok + '/' + summary.total + '</b><span>Câu vượt lỗi</span></div>' +
          '<div class="result-kpi"><b>' + summary.avgSec.toFixed(1) + 's</b><span>TB/câu</span></div>' +
          '<div class="result-kpi"><b>+' + summary.xp + '</b><span>XP</span></div>' +
          '</div>' +
          '<div class="btn-row" style="margin-top:16px">' +
          '<button type="button" class="pill-btn pri" id="btn-back-solo-sum">Quay lại Sổ lỗi</button>' +
          '<a class="pill-btn" href="#home">Về Trang chủ</a>' +
          '</div></div>';
        container.querySelector('#btn-back-solo-sum').onclick = renderOverview;
      }

      function startDrill(drillList) {
        cleanup();
        playHandle = PLAY.run({
          container: container,
          questions: drillList,
          mode: 'solo',
          paceSec: 192,
          maxHearts: 0,
          askConf: STORE.getAskConf(),
          vmap: vmap,
          onExit: renderOverview,
          onOpenBikip: window.VIEWS.topic && window.VIEWS.topic.openBikipDrawer,
          onFinish: renderDrillSummary
        });
      }

      renderOverview();
    });

    return cleanup;
  }

  window.VIEWS.solo = { render: render };
})();
