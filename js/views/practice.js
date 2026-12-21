(function () {
  window.VIEWS = window.VIEWS || {};

  function isAutomata(q) {
    return /automata/i.test(q.phan || '');
  }

  function buildDeck(allData, partFilter, count) {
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
      var sh = RENDER.shuffleOptions(q.lua_chon, q.dap_an);
      return Object.assign({}, q, { lua_chon: sh.lua_chon, dap_an: sh.dap_an });
    });
  }

  function buildMethodOptions(targetTopic, topics) {
    var samePart = topics.filter(function (t) {
      return t.id !== targetTopic.id && (/automata/i.test(t.phan) === /automata/i.test(targetTopic.phan));
    });
    var others = topics.filter(function (t) { return t.id !== targetTopic.id; });
    var distractors = RENDER.shuffleArray(samePart.length >= 3 ? samePart : others).slice(0, 3);
    var list = [targetTopic].concat(distractors);
    return RENDER.shuffleArray(list).map(function (t) {
      return { id: t.id, label: '#' + t.so + ' · ' + t.ten };
    });
  }

  function render(container, ctx) {
    container.setAttribute('data-skin', 'arcade');
    var activeTimer = null;
    var cleanup = function () {
      if (activeTimer) {
        activeTimer.destroy();
        activeTimer = null;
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
        step1Done: false,
        step1Ok: null,
        step1Picked: '',
        step2Done: false,
        step2Picked: '',
        conf: 'hoi',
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
          '<h1 class="page-title">Nhận diện nhanh → Chọn đáp án</h1>' +
          '<div class="mini-strip">' +
          '<span class="rule-chip">1️⃣ Chọn dạng</span>' +
          '<span class="rule-chip">2️⃣ Tính đáp án</span>' +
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
          session.deck = buildDeck(allData, session.part, session.count);
          session.started = true;
          session.idx = 0;
          session.results = [];
          resetQuestionState();
          renderQuestion();
        };
        syncHot();
      }

      function resetQuestionState() {
        var q = session.deck[session.idx];
        session.step1Done = false;
        session.step1Ok = null;
        session.step1Picked = '';
        session.step2Done = false;
        session.step2Picked = '';
        session.conf = 'hoi';
        session.qStartTs = Date.now();
        session.methodOpts = q ? buildMethodOptions(topicMap[q.tid] || { id: q.tid, so: q.so, ten: q.ten, phan: q.phan }, allData.topics) : [];
      }

      function renderSummary() {
        cleanup();
        if (window.SCRATCH && typeof window.SCRATCH.attach === 'function') window.SCRATCH.attach(null);
        var right = session.results.filter(function (r) { return r.correct; }).length;
        var methodRight = session.results.filter(function (r) { return r.step1Ok; }).length;
        container.innerHTML =
          '<div class="panel">' +
          '<div class="badge ok">Hoàn thành lượt luyện tốc độ</div>' +
          '<h1 class="page-title" style="margin-top:8px">Đúng ' + right + '/' + session.results.length + ' câu</h1>' +
          '<p class="muted">Nhận đúng dạng bài: ' + methodRight + '/' + session.results.length + ' câu.</p>' +
          '<div class="btn-row" style="margin-top:14px">' +
          '<button type="button" class="pill-btn pri" id="btn-again-luyen">Luyện lượt mới</button>' +
          '<a class="pill-btn" href="#solo">Xem Sổ lỗi</a>' +
          '<a class="pill-btn" href="#home">Về Trang chủ</a>' +
          '</div></div>';
        container.querySelector('#btn-again-luyen').onclick = function () {
          session.started = false;
          renderSetup();
        };
        syncHot();
      }

      function renderQuestion() {
        cleanup();
        if (!session.deck.length || session.idx >= session.deck.length) {
          return renderSummary();
        }
        var q = session.deck[session.idx];
        var t = topicMap[q.tid];

        var html =
          '<div class="panel">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
          '<div>' +
          '<span class="badge real">Câu ' + (session.idx + 1) + '/' + session.deck.length + '</span> ' +
          '<span class="badge">' + RENDER.esc(q.phan) + '</span>' +
          '</div>' +
          '<div id="luyen-timer"></div>' +
          '</div>' +
          '<div class="q-text" style="margin-top:12px">' + RENDER.para(q.text) + '</div>' +
          (q.cho_them ? '<div class="panel-soft prose-limit" style="margin-top:8px">' + RENDER.para(q.cho_them) + '</div>' : '') +

          '<div class="panel-soft" style="margin-top:14px" id="step1-box">' +
          '<div style="font-weight:800;margin-bottom:8px">Bước 1: Bài này là dạng nào?</div>' +
          '<div class="choice-list" id="method-choices">' +
          (session.methodOpts || []).map(function (m, mi) {
            var cls = 'choice-btn';
            if (session.step1Done) {
              if (m.id === q.tid) cls += ' is-correct';
              else if (m.id === session.step1Picked) cls += ' is-wrong';
            }
            return '<button type="button" class="' + cls + '" data-mid="' + RENDER.esc(m.id) + '" ' + (session.step1Done ? 'disabled' : '') + '>' +
              '<b>' + (mi + 1) + '</b><span>' + RENDER.esc(m.label) + '</span></button>';
          }).join('') +
          '</div>' +
          (session.step1Done ? '<div style="margin-top:8px"><span class="badge ' + (session.step1Ok ? 'ok' : 'bad') + '">' + (session.step1Ok ? 'Đúng dạng bài!' : 'Nhầm dạng · Đây là #' + q.so + ' ' + RENDER.esc(q.ten)) + '</span></div>' : '') +
          '</div>' +

          '<div class="panel-soft" style="margin-top:14px" id="step2-box"' + (session.step1Done ? '' : ' hidden') + '>' +
          '<div style="font-weight:800;margin-bottom:8px">Bước 2: Chọn đáp án</div>' +
          '<div class="choice-list" id="ans-choices" data-qid="luyen:' + RENDER.esc(q.qid) + '">' +
          q.lua_chon.map(function (c) {
            var p = RENDER.letter(c);
            return '<button type="button" class="choice-btn" data-opt="' + RENDER.esc(p[0]) + '">' +
              '<b>' + RENDER.esc(p[0]) + '</b><span>' + RENDER.rich(p[1]) + '</span></button>';
          }).join('') +
          '</div>' +
          '<div class="conf-row" id="luyen-conf">' +
          '<span class="muted">Độ chắc:</span>' +
          '<button type="button" class="pill-btn" data-conf="chac" aria-pressed="' + (session.conf === 'chac') + '">Chắc</button>' +
          '<button type="button" class="pill-btn" data-conf="hoi" aria-pressed="' + (session.conf === 'hoi') + '">Hơi chắc</button>' +
          '<button type="button" class="pill-btn" data-conf="doan" aria-pressed="' + (session.conf === 'doan') + '">Đoán</button>' +
          '</div>' +
          '</div>' +

          '<div id="luyen-feedback" style="margin-top:12px"></div>' +
          '<div class="btn-row" style="margin-top:14px;justify-content:space-between">' +
          '<button type="button" class="pill-btn" id="btn-quit-luyen">Đổi cấu hình</button>' +
          '<button type="button" class="pill-btn pri" id="btn-next-luyen" hidden>Câu tiếp theo ▶</button>' +
          '</div>' +
          '</div>';

        container.innerHTML = html;
        RENDER.wireFolds(container);

        if (window.SCRATCH && typeof window.SCRATCH.attach === 'function') {
          window.SCRATCH.attach({
            qid: 'luyen:' + q.qid,
            topicId: q.tid,
            phan: q.phan,
            text: (q.text || '') + (q.cho_them ? '\n\n' + q.cho_them : '')
          });
        }

        activeTimer = TIMER.createRingTimer(container.querySelector('#luyen-timer'), session.paceSec, session.qStartTs, {
          label: 'Nhịp ' + TIMER.fmtSec(session.paceSec)
        });

        container.querySelector('#btn-quit-luyen').onclick = function () {
          session.started = false;
          renderSetup();
        };

        container.querySelectorAll('#method-choices [data-mid]').forEach(function (btn) {
          btn.onclick = function () {
            if (session.step1Done) return;
            session.step1Done = true;
            session.step1Picked = btn.getAttribute('data-mid');
            session.step1Ok = session.step1Picked === q.tid;
            container.querySelectorAll('#method-choices [data-mid]').forEach(function (b) {
              var id = b.getAttribute('data-mid');
              b.disabled = true;
              if (id === q.tid) b.classList.add('is-correct');
              else if (id === session.step1Picked && !session.step1Ok) b.classList.add('is-wrong');
            });
            var s2 = container.querySelector('#step2-box');
            if (s2) s2.removeAttribute('hidden');
            syncHot();
          };
        });

        container.querySelectorAll('#luyen-conf [data-conf]').forEach(function (cb) {
          cb.onclick = function () {
            session.conf = cb.getAttribute('data-conf');
            container.querySelectorAll('#luyen-conf [data-conf]').forEach(function (x) {
              x.setAttribute('aria-pressed', String(x === cb));
            });
            syncHot();
          };
        });

        container.querySelectorAll('#ans-choices [data-opt]').forEach(function (btn) {
          btn.onclick = function () {
            if (session.step2Done) return;
            session.step2Done = true;
            session.step2Picked = btn.getAttribute('data-opt');
            var tRes = activeTimer ? activeTimer.stop() : { elapsedSec: 0, onTime: true };
            var ok = session.step2Picked === q.dap_an;
            var rec = STORE.recordAttempt({
              qid: q.qid,
              tid: q.tid,
              correct: ok,
              onTime: tRes.onTime,
              conf: session.conf,
              sec: tRes.elapsedSec
            });
            session.results.push({ qid: q.qid, tid: q.tid, correct: ok, step1Ok: session.step1Ok });

            container.querySelectorAll('#ans-choices [data-opt]').forEach(function (x) {
              var o = x.getAttribute('data-opt');
              if (o === q.dap_an) x.classList.add('is-correct');
              else if (o === session.step2Picked && !ok) x.classList.add('is-wrong');
            });

            var fb = container.querySelector('#luyen-feedback');
            var steps = (q.loi_giai && q.loi_giai.length) ? q.loi_giai : (t && t.buoc ? t.buoc.map(function (b) { return b.y; }) : []);
            var expHTML =
              '<div class="panel-soft" style="margin-top:8px">' +
              (steps.length
                ? '<div style="font-weight:800;margin-bottom:4px">Lời giải từng bước:</div>' +
                  RENDER.stepStrip(steps, { keyPrefix: 'luyen:lg:' + q.qid })
                : '') +
              '<div class="luyen-vid-slot" style="margin-top:8px"></div>' +
              '<div class="btn-row" style="margin-top:8px"><a class="pill-btn pri" href="#' + RENDER.esc(q.tid) + '">Xem lời giải dạng này (#' + q.so + ')</a></div>' +
              (!ok
                ? '<div style="font-weight:800;margin:10px 0 6px">Chọn nguyên nhân sai:</div>' +
                  '<div class="btn-row" id="luyen-causes">' +
                  STORE.CAUSES.map(function (c) {
                    return '<button type="button" class="pill-btn" data-cause="' + RENDER.esc(c) + '">' + RENDER.esc(c) + '</button>';
                  }).join('') +
                  '</div>'
                : '') +
              '</div>';
            fb.innerHTML =
              '<div class="badge ' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'Chính xác!' : 'Sai · Đáp án đúng: ' + RENDER.esc(q.dap_an)) + '</div> ' +
              '<span class="badge">' + TIMER.fmtSec(tRes.elapsedSec) + '</span>' + expHTML;
            RENDER.wireFolds(fb);
            RENDER.renderVideoToggle(fb.querySelector('.luyen-vid-slot'), q.tid, vmap);

            var causesBox = fb.querySelector('#luyen-causes');
            if (causesBox) {
              causesBox.addEventListener('click', function (e) {
                var cb = e.target.closest('[data-cause]');
                if (!cb) return;
                STORE.setAttemptCause(rec.ts, cb.getAttribute('data-cause'));
                causesBox.querySelectorAll('[data-cause]').forEach(function (x) {
                  x.setAttribute('aria-pressed', String(x === cb));
                });
              });
            }

            var nx = container.querySelector('#btn-next-luyen');
            if (nx) nx.removeAttribute('hidden');
            if (window.SCRATCH && typeof window.SCRATCH.onAnswered === 'function') {
              window.SCRATCH.onAnswered();
            }
            syncHot();
          };
        });

        var nxBtn = container.querySelector('#btn-next-luyen');
        if (nxBtn) {
          nxBtn.onclick = function () {
            session.idx += 1;
            if (session.idx >= session.deck.length) renderSummary();
            else {
              resetQuestionState();
              renderQuestion();
            }
          };
        }

        syncHot();
      }

      if (session.started && session.deck && session.deck.length) renderQuestion();
      else renderSetup();
    });

    return cleanup;
  }

  window.VIEWS.luyen = { render: render };
})();
