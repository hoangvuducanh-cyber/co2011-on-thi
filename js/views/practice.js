(function () {
  window.VIEWS = window.VIEWS || {};

  function isAutomata(q) {
    return /automata/i.test(q.phan || '');
  }

  function buildDeck(allData, topicMap, partFilter, count) {
    var pool = (allData.bank || []).filter(function (q) {
      if (partFilter === 'dl') return !isAutomata(q);
      if (partFilter === 'auto') return isAutomata(q);
      return true;
    });

    var mistakes = STORE.activeMistakes();
    var chacMissIds = {};
    var otherMissIds = {};
    mistakes.forEach(function (m) {
      if (m.conf === 'chac') chacMissIds[m.qid] = true;
      else otherMissIds[m.qid] = true;
    });

    var chacPool = RENDER.shuffleArray(pool.filter(function (q) { return chacMissIds[q.qid]; }));
    var missPool = RENDER.shuffleArray(pool.filter(function (q) { return !chacMissIds[q.qid] && otherMissIds[q.qid]; }));
    var restPool = RENDER.shuffleArray(pool.filter(function (q) { return !chacMissIds[q.qid] && !otherMissIds[q.qid]; }));

    var chosen = chacPool.concat(missPool).concat(restPool).slice(0, count);
    return chosen.map(function (q) {
      var sh = RENDER.shuffleOptions(q.lua_chon, q.dap_an, q.sai);
      return Object.assign({}, q, {
        lua_chon: sh.lua_chon,
        dap_an: sh.dap_an,
        sai: sh.sai,
        scratchQid: 'luyen:' + q.qid,
        label: q.kind === 'de' ? (q.co_de_that ? 'Đề thật' : 'Câu chính') : (q.kind === 'de_khac' ? 'Đề thật khác' : 'Biến thể'),
        badgeCls: (q.co_de_that && q.kind !== 'bien_the') ? 'badge ok' : 'badge',
        topic: topicMap[q.tid] || null
      });
    });
  }

  function render(container, ctx) {
    container.setAttribute('data-skin', 'arcade');
    var playHandle = null;
    var cleanup = function () {
      if (playHandle) {
        playHandle.destroy();
        playHandle = null;
      }
    };

    container.innerHTML = '<div class="panel">Đang nạp ngân hàng câu hỏi…</div>';

    Promise.all([
      RENDER.loadAllTopics(),
      RENDER.loadVideoMap()
    ]).then(function (res) {
      if (ctx.isCancelled && ctx.isCancelled()) return;
      var allData = res[0];
      var vmap = res[1];

      var topicMap = {};
      allData.topics.forEach(function (t) { topicMap[t.id] = t; });

      var hot = (ctx.hotData && ctx.hotData.mode === 'luyen') ? ctx.hotData : null;
      var session = hot || {
        mode: 'luyen',
        started: false,
        part: 'all',
        count: 10,
        paceSec: 192,
        deck: [],
        idx: 0,
        combo: 0,
        xp: 0,
        qStartTs: Date.now(),
        results: []
      };

      function syncHot() {
        STORE.setSessionHot('luyen', session);
      }

      function renderSetup() {
        cleanup();
        if (window.SCRATCH && typeof window.SCRATCH.attach === 'function') window.SCRATCH.attach(null);
        container.innerHTML =
          '<div class="panel">' +
          '<div class="badge real" style="margin-bottom:8px">Chế độ Luyện tốc độ (trộn dạng)</div>' +
          '<h1 class="page-title">Trộn dạng · Đồng hồ riêng từng câu</h1>' +
          '<div class="mini-strip">' +
          '<span class="rule-chip">⚡ Mỗi câu một trang</span>' +
          '<span class="rule-chip">⏱️ Hết giờ tự chấm</span>' +
          '<span class="rule-chip">🔁 Sai lúc "Chắc" quay lại đầu</span>' +
          '</div>' +
          '<div class="panel-soft" style="margin-top:14px">' +
          '<div style="font-weight:800;margin-bottom:8px">1. Chọn phần thi</div>' +
          '<div class="btn-row">' +
          '<button type="button" class="pill-btn" data-part="all" aria-pressed="' + (session.part === 'all') + '">Tất cả (' + allData.bank.length + ' câu)</button>' +
          '<button type="button" class="pill-btn" data-part="dl" aria-pressed="' + (session.part === 'dl') + '">Hệ động lực</button>' +
          '<button type="button" class="pill-btn" data-part="auto" aria-pressed="' + (session.part === 'auto') + '">Automata</button>' +
          '</div>' +
          '<div style="font-weight:800;margin:14px 0 8px">2. Số câu</div>' +
          '<div class="btn-row">' +
          [10, 15, 25].map(function (n) {
            return '<button type="button" class="pill-btn" data-cnt="' + n + '" aria-pressed="' + (session.count === n) + '">' + n + ' câu</button>';
          }).join('') +
          '</div>' +
          '<div style="font-weight:800;margin:14px 0 8px">3. Nhịp đồng hồ mỗi câu</div>' +
          '<div class="btn-row">' +
          [{ s: 120, l: '2:00 (Ép tốc độ)' }, { s: 192, l: '3:12 (Chuẩn thi)' }, { s: 240, l: '4:00 (Thong thả)' }].map(function (p) {
            return '<button type="button" class="pill-btn" data-pace="' + p.s + '" aria-pressed="' + (session.paceSec === p.s) + '">' + p.l + '</button>';
          }).join('') +
          '</div>' +
          '</div>' +
          '<div class="btn-row" style="margin-top:16px">' +
          '<button type="button" class="pill-btn pri" id="btn-start-luyen">Bắt đầu luyện ngay ▶</button>' +
          '</div>' +
          '</div>';

        container.querySelectorAll('[data-part]').forEach(function (b) {
          b.onclick = function () { session.part = b.getAttribute('data-part'); renderSetup(); };
        });
        container.querySelectorAll('[data-cnt]').forEach(function (b) {
          b.onclick = function () { session.count = +b.getAttribute('data-cnt'); renderSetup(); };
        });
        container.querySelectorAll('[data-pace]').forEach(function (b) {
          b.onclick = function () { session.paceSec = +b.getAttribute('data-pace'); renderSetup(); };
        });
        container.querySelector('#btn-start-luyen').onclick = function () {
          session.deck = buildDeck(allData, topicMap, session.part, session.count);
          session.started = true;
          session.idx = 0;
          session.combo = 0;
          session.xp = 0;
          session.qStartTs = Date.now();
          session.results = [];
          startPlay();
        };
        syncHot();
      }

      function renderSummary(summary) {
        cleanup();
        session.started = false;
        syncHot();
        if (window.SCRATCH && typeof window.SCRATCH.attach === 'function') window.SCRATCH.attach(null);
        container.innerHTML =
          '<div class="panel result-hero">' +
          '<div class="badge ok">Hoàn thành lượt luyện tốc độ</div>' +
          '<h1 class="page-title" style="margin-top:8px">Đúng ' + summary.ok + '/' + summary.total + ' câu</h1>' +
          '<div class="result-kpis">' +
          '<div class="result-kpi"><b>' + summary.ok + '/' + summary.total + '</b><span>Câu đúng</span></div>' +
          '<div class="result-kpi"><b>' + summary.avgSec.toFixed(1) + 's</b><span>TB/câu (nhịp ' + TIMER.fmtSec(summary.paceSec) + ')</span></div>' +
          '<div class="result-kpi"><b>+' + summary.xp + '</b><span>XP</span></div>' +
          '</div>' +
          '<div class="btn-row" style="margin-top:16px">' +
          '<button type="button" class="pill-btn pri" id="btn-again-luyen">Luyện lượt mới</button>' +
          '<a class="pill-btn" href="#solo">Xem Sổ lỗi</a>' +
          '<a class="pill-btn" href="#home">Về Trang chủ</a>' +
          '</div></div>';
        container.querySelector('#btn-again-luyen').onclick = function () {
          renderSetup();
        };
      }

      function startPlay() {
        cleanup();
        if (!session.deck || !session.deck.length) {
          renderSetup();
          return;
        }
        // Re-hydrate topic object if restored from JSON hot state
        session.deck.forEach(function (q) {
          if (!q.topic && topicMap[q.tid]) q.topic = topicMap[q.tid];
          if (!q.scratchQid) q.scratchQid = 'luyen:' + q.qid;
        });

        syncHot();
        playHandle = PLAY.run({
          container: container,
          questions: session.deck,
          mode: 'luyen',
          paceSec: session.paceSec || 192,
          maxHearts: 0,
          askConf: STORE.getAskConf(),
          vmap: vmap,
          startIdx: session.idx || 0,
          initialState: {
            combo: session.combo || 0,
            xp: session.xp || 0,
            results: session.results || [],
            qStartTs: session.qStartTs || Date.now()
          },
          onExit: function () {
            session.started = false;
            syncHot();
            renderSetup();
          },
          onQuestionChange: function (newIdx, snap) {
            session.idx = newIdx;
            session.qStartTs = snap.qStartTs;
            session.combo = snap.combo;
            session.xp = snap.xp;
            session.results = snap.results;
            syncHot();
          },
          onAnswer: function (_, snap) {
            session.idx = snap.idx;
            session.combo = snap.combo;
            session.xp = snap.xp;
            session.results = snap.results;
            syncHot();
          },
          onOpenBikip: window.VIEWS.topic && window.VIEWS.topic.openBikipDrawer,
          onFinish: renderSummary
        });
      }

      if (session.started && session.deck && session.deck.length) startPlay();
      else renderSetup();
    });

    return cleanup;
  }

  window.VIEWS.luyen = { render: render };
})();
