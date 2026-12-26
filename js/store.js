(function () {
  var STORAGE_KEY = 'co2011_c_v1';

  var CAUSES = [
    'Quên công thức',
    'Tính nhầm',
    'Đọc sai đề',
    'Chưa hiểu',
    'Không kịp giờ'
  ];

  function todayStr() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function defaultState() {
    return {
      examDate: '2026-12-28T08:00',
      capNhat: 0,
      theme: '',
      lastTopic: 't08',
      a4Pinned: [],
      attempts: [],
      skipped: {},
      mocks: [],
      stars: {},
      xp: 0,
      nac: {},
      plan: null,
      goc: {},
      chep: {},
      thi: null,
      on: {},
      nho: {
        cards: {},
        added: {}
      },
      session: {
        route: 'home',
        hotData: {}
      }
    };
  }

  function loadState() {
    var base = defaultState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          Object.keys(base).forEach(function (k) {
            if (parsed[k] !== undefined) base[k] = parsed[k];
          });
        }
      }
    } catch (e) {}
    if (!base.nac || typeof base.nac !== 'object') base.nac = {};
    if (!base.goc || typeof base.goc !== 'object') base.goc = {};
    if (!base.nho || typeof base.nho !== 'object') base.nho = { cards: {}, added: {} };
    if (!base.on || typeof base.on !== 'object') base.on = {};
    ['vet', 'ly', 'bay', 'quet', 'ngay'].forEach(function (k) { if (!base.on[k] || typeof base.on[k] !== 'object') base.on[k] = {}; }); // học vẹt, lý thuyết, bẫy, quét dạng, việc xong trong ngày
    if (!base.nho.cards || typeof base.nho.cards !== 'object') base.nho.cards = {};
    if (!base.nho.added || typeof base.nho.added !== 'object') base.nho.added = {};
    return base;
  }

  var state = loadState(), gocCap = state.capNhat || 0, daCo = state.attempts.length > 0 || Object.keys(state.nac).length > 0 || Object.keys(state.on.vet).length > 0;
  var currentSessionId = 's_' + Date.now();

  function save() {
    state.capNhat = Date.now();
    if (window.LUU) LUU.hen();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  // gộp bản trong kho của artifact với bản trên máy; lượt làm luôn lấy cả hai bên
  function gop(xa, lam) {
    var truoc = JSON.stringify(state), co = {};
    state.attempts.forEach(function (a) { co[a.ts + a.qid] = 1; });
    lam.forEach(function (a) { if (!co[a.ts + a.qid]) { co[a.ts + a.qid] = 1; state.attempts.push(a); } });
    state.attempts.sort(function (a, b) { return a.ts - b.ts; });
    if (xa) {
      var xaMoi = !daCo || (xa.capNhat || 0) > gocCap, may = state;
      var hop = function (a, b) { return Object.assign({}, a || {}, b || {}); }; // b đè a
      var cu = xaMoi ? may : xa, moi = xaMoi ? xa : may;
      state.nac = hop(cu.nac, moi.nac); Object.keys(state.nac).forEach(function (k) { state.nac[k] = hop((cu.nac || {})[k], (moi.nac || {})[k]); });
      state.goc = hop(cu.goc, moi.goc); state.chep = hop(cu.chep, moi.chep); state.stars = hop(cu.stars, moi.stars);
      var on = {}; Object.keys(hop(cu.on, moi.on)).forEach(function (k) { var a = (cu.on || {})[k], b = (moi.on || {})[k]; on[k] = a && b && typeof a === 'object' && typeof b === 'object' ? hop(a, b) : b !== undefined ? b : a; });
      state.on = on;
      state.nho = { cards: hop((cu.nho || {}).cards, (moi.nho || {}).cards), added: hop((cu.nho || {}).added, (moi.nho || {}).added) };
      state.xp = Math.max(may.xp || 0, xa.xp || 0);
      var m = {}; (xa.mocks || []).concat(may.mocks || []).forEach(function (x) { m[x.ts] = x; });
      state.mocks = Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.ts - a.ts; }).slice(0, 20);
      if (xaMoi) ['examDate', 'theme', 'lastTopic', 'a4Pinned', 'skipped', 'plan'].forEach(function (k) { if (xa[k] !== undefined) state[k] = xa[k]; });
      if (!state.thi && xaMoi && xa.thi) state.thi = xa.thi;
    }
    ensureNho();
    var doi = JSON.stringify(state) !== truoc;
    if (doi) save();
    return doi;
  }

  function replaceFromHot(hotState) {
    if (!hotState || typeof hotState !== 'object') return;
    if (hotState.session && typeof hotState.session === 'object') {
      state.session = hotState.session;
    }
    if (hotState.route) {
      state.session = state.session || {};
      state.session.route = hotState.route;
    }
    if (hotState.hotData && typeof hotState.hotData === 'object') {
      state.session = state.session || {};
      state.session.hotData = hotState.hotData;
    }
    save();
  }

  function recordAttempt(rec) {
    var entry = {
      qid: String(rec.qid || ''),
      tid: String(rec.tid || ''),
      correct: !!rec.correct,
      onTime: rec.onTime !== false,
      conf: rec.conf || 'hoi',
      cause: rec.cause || '',
      date: rec.date || todayStr(),
      sessionId: rec.sessionId || currentSessionId,
      ts: rec.ts || Date.now(),
      sec: typeof rec.sec === 'number' ? Math.round(rec.sec) : 0
    };
    state.attempts.push(entry);
    if (state.skipped && entry.tid) {
      delete state.skipped[entry.tid];
    }
    save();
    return entry;
  }

  function setAttemptCause(ts, cause) {
    for (var i = state.attempts.length - 1; i >= 0; i--) {
      if (state.attempts[i].ts === ts) {
        state.attempts[i].cause = cause;
        save();
        return true;
      }
    }
    return false;
  }

  function markSkipped(tid) {
    if (!tid) return;
    state.skipped = state.skipped || {};
    state.skipped[tid] = true;
    save();
  }

  function topicStatus(tid) {
    var list = state.attempts.filter(function (a) { return a.tid === tid; });
    if (!list.length) return 'chua';
    var okDates = {};
    var okCount = 0;
    list.forEach(function (a) {
      if (a.correct && a.onTime) {
        okCount += 1;
        okDates[a.date] = true;
      }
    });
    if (okCount >= 2 && Object.keys(okDates).length >= 2) return 'vung';
    return 'lunglay';
  }

  function activeMistakes() {
    var byQ = {};
    state.attempts.forEach(function (a) {
      if (!a.qid) return;
      if (!byQ[a.qid]) byQ[a.qid] = [];
      byQ[a.qid].push(a);
    });
    var res = [];
    Object.keys(byQ).forEach(function (qid) {
      var list = byQ[qid].slice().sort(function (x, y) { return x.ts - y.ts; });
      var lastMissIdx = -1;
      for (var i = list.length - 1; i >= 0; i--) {
        if (!list[i].correct) {
          lastMissIdx = i;
          break;
        }
      }
      if (lastMissIdx < 0) return;
      var after = list.slice(lastMissIdx + 1);
      var okSessions = {};
      var okCount = 0;
      after.forEach(function (a) {
        if (a.correct) {
          okCount += 1;
          okSessions[a.sessionId] = true;
        }
      });
      if (okCount >= 2 && Object.keys(okSessions).length >= 2) return;
      var miss = list[lastMissIdx];
      res.push({
        qid: qid,
        tid: miss.tid,
        conf: miss.conf,
        cause: miss.cause,
        ts: miss.ts,
        okAfter: Object.keys(okSessions).length
      });
    });
    res.sort(function (a, b) {
      var pa = a.conf === 'chac' ? 0 : 1;
      var pb = b.conf === 'chac' ? 0 : 1;
      if (pa !== pb) return pa - pb;
      return b.ts - a.ts;
    });
    return res;
  }

  function calibration() {
    var totalChac = 0;
    var rightChac = 0;
    state.attempts.forEach(function (a) {
      if (a.conf === 'chac') {
        totalChac += 1;
        if (a.correct) rightChac += 1;
      }
    });
    return {
      totalChac: totalChac,
      rightChac: rightChac,
      pct: totalChac ? Math.round((rightChac * 100) / totalChac) : 0
    };
  }

  function toggleA4Pin(tid) {
    state.a4Pinned = state.a4Pinned || [];
    var idx = state.a4Pinned.indexOf(tid);
    if (idx >= 0) state.a4Pinned.splice(idx, 1);
    else state.a4Pinned.push(tid);
    save();
    return idx < 0;
  }

  function saveMock(mockRecord) {
    state.mocks = state.mocks || [];
    state.mocks.unshift(mockRecord);
    if (state.mocks.length > 20) state.mocks.length = 20;
    save();
  }

  function updateMockWrapper(ts, itemIndex, cause, actions) {
    var m = (state.mocks || []).find(function (x) { return x.ts === ts; });
    if (!m) return;
    if (typeof itemIndex === 'number' && m.items && m.items[itemIndex]) {
      m.items[itemIndex].cause = cause;
    }
    if (Array.isArray(actions)) {
      m.actions = actions;
    }
    save();
  }

  function getTopicStars(tid) {
    return Number((state.stars && state.stars[tid]) || 0);
  }

  function setTopicStars(tid, n) {
    if (!tid) return 0;
    state.stars = state.stars || {};
    var val = Math.max(Number(state.stars[tid]) || 0, Math.min(3, Math.max(0, Number(n) || 0)));
    state.stars[tid] = val;
    save();
    return val;
  }

  function getXp() {
    return Number(state.xp || 0);
  }

  function addXp(delta) {
    state.xp = (Number(state.xp) || 0) + Math.max(0, Number(delta) || 0);
    save();
    return state.xp;
  }

  // 4 nấc của mỗi dạng: n nghịch, m làm mẫu, d điền bước, v vào ải
  function nac(tid) { return state.nac[tid] || {}; }
  function xongNac(tid, k) {
    state.nac[tid] = state.nac[tid] || {};
    if (!state.nac[tid][k]) state.nac[tid][k] = todayStr();
    save();
  }
  function gocXong(id) { state.goc[id] = 1; save(); }

  function ensureNho() {
    if (!state.nho || typeof state.nho !== 'object') state.nho = { cards: {}, added: {} };
    if (!state.nho.cards || typeof state.nho.cards !== 'object') state.nho.cards = {};
    if (!state.nho.added || typeof state.nho.added !== 'object') state.nho.added = {};
    return state.nho;
  }

  function getNhoCard(cardId) {
    var nho = ensureNho();
    var c = nho.cards[cardId];
    if (!c || typeof c !== 'object') {
      return { dates: [], remembers: 0, forgets: 0, lastTs: 0 };
    }
    return {
      dates: Array.isArray(c.dates) ? c.dates.slice() : [],
      remembers: Number(c.remembers) || 0,
      forgets: Number(c.forgets) || 0,
      lastTs: Number(c.lastTs) || 0
    };
  }

  function isNhoMastered(cardId) {
    var c = getNhoCard(cardId);
    return c.dates.length >= 3;
  }

  function markNhoResult(cardId, remembered) {
    if (!cardId) return null;
    var nho = ensureNho();
    var c = getNhoCard(cardId);
    if (remembered) {
      var td = todayStr();
      if (c.dates.indexOf(td) < 0) c.dates.push(td);
      c.remembers += 1;
    } else {
      c.forgets += 1;
    }
    c.lastTs = Date.now();
    nho.cards[cardId] = c;
    save();
    return c;
  }

  function isNhoAdded(cardId) {
    var nho = ensureNho();
    return !!nho.added[cardId];
  }

  function toggleNhoAdded(cardId) {
    if (!cardId) return false;
    var nho = ensureNho();
    var next = !nho.added[cardId];
    if (next) nho.added[cardId] = true;
    else delete nho.added[cardId];
    save();
    return next;
  }

  function countNhoMastered(cardIds) {
    var count = 0;
    (cardIds || []).forEach(function (id) {
      if (isNhoMastered(id)) count += 1;
    });
    return count;
  }

  function exportCode() {
    var payload = {
      v: 1,
      examDate: state.examDate,
      theme: state.theme,
      a4Pinned: state.a4Pinned,
      attempts: state.attempts,
      skipped: state.skipped,
      mocks: state.mocks,
      stars: state.stars || {},
      xp: Number(state.xp || 0),
      nac: state.nac,
      goc: state.goc,
      chep: state.chep,
      on: state.on,
      plan: state.plan,
      nho: ensureNho()
    };
    var json = JSON.stringify(payload);
    return btoa(unescape(encodeURIComponent(json)));
  }

  function importCode(code) {
    var clean = String(code || '').trim();
    if (!clean) throw new Error('Mã trống');
    var parsed;
    try {
      var json = decodeURIComponent(escape(atob(clean)));
      parsed = JSON.parse(json);
    } catch (e) {
      parsed = JSON.parse(clean);
    }
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.attempts)) {
      throw new Error('Mã không đúng định dạng sao lưu CO2011');
    }
    state.examDate = parsed.examDate || state.examDate;
    state.theme = parsed.theme !== undefined ? parsed.theme : state.theme;
    state.a4Pinned = Array.isArray(parsed.a4Pinned) ? parsed.a4Pinned : [];
    state.attempts = parsed.attempts;
    state.skipped = parsed.skipped || {};
    state.mocks = Array.isArray(parsed.mocks) ? parsed.mocks : [];
    if (parsed.stars && typeof parsed.stars === 'object') state.stars = parsed.stars;
    if (typeof parsed.xp === 'number') state.xp = parsed.xp;
    if (parsed.nac && typeof parsed.nac === 'object') state.nac = parsed.nac;
    if (parsed.goc && typeof parsed.goc === 'object') state.goc = parsed.goc;
    if (parsed.chep && typeof parsed.chep === 'object') state.chep = parsed.chep;
    if (parsed.on && typeof parsed.on === 'object') ['vet', 'ly', 'bay', 'quet', 'ngay'].forEach(function (k) { if (parsed.on[k] && typeof parsed.on[k] === 'object') state.on[k] = parsed.on[k]; });
    if (parsed.plan && typeof parsed.plan === 'object') state.plan = parsed.plan;
    if (parsed.nho && typeof parsed.nho === 'object') {
      state.nho = {
        cards: (parsed.nho.cards && typeof parsed.nho.cards === 'object') ? parsed.nho.cards : {},
        added: (parsed.nho.added && typeof parsed.nho.added === 'object') ? parsed.nho.added : {}
      };
    }
    save();
    return state;
  }

  window.STORE = {
    CAUSES: CAUSES,
    getState: function () { return state; },
    getSessionId: function () { return currentSessionId; },
    todayStr: todayStr,
    save: save,
    gop: gop,
    replaceFromHot: replaceFromHot,
    setExamDate: function (iso) { state.examDate = iso; save(); },
    setTheme: function (th) { state.theme = th; save(); },
    setLastTopic: function (tid) { state.lastTopic = tid; save(); },
    setSessionHot: function (route, hotData) {
      state.session = { route: route, hotData: hotData || {}, ts: Date.now() };
      save();
    },
    recordAttempt: recordAttempt,
    setAttemptCause: setAttemptCause,
    markSkipped: markSkipped,
    topicStatus: topicStatus,
    activeMistakes: activeMistakes,
    calibration: calibration,
    toggleA4Pin: toggleA4Pin,
    saveMock: saveMock,
    updateMockWrapper: updateMockWrapper,
    getTopicStars: getTopicStars,
    setTopicStars: setTopicStars,
    getXp: getXp,
    addXp: addXp,
    nac: nac,
    xongNac: xongNac,
    gocXong: gocXong,
    getNhoCard: getNhoCard,
    isNhoMastered: isNhoMastered,
    markNhoResult: markNhoResult,
    isNhoAdded: isNhoAdded,
    toggleNhoAdded: toggleNhoAdded,
    countNhoMastered: countNhoMastered,
    exportCode: exportCode,
    importCode: importCode
  };
})();
