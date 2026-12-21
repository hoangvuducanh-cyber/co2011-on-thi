(function () {
  'use strict';

  function ensureCss() {
    if (typeof document === 'undefined') return;
    if (!document.querySelector('link[href*="scratch-tools.css"]')) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'css/scratch-tools.css';
      document.head.appendChild(link);
    }
  }

  function renderTex(el, tex, displayMode) {
    if (!el) return;
    if (typeof window !== 'undefined' && window.katex) {
      try {
        window.katex.render(tex, el, { throwOnError: false, displayMode: !!displayMode });
        return;
      } catch (_) {}
    }
    el.textContent = tex;
  }

  function escHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function parseLabels(raw) {
    if (Array.isArray(raw)) {
      return Array.from(new Set(raw.map(normSym).filter(Boolean)));
    }
    return Array.from(new Set(
      String(raw || '').split(/[,;\s]+/).map(normSym).filter(Boolean)
    ));
  }

  function normSym(s) {
    var t = String(s || '').trim();
    if (!t) return '';
    if (t === 'eps' || t === 'epsilon' || t === '\\varepsilon' || t === 'ε') return 'ε';
    return t;
  }

  function cloneMachine(m) {
    return {
      mode: m.mode || 'DFA',
      states: (m.states || []).map(function (s) {
        return { id: s.id, label: s.label, x: s.x, y: s.y, start: !!s.start, accept: !!s.accept };
      }),
      edges: (m.edges || []).map(function (e) {
        return { from: e.from, to: e.to, syms: parseLabels(e.syms) };
      }).filter(function (e) { return e.syms.length > 0; })
    };
  }

  function getAlphabet(m, includeEps) {
    var set = {};
    (m.edges || []).forEach(function (e) {
      parseLabels(e.syms).forEach(function (sym) {
        if (sym === 'ε' && !includeEps) return;
        set[sym] = true;
      });
    });
    return Object.keys(set).sort(function (a, b) {
      if (a === 'ε') return 1;
      if (b === 'ε') return -1;
      return a.localeCompare(b);
    });
  }

  function stateLabel(m, id) {
    var s = (m.states || []).find(function (x) { return x.id === id; });
    return s ? s.label : id;
  }

  function epsClosure(m, seedIds) {
    var vis = {};
    var stack = (seedIds || []).slice();
    stack.forEach(function (id) { vis[id] = true; });
    while (stack.length) {
      var cur = stack.pop();
      (m.edges || []).forEach(function (e) {
        if (e.from === cur && parseLabels(e.syms).indexOf('ε') !== -1 && !vis[e.to]) {
          vis[e.to] = true;
          stack.push(e.to);
        }
      });
    }
    return Object.keys(vis).sort();
  }

  function moveSet(m, stateIds, sym) {
    var vis = {};
    var activeEdges = [];
    (stateIds || []).forEach(function (id) {
      (m.edges || []).forEach(function (e) {
        if (e.from === id && parseLabels(e.syms).indexOf(sym) !== -1) {
          vis[e.to] = true;
          activeEdges.push(e.from + '->' + e.to);
        }
      });
    });
    return { states: Object.keys(vis).sort(), activeEdges: activeEdges };
  }

  function runWord(m, rawWord) {
    var word = String(rawWord || '').trim();
    if (word === 'ε' || word === 'eps') word = '';
    var startStates = (m.states || []).filter(function (s) { return s.start; }).map(function (s) { return s.id; });
    if (!startStates.length) {
      return {
        word: word,
        accepted: false,
        steps: [],
        reason: 'Chưa chọn trạng thái bắt đầu (nhấn giữ một nút → Bắt đầu).'
      };
    }

    var mode = m.mode || 'DFA';
    var useEps = mode === 'ε-NFA';
    var cur = useEps ? epsClosure(m, startStates) : startStates.slice().sort();
    var steps = [{
      idx: -1,
      ch: 'Bắt đầu',
      states: cur.slice(),
      activeEdges: [],
      note: (useEps && cur.length > startStates.length)
        ? 'ε-closure(' + startStates.map(function (id) { return stateLabel(m, id); }).join(',') + ') = {' + cur.map(function (id) { return stateLabel(m, id); }).join(',') + '}'
        : 'Khởi đầu tại {' + cur.map(function (id) { return stateLabel(m, id); }).join(',') + '}'
    }];

    var deadAt = -1;
    var missingInfo = null;
    for (var i = 0; i < word.length; i++) {
      var ch = word[i];
      var mv = moveSet(m, cur, ch);
      var next = useEps ? epsClosure(m, mv.states) : mv.states;
      var note;
      if (!mv.states.length) {
        if (deadAt === -1) deadAt = i;
        missingInfo = {
          pos: i,
          ch: ch,
          from: cur.map(function (id) { return stateLabel(m, id); }).join(',')
        };
        note = 'Ký tự "' + ch + '": không có cung chuyển từ {' + (missingInfo.from || '∅') + '} → ∅';
      } else {
        note = 'Đọc "' + ch + '" → {' + next.map(function (id) { return stateLabel(m, id); }).join(',') + '}';
      }
      steps.push({
        idx: i,
        ch: ch,
        states: next.slice(),
        activeEdges: mv.activeEdges,
        note: note
      });
      cur = next;
    }

    var acceptSet = {};
    (m.states || []).forEach(function (s) { if (s.accept) acceptSet[s.id] = true; });
    var hit = cur.filter(function (id) { return acceptSet[id]; });
    var accepted = hit.length > 0;
    var reason;
    if (accepted) {
      reason = 'Chấp nhận vì dừng tại {' + hit.map(function (id) { return stateLabel(m, id); }).join(', ') + '} ∈ F.';
    } else if (cur.length === 0) {
      reason = missingInfo
        ? 'Từ chối vì kẹt tại "' + missingInfo.ch + '" (bước ' + (missingInfo.pos + 1) + '): thiếu cung chuyển từ {' + (missingInfo.from || '∅') + '}.'
        : 'Từ chối vì tập trạng thái hiện tại rỗng (∅).';
    } else {
      reason = 'Từ chối vì kết thúc ở {' + cur.map(function (id) { return stateLabel(m, id); }).join(', ') + '} ∉ F.';
    }
    return { word: word, accepted: accepted, steps: steps, reason: reason };
  }

  function validateDFA(m) {
    var alpha = getAlphabet(m, false);
    var missing = [];
    var nondet = [];
    var missingByState = {};
    (m.states || []).forEach(function (s) {
      (m.edges || []).forEach(function (e) {
        if (e.from === s.id && parseLabels(e.syms).indexOf('ε') !== -1) {
          nondet.push({ state: s.id, sym: 'ε', targets: [e.to] });
        }
      });
      alpha.forEach(function (sym) {
        var targets = [];
        (m.edges || []).forEach(function (e) {
          if (e.from === s.id && parseLabels(e.syms).indexOf(sym) !== -1) targets.push(e.to);
        });
        if (targets.length === 0) {
          missing.push({ state: s.id, sym: sym });
          missingByState[s.id] = (missingByState[s.id] || 0) + 1;
        } else if (targets.length > 1) {
          nondet.push({ state: s.id, sym: sym, targets: targets });
        }
      });
    });
    return {
      alpha: alpha,
      missing: missing,
      nondet: nondet,
      missingByState: missingByState,
      ok: missing.length === 0 && nondet.length === 0
    };
  }

  function setKey(ids) {
    return ids.slice().sort().join('|');
  }

  function subsetConstruction(m) {
    var alpha = getAlphabet(m, false);
    var startIds = (m.states || []).filter(function (s) { return s.start; }).map(function (s) { return s.id; });
    if (!startIds.length || !m.states.length) {
      return { alpha: alpha, rows: [], totalStates: 0, error: 'Cần ít nhất 1 trạng thái bắt đầu.' };
    }
    var acceptSet = {};
    m.states.forEach(function (s) { if (s.accept) acceptSet[s.id] = true; });
    var init = epsClosure(m, startIds);
    var queue = [init];
    var keyToRow = {};
    var rows = [];

    function nameOf(idx) {
      if (idx < 26) return String.fromCharCode(65 + idx);
      return 'S' + idx;
    }

    function getOrAdd(ids) {
      var k = setKey(ids);
      if (keyToRow[k]) return keyToRow[k];
      var row = {
        name: nameOf(rows.length),
        key: k,
        ids: ids.slice().sort(),
        labels: ids.map(function (id) { return stateLabel(m, id); }),
        isStart: rows.length === 0,
        isAccept: ids.some(function (id) { return !!acceptSet[id]; }),
        trans: {}
      };
      keyToRow[k] = row;
      rows.push(row);
      queue.push(row.ids);
      return row;
    }

    getOrAdd(init);
    var head = 0;
    while (head < queue.length && rows.length < 64) {
      var cur = queue[head++];
      var curRow = keyToRow[setKey(cur)];
      alpha.forEach(function (sym) {
        var mv = moveSet(m, cur, sym).states;
        var nextIds = epsClosure(m, mv);
        var targetRow = getOrAdd(nextIds);
        curRow.trans[sym] = {
          name: targetRow.name,
          labels: targetRow.labels,
          isEmpty: nextIds.length === 0
        };
      });
    }

    return { alpha: alpha, rows: rows, totalStates: rows.length };
  }

  function minimizeDFA(m) {
    var alpha = getAlphabet(m, false);
    var startState = (m.states || []).find(function (s) { return s.start; });
    if (!startState) return { error: 'Chưa có trạng thái bắt đầu.', rounds: [], classes: [], totalStates: 0 };

    // Reachable states from start
    var reach = {};
    var q = [startState.id];
    reach[startState.id] = true;
    while (q.length) {
      var u = q.shift();
      alpha.forEach(function (sym) {
        var targets = moveSet(m, [u], sym).states;
        targets.forEach(function (v) {
          if (!reach[v]) { reach[v] = true; q.push(v); }
        });
      });
    }
    var states = m.states.filter(function (s) { return reach[s.id]; }).map(function (s) {
      return { id: s.id, label: s.label, accept: !!s.accept };
    });

    // Build deterministic transition table; add dead state if incomplete
    var trans = {};
    var needsDead = false;
    states.forEach(function (s) {
      trans[s.id] = {};
      alpha.forEach(function (sym) {
        var targets = moveSet(m, [s.id], sym).states;
        if (targets.length > 1) {
          needsDead = 'NONDET';
        } else if (targets.length === 0) {
          needsDead = needsDead || true;
          trans[s.id][sym] = '__DEAD__';
        } else {
          trans[s.id][sym] = targets[0];
        }
      });
    });
    if (needsDead === 'NONDET') {
      return { error: 'Máy hiện tại không đơn định (có nhiều nhánh cùng ký tự hoặc ε). Hãy chuyển sang DFA trước.', rounds: [], classes: [], totalStates: 0 };
    }
    if (needsDead === true) {
      states.push({ id: '__DEAD__', label: '∅', accept: false });
      trans['__DEAD__'] = {};
      alpha.forEach(function (sym) { trans['__DEAD__'][sym] = '__DEAD__'; });
    }

    var acc = states.filter(function (s) { return s.accept; }).map(function (s) { return s.id; });
    var nonAcc = states.filter(function (s) { return !s.accept; }).map(function (s) { return s.id; });
    var part = [];
    if (nonAcc.length) part.push(nonAcc);
    if (acc.length) part.push(acc);

    function clonePart(p) {
      return p.map(function (grp) {
        return grp.map(function (id) {
          var st = states.find(function (x) { return x.id === id; });
          return st ? st.label : id;
        });
      });
    }

    var rounds = [{ step: 0, groups: clonePart(part) }];
    for (var guard = 0; guard < 30; guard++) {
      var groupOf = {};
      part.forEach(function (grp, gi) { grp.forEach(function (id) { groupOf[id] = gi; }); });
      var nextPart = [];
      part.forEach(function (grp) {
        var buckets = {};
        grp.forEach(function (id) {
          var sig = alpha.map(function (sym) { return groupOf[trans[id][sym]]; }).join(',');
          if (!buckets[sig]) buckets[sig] = [];
          buckets[sig].push(id);
        });
        Object.keys(buckets).forEach(function (k) { nextPart.push(buckets[k]); });
      });
      if (nextPart.length === part.length) break;
      part = nextPart;
      rounds.push({ step: rounds.length, groups: clonePart(part) });
    }

    return {
      alpha: alpha,
      addedDead: needsDead === true,
      rounds: rounds,
      classes: clonePart(part),
      totalStates: part.length
    };
  }

  function autoLayout(m, w, h) {
    var states = m.states || [];
    if (!states.length) return;
    var start = states.find(function (s) { return s.start; }) || states[0];
    var level = {};
    level[start.id] = 0;
    var q = [start.id];
    while (q.length) {
      var u = q.shift();
      (m.edges || []).forEach(function (e) {
        if (e.from === u && level[e.to] === undefined) {
          level[e.to] = level[u] + 1;
          q.push(e.to);
        }
      });
    }
    var maxL = 0;
    states.forEach(function (s) {
      if (level[s.id] === undefined) level[s.id] = maxL + 1;
      if (level[s.id] > maxL) maxL = level[s.id];
    });
    var cols = {};
    states.forEach(function (s) {
      var lv = level[s.id];
      if (!cols[lv]) cols[lv] = [];
      cols[lv].push(s);
    });
    var keys = Object.keys(cols).map(Number).sort(function (a, b) { return a - b; });
    var padX = 76;
    var usableW = Math.max(120, w - padX * 2);
    keys.forEach(function (lv, ci) {
      var arr = cols[lv];
      var x = keys.length === 1 ? w / 2 : padX + (usableW * ci) / (keys.length - 1);
      var padY = 58;
      var usableH = Math.max(80, h - padY * 2);
      arr.forEach(function (s, ri) {
        s.x = Math.round(x);
        s.y = Math.round(arr.length === 1 ? h / 2 : padY + (usableH * ri) / (arr.length - 1));
      });
    });
  }

  var PRESETS = {
    t20: {
      mode: 'ε-NFA',
      word: 'abab',
      batch: 'b\naabba\nabab\nbbbaa',
      states: [
        { id: 'q0', label: 'q0', x: 90, y: 150, start: true, accept: false },
        { id: 'q1', label: 'q1', x: 225, y: 150, start: false, accept: false },
        { id: 'q2', label: 'q2', x: 375, y: 150, start: false, accept: false },
        { id: 'q3', label: 'q3', x: 520, y: 150, start: false, accept: true }
      ],
      edges: [
        { from: 'q0', to: 'q0', syms: ['a'] },
        { from: 'q0', to: 'q1', syms: ['ε'] },
        { from: 'q1', to: 'q2', syms: ['b'] },
        { from: 'q2', to: 'q1', syms: ['ε'] },
        { from: 'q2', to: 'q3', syms: ['ε'] },
        { from: 'q3', to: 'q3', syms: ['a'] }
      ]
    },
    t21: {
      mode: 'NFA',
      word: 'aba',
      batch: 'a\nab\naba\naab',
      states: [
        { id: 'q0', label: 'q0', x: 110, y: 160, start: true, accept: false },
        { id: 'q1', label: 'q1', x: 340, y: 85, start: false, accept: true },
        { id: 'q2', label: 'q2', x: 340, y: 235, start: false, accept: false }
      ],
      edges: [
        { from: 'q0', to: 'q1', syms: ['a'] },
        { from: 'q0', to: 'q2', syms: ['a'] },
        { from: 'q1', to: 'q1', syms: ['b'] },
        { from: 'q2', to: 'q2', syms: ['a'] },
        { from: 'q2', to: 'q0', syms: ['b'] }
      ]
    },
    t23: {
      mode: 'DFA',
      word: '010',
      batch: '1\n01\n10\n11',
      states: [
        { id: 'A', label: 'A', x: 85, y: 95, start: true, accept: false },
        { id: 'B', label: 'B', x: 85, y: 225, start: false, accept: false },
        { id: 'C', label: 'C', x: 245, y: 95, start: false, accept: true },
        { id: 'D', label: 'D', x: 245, y: 225, start: false, accept: true },
        { id: 'E', label: 'E', x: 400, y: 160, start: false, accept: true },
        { id: 'F', label: 'F', x: 540, y: 160, start: false, accept: false }
      ],
      edges: [
        { from: 'A', to: 'B', syms: ['0'] },
        { from: 'A', to: 'C', syms: ['1'] },
        { from: 'B', to: 'A', syms: ['0'] },
        { from: 'B', to: 'D', syms: ['1'] },
        { from: 'C', to: 'E', syms: ['0'] },
        { from: 'C', to: 'F', syms: ['1'] },
        { from: 'D', to: 'E', syms: ['0'] },
        { from: 'D', to: 'F', syms: ['1'] },
        { from: 'E', to: 'E', syms: ['0'] },
        { from: 'E', to: 'F', syms: ['1'] },
        { from: 'F', to: 'F', syms: ['0', '1'] }
      ]
    }
  };

  if (typeof window !== 'undefined') {
    window.SCRATCH_ENGINES = window.SCRATCH_ENGINES || {};
    window.SCRATCH_ENGINES.dfa = {
      epsClosure: epsClosure,
      moveSet: moveSet,
      runWord: runWord,
      validateDFA: validateDFA,
      subsetConstruction: subsetConstruction,
      minimizeDFA: minimizeDFA,
      autoLayout: autoLayout,
      PRESETS: PRESETS
    };
  }

  function mount(el, ctx) {
    ensureCss();
    ctx = ctx || {};
    var VB_W = 620;
    var VB_H = 310;

    function defaultState() {
      return {
        mode: 'DFA',
        states: [],
        edges: [],
        word: '',
        batch: '',
        subTab: 'run',
        connectMode: false
      };
    }

    var S = ctx.state && Array.isArray(ctx.state.states)
      ? {
          mode: ctx.state.mode || 'DFA',
          states: cloneMachine(ctx.state).states,
          edges: cloneMachine(ctx.state).edges,
          word: ctx.state.word || '',
          batch: ctx.state.batch || '',
          subTab: ctx.state.subTab || 'run',
          connectMode: false
        }
      : defaultState();

    var sim = null;
    var simStep = 0;
    var playTimer = null;
    var popover = null; // { type: 'edge'|'node', ... }
    var drag = null;

    function persist() {
      if (typeof ctx.save === 'function') {
        ctx.save({
          mode: S.mode,
          states: S.states,
          edges: S.edges,
          word: S.word,
          batch: S.batch,
          subTab: S.subTab
        });
      }
    }

    el.innerHTML = '';
    var root = document.createElement('div');
    root.className = 'st-root';
    root.innerHTML =
      '<div class="st-bar">' +
        '<div class="st-seg" role="group" aria-label="Loại máy">' +
          '<button type="button" data-mode="DFA">DFA</button>' +
          '<button type="button" data-mode="NFA">NFA</button>' +
          '<button type="button" data-mode="ε-NFA">ε-NFA</button>' +
        '</div>' +
        '<button type="button" class="sm" id="dfa-conn" aria-pressed="false">🔗 Nối cạnh</button>' +
        '<button type="button" class="sm" id="dfa-layout">✨ Sắp xếp</button>' +
        '<button type="button" class="sm" data-preset="t20">Mẫu t20</button>' +
        '<button type="button" class="sm" data-preset="t21">Mẫu t21</button>' +
        '<button type="button" class="sm" data-preset="t23">Mẫu t23</button>' +
        '<button type="button" class="sm bad" id="dfa-clear">Xóa</button>' +
      '</div>' +
      '<div class="st-stage" id="dfa-stage">' +
        '<svg id="dfa-svg" viewBox="0 0 ' + VB_W + ' ' + VB_H + '" role="img" aria-label="Sơ đồ automata"></svg>' +
      '</div>' +
      '<div class="st-bar" style="justify-content:space-between">' +
        '<span class="st-hint" id="dfa-hint">Chạm trống = thêm qᵢ · Kéo A→B = nối cạnh · Giữ nút = Bắt đầu/Kết thúc/Xóa</span>' +
        '<span id="dfa-status-badge"></span>' +
      '</div>' +
      '<div class="st-seg" id="dfa-tabs">' +
        '<button type="button" data-sub="run">▶ Chạy chuỗi</button>' +
        '<button type="button" data-sub="batch">Thử nhiều</button>' +
        '<button type="button" data-sub="delta">Bảng δ</button>' +
        '<button type="button" data-sub="subset">NFA→DFA</button>' +
        '<button type="button" data-sub="min">Tối thiểu hóa</button>' +
      '</div>' +
      '<div class="st-card" id="dfa-panel"></div>';
    el.appendChild(root);

    var svg = root.querySelector('#dfa-svg');
    var stage = root.querySelector('#dfa-stage');
    var panel = root.querySelector('#dfa-panel');
    var badgeEl = root.querySelector('#dfa-status-badge');
    var connBtn = root.querySelector('#dfa-conn');

    function svgPoint(ev) {
      var rect = svg.getBoundingClientRect();
      return {
        x: Math.max(26, Math.min(VB_W - 26, ((ev.clientX - rect.left) / Math.max(1, rect.width)) * VB_W)),
        y: Math.max(26, Math.min(VB_H - 26, ((ev.clientY - rect.top) / Math.max(1, rect.height)) * VB_H))
      };
    }

    function hitState(pt) {
      for (var i = S.states.length - 1; i >= 0; i--) {
        var s = S.states[i];
        var dx = pt.x - s.x;
        var dy = pt.y - s.y;
        if (dx * dx + dy * dy <= 28 * 28) return s;
      }
      return null;
    }

    function nextStateId() {
      var n = 0;
      var used = {};
      S.states.forEach(function (s) { used[s.id] = true; used[s.label] = true; });
      while (used['q' + n]) n++;
      return 'q' + n;
    }

    function upsertEdge(fromId, toId, syms) {
      var clean = parseLabels(syms);
      var idx = S.edges.findIndex(function (e) { return e.from === fromId && e.to === toId; });
      if (!clean.length) {
        if (idx >= 0) S.edges.splice(idx, 1);
        return;
      }
      if (idx >= 0) S.edges[idx].syms = clean;
      else S.edges.push({ from: fromId, to: toId, syms: clean });
    }

    function closePopover() {
      popover = null;
      var old = stage.querySelector('.st-pop');
      if (old) old.remove();
    }

    function openEdgePopover(fromId, toId) {
      closePopover();
      var fromSt = S.states.find(function (s) { return s.id === fromId; });
      var toSt = S.states.find(function (s) { return s.id === toId; });
      if (!fromSt || !toSt) return;
      var existing = S.edges.find(function (e) { return e.from === fromId && e.to === toId; });
      var currentSyms = existing ? existing.syms.slice() : [];

      var pop = document.createElement('div');
      pop.className = 'st-pop';
      var mx = ((fromSt.x + toSt.x) / 2 / VB_W) * 100;
      var my = ((fromSt.y + toSt.y) / 2 / VB_H) * 100;
      pop.style.left = Math.max(4, Math.min(58, mx - 18)) + '%';
      pop.style.top = Math.max(4, Math.min(52, my - 10)) + '%';

      pop.innerHTML =
        '<div style="font-weight:800;font-size:13px">' + escHtml(fromSt.label + ' → ' + toSt.label) + '</div>' +
        '<div class="st-row" style="gap:4px">' +
          ['0', '1', 'a', 'b', 'c', 'ε'].map(function (sym) {
            var active = currentSyms.indexOf(sym) !== -1 ? ' on' : '';
            return '<button type="button" class="sm' + active + '" data-ksym="' + sym + '">' + sym + '</button>';
          }).join('') +
        '</div>' +
        '<input type="text" id="pop-syms" placeholder="vd: a,b" value="' + escHtml(currentSyms.join(',')) + '">' +
        '<div class="st-row" style="justify-content:flex-end">' +
          '<button type="button" class="sm bad" id="pop-del">Xóa</button>' +
          '<button type="button" class="sm" id="pop-cancel">Đóng</button>' +
          '<button type="button" class="sm primary" id="pop-save">Lưu</button>' +
        '</div>';

      stage.appendChild(pop);
      popover = { type: 'edge' };
      var inp = pop.querySelector('#pop-syms');
      pop.querySelectorAll('[data-ksym]').forEach(function (btn) {
        btn.onclick = function () {
          var sym = btn.getAttribute('data-ksym');
          var arr = parseLabels(inp.value);
          var idx = arr.indexOf(sym);
          if (idx >= 0) { arr.splice(idx, 1); btn.classList.remove('on'); }
          else { arr.push(sym); btn.classList.add('on'); }
          inp.value = arr.join(',');
        };
      });
      pop.querySelector('#pop-save').onclick = function () {
        upsertEdge(fromId, toId, inp.value);
        closePopover();
        sim = null;
        persist();
        drawAll();
      };
      pop.querySelector('#pop-del').onclick = function () {
        upsertEdge(fromId, toId, []);
        closePopover();
        sim = null;
        persist();
        drawAll();
      };
      pop.querySelector('#pop-cancel').onclick = closePopover;
      setTimeout(function () { inp.focus(); }, 20);
    }

    function openNodePopover(st) {
      closePopover();
      var pop = document.createElement('div');
      pop.className = 'st-pop';
      pop.style.left = Math.max(4, Math.min(58, (st.x / VB_W) * 100 - 15)) + '%';
      pop.style.top = Math.max(4, Math.min(48, (st.y / VB_H) * 100 - 8)) + '%';
      pop.innerHTML =
        '<div style="font-weight:800;font-size:13px">Trạng thái ' + escHtml(st.label) + '</div>' +
        '<div class="st-grid2" style="gap:6px">' +
          '<button type="button" class="sm' + (st.start ? ' on' : '') + '" id="np-start">→ Bắt đầu</button>' +
          '<button type="button" class="sm' + (st.accept ? ' on' : '') + '" id="np-acc">◎ Kết thúc</button>' +
          '<button type="button" class="sm" id="np-loop">↺ Tự vòng</button>' +
          '<button type="button" class="sm bad" id="np-del">✕ Xóa</button>' +
        '</div>' +
        '<div class="st-row">' +
          '<input type="text" id="np-name" value="' + escHtml(st.label) + '" aria-label="Đổi tên trạng thái">' +
          '<button type="button" class="sm primary" id="np-ok">Đổi tên</button>' +
        '</div>';
      stage.appendChild(pop);
      popover = { type: 'node' };

      pop.querySelector('#np-start').onclick = function () {
        S.states.forEach(function (x) { x.start = (x.id === st.id); });
        closePopover(); sim = null; persist(); drawAll();
      };
      pop.querySelector('#np-acc').onclick = function () {
        st.accept = !st.accept;
        closePopover(); sim = null; persist(); drawAll();
      };
      pop.querySelector('#np-loop').onclick = function () {
        openEdgePopover(st.id, st.id);
      };
      pop.querySelector('#np-del').onclick = function () {
        S.states = S.states.filter(function (x) { return x.id !== st.id; });
        S.edges = S.edges.filter(function (e) { return e.from !== st.id && e.to !== st.id; });
        if (S.states.length && !S.states.some(function (x) { return x.start; })) S.states[0].start = true;
        closePopover(); sim = null; persist(); drawAll();
      };
      pop.querySelector('#np-ok').onclick = function () {
        var name = pop.querySelector('#np-name').value.trim();
        if (name) st.label = name.slice(0, 8);
        closePopover(); sim = null; persist(); drawAll();
      };
    }

    function drawSvg(dragPreview) {
      var val = S.mode === 'DFA' ? validateDFA(S) : { missingByState: {}, nondet: [], ok: true };
      var activeStates = {};
      var activeEdges = {};
      if (sim && sim.steps[simStep]) {
        sim.steps[simStep].states.forEach(function (id) { activeStates[id] = true; });
        sim.steps[simStep].activeEdges.forEach(function (k) { activeEdges[k] = true; });
      }

      var parts = [
        '<defs>' +
          '<marker id="dfa-arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">' +
            '<path d="M1,1 L9,5 L1,9 z" fill="currentColor"/>' +
          '</marker>' +
          '<marker id="dfa-arr-on" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
            '<path d="M1,1 L9,5 L1,9 z" fill="var(--st-acc)"/>' +
          '</marker>' +
        '</defs>'
      ];

      // Edges
      var hasPair = function (a, b) {
        return S.edges.some(function (e) { return e.from === a && e.to === b; });
      };

      S.edges.forEach(function (e) {
        var a = S.states.find(function (s) { return s.id === e.from; });
        var b = S.states.find(function (s) { return s.id === e.to; });
        if (!a || !b) return;
        var isOn = !!activeEdges[e.from + '->' + e.to];
        var stroke = isOn ? 'var(--st-acc)' : 'var(--st-ink)';
        var marker = isOn ? 'url(#dfa-arr-on)' : 'url(#dfa-arr)';
        var lbl = e.syms.join(',');
        var d, lx, ly;

        if (a.id === b.id) {
          var sx = a.x - 14, sy = a.y - 18;
          var ex = a.x + 14, ey = a.y - 18;
          d = 'M' + sx + ',' + sy + ' C' + (a.x - 32) + ',' + (a.y - 68) + ' ' + (a.x + 32) + ',' + (a.y - 68) + ' ' + ex + ',' + ey;
          lx = a.x;
          ly = a.y - 58;
        } else {
          var dx = b.x - a.x, dy = b.y - a.y;
          var len = Math.hypot(dx, dy) || 1;
          var ux = dx / len, uy = dy / len;
          var nx = -uy, ny = ux;
          var bidi = hasPair(b.id, a.id);
          var curve = bidi ? 28 : 0;
          var mx = (a.x + b.x) / 2 + nx * curve;
          var my = (a.y + b.y) / 2 + ny * curve;
          var r = 23;
          var x1 = a.x + ux * r + nx * (curve ? 6 : 0);
          var y1 = a.y + uy * r + ny * (curve ? 6 : 0);
          var x2 = b.x - ux * (r + 3) + nx * (curve ? 6 : 0);
          var y2 = b.y - uy * (r + 3) + ny * (curve ? 6 : 0);
          d = bidi
            ? 'M' + x1.toFixed(1) + ',' + y1.toFixed(1) + ' Q' + mx.toFixed(1) + ',' + my.toFixed(1) + ' ' + x2.toFixed(1) + ',' + y2.toFixed(1)
            : 'M' + x1.toFixed(1) + ',' + y1.toFixed(1) + ' L' + x2.toFixed(1) + ',' + y2.toFixed(1);
          lx = bidi ? (0.25 * x1 + 0.5 * mx + 0.25 * x2) + nx * 10 : mx + nx * 12;
          ly = bidi ? (0.25 * y1 + 0.5 * my + 0.25 * y2) + ny * 10 : my + ny * 12;
        }

        parts.push(
          '<g class="dfa-edge" data-from="' + escHtml(e.from) + '" data-to="' + escHtml(e.to) + '" style="cursor:pointer">' +
            '<path d="' + d + '" fill="none" stroke="transparent" stroke-width="18"/>' +
            '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + (isOn ? 3.2 : 2.1) + '" marker-end="' + marker + '" opacity="' + (isOn ? 1 : 0.85) + '"/>' +
            '<rect x="' + (lx - Math.max(12, lbl.length * 4.6 + 6)) + '" y="' + (ly - 10) + '" width="' + Math.max(24, lbl.length * 9.2 + 12) + '" height="20" rx="8" fill="var(--st-bg)" stroke="' + (isOn ? 'var(--st-acc)' : 'var(--st-line)') + '" stroke-width="1.4"/>' +
            '<text x="' + lx + '" y="' + (ly + 4) + '" text-anchor="middle" font-size="12.5" font-weight="800" font-family="var(--font-mono,monospace)" fill="' + (isOn ? 'var(--st-acc)' : 'var(--st-ink)') + '">' + escHtml(lbl) + '</text>' +
          '</g>'
        );
      });

      if (dragPreview) {
        parts.push(
          '<line x1="' + dragPreview.x1 + '" y1="' + dragPreview.y1 + '" x2="' + dragPreview.x2 + '" y2="' + dragPreview.y2 + '" stroke="var(--st-acc)" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#dfa-arr-on)"/>'
        );
      }

      // States
      S.states.forEach(function (s) {
        var isOn = !!activeStates[s.id];
        var missCount = val.missingByState[s.id] || 0;
        var stroke = isOn ? 'var(--st-acc)' : (missCount > 0 ? 'var(--st-bad)' : 'var(--st-ink)');
        var fill = isOn ? 'color-mix(in srgb, var(--st-acc) 22%, var(--st-bg))' : 'var(--st-bg)';

        if (s.start) {
          parts.push(
            '<line x1="' + (s.x - 46) + '" y1="' + s.y + '" x2="' + (s.x - 24) + '" y2="' + s.y + '" stroke="var(--st-ink)" stroke-width="2.4" marker-end="url(#dfa-arr)"/>'
          );
        }
        parts.push('<g class="dfa-node" data-id="' + escHtml(s.id) + '" style="cursor:grab">');
        parts.push('<circle cx="' + s.x + '" cy="' + s.y + '" r="28" fill="transparent"/>');
        parts.push('<circle cx="' + s.x + '" cy="' + s.y + '" r="21" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (isOn ? 3.4 : 2.3) + '"/>');
        if (s.accept) {
          parts.push('<circle cx="' + s.x + '" cy="' + s.y + '" r="16.5" fill="none" stroke="' + stroke + '" stroke-width="1.8"/>');
        }
        parts.push('<text x="' + s.x + '" y="' + (s.y + 5) + '" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--st-ink)">' + escHtml(s.label) + '</text>');
        if (missCount > 0) {
          parts.push('<circle cx="' + (s.x + 17) + '" cy="' + (s.y - 17) + '" r="8.5" fill="var(--st-bad)"/>');
          parts.push('<text x="' + (s.x + 17) + '" y="' + (s.y - 13) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">!</text>');
        }
        parts.push('</g>');
      });

      if (!S.states.length) {
        parts.push(
          '<text x="' + (VB_W / 2) + '" y="' + (VB_H / 2) + '" text-anchor="middle" font-size="15" font-weight="700" fill="var(--st-mut)">Chạm vùng trống để đặt trạng thái q0, hoặc bấm Mẫu t20 / t21 / t23</text>'
        );
      }

      svg.innerHTML = parts.join('');
    }

    function updateHeaderControls() {
      root.querySelectorAll('[data-mode]').forEach(function (b) {
        b.classList.toggle('on', b.getAttribute('data-mode') === S.mode);
      });
      root.querySelectorAll('[data-sub]').forEach(function (b) {
        b.classList.toggle('on', b.getAttribute('data-sub') === S.subTab);
      });
      connBtn.classList.toggle('on', S.connectMode);
      connBtn.setAttribute('aria-pressed', S.connectMode ? 'true' : 'false');

      if (!S.states.length) {
        badgeEl.innerHTML = '<span class="st-badge">Chưa có trạng thái</span>';
      } else if (S.mode === 'DFA') {
        var val = validateDFA(S);
        if (val.nondet.length) {
          badgeEl.innerHTML = '<span class="st-badge bad">⚠ Có nhánh không đơn định (' + val.nondet.length + ')</span>';
        } else if (val.missing.length) {
          badgeEl.innerHTML = '<span class="st-badge bad">Thiếu ' + val.missing.length + ' cung δ</span>';
        } else {
          badgeEl.innerHTML = '<span class="st-badge ok">✓ DFA đầy đủ</span>';
        }
      } else {
        badgeEl.innerHTML = '<span class="st-badge">' + S.states.length + ' trạng thái · ' + S.edges.length + ' cạnh</span>';
      }
    }

    function renderSubPanel() {
      panel.innerHTML = '';
      if (S.subTab === 'run') {
        var row = document.createElement('div');
        row.className = 'st-row';
        row.innerHTML =
          '<div class="st-field" style="flex:1 1 160px"><label for="dfa-word">Chuỗi thử (trống = ε)</label>' +
          '<input id="dfa-word" type="text" value="' + escHtml(S.word) + '" placeholder="vd: abab"></div>' +
          '<button type="button" class="primary" id="dfa-run-btn" style="align-self:flex-end">▶ Chạy chuỗi</button>';
        panel.appendChild(row);

        var wordInp = row.querySelector('#dfa-word');
        wordInp.oninput = function () { S.word = wordInp.value; persist(); };

        function startRun() {
          if (playTimer) { clearInterval(playTimer); playTimer = null; }
          sim = runWord(S, S.word);
          simStep = Math.max(0, sim.steps.length - 1);
          drawSvg();
          renderRunResult();
        }

        function animateRun() {
          if (playTimer) { clearInterval(playTimer); playTimer = null; }
          sim = runWord(S, S.word);
          simStep = 0;
          drawSvg();
          renderRunResult();
          if (sim.steps.length > 1) {
            playTimer = setInterval(function () {
              if (simStep < sim.steps.length - 1) {
                simStep++;
                drawSvg();
                renderRunResult();
              } else {
                clearInterval(playTimer);
                playTimer = null;
              }
            }, 520);
          }
        }

        row.querySelector('#dfa-run-btn').onclick = startRun;

        var resWrap = document.createElement('div');
        resWrap.className = 'st-card';
        resWrap.style.padding = '10px';
        resWrap.style.border = '0';
        resWrap.style.background = 'transparent';
        panel.appendChild(resWrap);

        function renderRunResult() {
          resWrap.innerHTML = '';
          if (!sim) {
            resWrap.innerHTML = '<p class="st-hint">Nhập chuỗi rồi bấm <b>▶ Chạy chuỗi</b> để xem từng bước.</p>';
            return;
          }
          var stepCtrl = document.createElement('div');
          stepCtrl.className = 'st-row';
          stepCtrl.innerHTML =
            '<button type="button" class="sm" id="dfa-prev">◀ Lùi</button>' +
            '<button type="button" class="sm" id="dfa-next">Tiến ▶</button>' +
            '<button type="button" class="sm" id="dfa-play">⏯ Chiếu từng bước</button>' +
            '<span class="st-badge">Bước ' + simStep + '/' + Math.max(0, sim.steps.length - 1) + '</span>';
          resWrap.appendChild(stepCtrl);

          stepCtrl.querySelector('#dfa-prev').disabled = simStep <= 0;
          stepCtrl.querySelector('#dfa-next').disabled = simStep >= sim.steps.length - 1;
          stepCtrl.querySelector('#dfa-prev').onclick = function () {
            if (playTimer) { clearInterval(playTimer); playTimer = null; }
            if (simStep > 0) { simStep--; drawSvg(); renderRunResult(); }
          };
          stepCtrl.querySelector('#dfa-next').onclick = function () {
            if (playTimer) { clearInterval(playTimer); playTimer = null; }
            if (simStep < sim.steps.length - 1) { simStep++; drawSvg(); renderRunResult(); }
          };
          stepCtrl.querySelector('#dfa-play').onclick = animateRun;

          var tape = document.createElement('div');
          tape.className = 'st-tape';
          var chars = sim.word.length ? sim.word.split('') : ['ε'];
          chars.forEach(function (c, idx) {
            var cell = document.createElement('span');
            var activeIdx = simStep - 1;
            cell.className = 'st-cell' + (sim.word.length && idx === activeIdx ? ' cur' : (sim.word.length && idx < activeIdx ? ' done' : ''));
            cell.textContent = c;
            tape.appendChild(cell);
          });
          resWrap.appendChild(tape);

          var curStep = sim.steps[simStep];
          if (curStep) {
            var note = document.createElement('div');
            note.className = 'st-soft';
            note.textContent = curStep.note;
            resWrap.appendChild(note);
          }

          var verdict = document.createElement('div');
          verdict.className = 'st-badge ' + (sim.accepted ? 'ok' : 'bad');
          verdict.style.fontSize = '15px';
          verdict.style.padding = '10px 14px';
          verdict.style.borderRadius = '16px';
          verdict.textContent = (sim.accepted ? '✓ CHẤP NHẬN — ' : '✕ TỪ CHỐI — ') + sim.reason;
          resWrap.appendChild(verdict);
        }
        renderRunResult();
      } else if (S.subTab === 'batch') {
        panel.innerHTML =
          '<div class="st-field"><label for="dfa-batch">Danh sách chuỗi (mỗi dòng 1 chuỗi, gõ ε cho chuỗi rỗng)</label>' +
          '<textarea id="dfa-batch" rows="3" placeholder="b&#10;aabba&#10;abab&#10;bbbaa">' + escHtml(S.batch) + '</textarea></div>' +
          '<div class="st-row"><button type="button" class="primary" id="dfa-batch-run">Kiểm tra hàng loạt</button></div>' +
          '<div class="st-table-wrap" id="dfa-batch-out"></div>';
        var ta = panel.querySelector('#dfa-batch');
        var out = panel.querySelector('#dfa-batch-out');
        function runBatch() {
          S.batch = ta.value;
          persist();
          var lines = ta.value.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
          if (!lines.length) { out.innerHTML = '<div class="st-soft">Nhập ít nhất 1 chuỗi.</div>'; return; }
          var html = '<table class="st-table"><thead><tr><th>Chuỗi</th><th>Kết quả</th><th>Trạng thái cuối</th></tr></thead><tbody>';
          lines.forEach(function (w) {
            var r = runWord(S, w === 'ε' ? '' : w);
            var last = r.steps.length ? r.steps[r.steps.length - 1].states.map(function (id) { return stateLabel(S, id); }).join(',') : '∅';
            html += '<tr><td>' + escHtml(w) + '</td><td class="' + (r.accepted ? '' : 'miss') + '">' +
              (r.accepted ? '✓ Chấp nhận' : '✕ Từ chối') + '</td><td>{' + escHtml(last || '∅') + '}</td></tr>';
          });
          html += '</tbody></table>';
          out.innerHTML = html;
        }
        panel.querySelector('#dfa-batch-run').onclick = runBatch;
        if (S.batch.trim()) runBatch();
      } else if (S.subTab === 'delta') {
        var alpha = getAlphabet(S, S.mode === 'ε-NFA');
        if (!S.states.length || !alpha.length) {
          panel.innerHTML = '<p class="st-hint">Thêm trạng thái và cạnh có nhãn để hiện bảng hàm chuyển δ.</p>';
          return;
        }
        var wrap = document.createElement('div');
        wrap.className = 'st-table-wrap';
        var tbl = document.createElement('table');
        tbl.className = 'st-table';
        var thead = '<thead><tr><th>δ</th>' + alpha.map(function (sym) { return '<th data-ktex="' + escHtml(sym === 'ε' ? '\\varepsilon' : sym) + '"></th>'; }).join('') + '</tr></thead>';
        var tbody = '<tbody>' + S.states.map(function (s) {
          var prefix = (s.start ? '\\to ' : '') + (s.accept ? '* ' : '');
          var cells = alpha.map(function (sym) {
            var targets = moveSet(S, [s.id], sym).states;
            var miss = (S.mode === 'DFA' && targets.length === 0) ? ' class="miss"' : '';
            var tex = targets.length
              ? (S.mode === 'DFA' && targets.length === 1
                  ? stateLabel(S, targets[0])
                  : '\\{' + targets.map(function (id) { return stateLabel(S, id); }).join(', ') + '\\}')
              : '\\emptyset';
            return '<td' + miss + ' data-ktex="' + escHtml(tex) + '"></td>';
          }).join('');
          return '<tr><th data-ktex="' + escHtml(prefix + s.label) + '"></th>' + cells + '</tr>';
        }).join('') + '</tbody>';
        tbl.innerHTML = thead + tbody;
        wrap.appendChild(tbl);
        panel.appendChild(wrap);
        tbl.querySelectorAll('[data-ktex]').forEach(function (cell) {
          renderTex(cell, cell.getAttribute('data-ktex'), false);
        });
      } else if (S.subTab === 'subset') {
        var sub = subsetConstruction(S);
        if (sub.error) { panel.innerHTML = '<p class="st-hint">' + escHtml(sub.error) + '</p>'; return; }
        var info = document.createElement('div');
        info.className = 'st-badge ok';
        info.textContent = 'Tổng số trạng thái đạt được: ' + sub.totalStates;
        panel.appendChild(info);

        var wrapS = document.createElement('div');
        wrapS.className = 'st-table-wrap';
        var tblS = document.createElement('table');
        tblS.className = 'st-table';
        tblS.innerHTML = '<thead><tr><th>Tên</th><th>Tập trạng thái</th>' +
          sub.alpha.map(function (sym) { return '<th data-ktex="' + escHtml(sym) + '"></th>'; }).join('') +
          '</tr></thead><tbody>' +
          sub.rows.map(function (r) {
            var pfx = (r.isStart ? '\\to ' : '') + (r.isAccept ? '* ' : '');
            var setTex = r.labels.length ? '\\{' + r.labels.join(', ') + '\\}' : '\\emptyset';
            return '<tr><td data-ktex="' + escHtml(pfx + r.name) + '"></td><td data-ktex="' + escHtml(setTex) + '"></td>' +
              sub.alpha.map(function (sym) {
                var tr = r.trans[sym];
                var tTex = tr.name + '\\;(' + (tr.labels.length ? '\\{' + tr.labels.join(',') + '\\}' : '\\emptyset') + ')';
                return '<td data-ktex="' + escHtml(tTex) + '"></td>';
              }).join('') + '</tr>';
          }).join('') + '</tbody>';
        wrapS.appendChild(tblS);
        panel.appendChild(wrapS);
        tblS.querySelectorAll('[data-ktex]').forEach(function (cell) {
          renderTex(cell, cell.getAttribute('data-ktex'), false);
        });
      } else if (S.subTab === 'min') {
        var mn = minimizeDFA(S);
        if (mn.error) { panel.innerHTML = '<div class="st-badge bad">' + escHtml(mn.error) + '</div>'; return; }
        var hdr = document.createElement('div');
        hdr.className = 'st-badge ok';
        hdr.textContent = 'Số trạng thái tối thiểu: ' + mn.totalStates + (mn.addedDead ? ' (đã bù trạng thái chết ∅)' : '');
        panel.appendChild(hdr);

        var kbox = document.createElement('div');
        kbox.className = 'st-katex-box';
        mn.rounds.forEach(function (rd) {
          var line = document.createElement('div');
          var tex = 'P_{' + rd.step + '} = ' + rd.groups.map(function (g) {
            return '\\{' + g.join(', ') + '\\}';
          }).join(',\\; ');
          renderTex(line, tex, false);
          kbox.appendChild(line);
        });
        panel.appendChild(kbox);
      }
    }

    function drawAll() {
      drawSvg();
      updateHeaderControls();
      renderSubPanel();
    }

    // Pointer Events on SVG (mouse + touch + Apple Pencil)
    function onPointerDown(ev) {
      if (ev.button === 2) return;
      closePopover();
      var pt = svgPoint(ev);
      var edgeEl = ev.target.closest ? ev.target.closest('.dfa-edge') : null;
      var st = hitState(pt);

      if (!st && edgeEl) {
        openEdgePopover(edgeEl.getAttribute('data-from'), edgeEl.getAttribute('data-to'));
        return;
      }

      if (!st) {
        var id = nextStateId();
        var isFirst = S.states.length === 0;
        S.states.push({ id: id, label: id, x: Math.round(pt.x), y: Math.round(pt.y), start: isFirst, accept: false });
        sim = null;
        persist();
        drawAll();
        return;
      }

      if (svg.setPointerCapture) {
        try { svg.setPointerCapture(ev.pointerId); } catch (_) {}
      }
      drag = {
        pointerId: ev.pointerId,
        st: st,
        origX: st.x,
        origY: st.y,
        startPt: pt,
        moved: false,
        connect: S.connectMode,
        longTimer: setTimeout(function () {
          if (drag && !drag.moved && !drag.connect) {
            drag.longFired = true;
            openNodePopover(st);
          }
        }, 450)
      };
    }

    function onPointerMove(ev) {
      if (!drag || ev.pointerId !== drag.pointerId) return;
      var pt = svgPoint(ev);
      var dist = Math.hypot(pt.x - drag.startPt.x, pt.y - drag.startPt.y);
      if (dist > 6) {
        drag.moved = true;
        if (drag.longTimer) { clearTimeout(drag.longTimer); drag.longTimer = null; }
      }
      if (!drag.moved || drag.longFired) return;
      if (drag.connect) {
        drawSvg({ x1: drag.st.x, y1: drag.st.y, x2: pt.x, y2: pt.y });
      } else {
        drag.st.x = Math.round(pt.x);
        drag.st.y = Math.round(pt.y);
        drawSvg();
      }
    }

    function onPointerUp(ev) {
      if (!drag || ev.pointerId !== drag.pointerId) return;
      if (drag.longTimer) clearTimeout(drag.longTimer);
      var d = drag;
      drag = null;
      if (d.longFired) return;

      var pt = svgPoint(ev);
      if (d.connect) {
        var target = hitState(pt);
        drawSvg();
        if (target) openEdgePopover(d.st.id, target.id);
        return;
      }
      if (d.moved) {
        // If dropped directly onto another state, turn it into an edge A -> B and snap A back
        var other = S.states.find(function (s) {
          return s.id !== d.st.id && Math.hypot(pt.x - s.x, pt.y - s.y) <= 28;
        });
        if (other) {
          d.st.x = d.origX;
          d.st.y = d.origY;
          drawSvg();
          openEdgePopover(d.st.id, other.id);
          return;
        }
        persist();
        drawAll();
      } else {
        openNodePopover(d.st);
      }
    }

    function onContextMenu(ev) {
      ev.preventDefault();
      var pt = svgPoint(ev);
      var st = hitState(pt);
      if (st) openNodePopover(st);
    }

    svg.addEventListener('pointerdown', onPointerDown);
    svg.addEventListener('pointermove', onPointerMove);
    svg.addEventListener('pointerup', onPointerUp);
    svg.addEventListener('pointercancel', onPointerUp);
    svg.addEventListener('contextmenu', onContextMenu);

    root.querySelectorAll('[data-mode]').forEach(function (b) {
      b.onclick = function () {
        S.mode = b.getAttribute('data-mode');
        sim = null;
        persist();
        drawAll();
      };
    });

    root.querySelectorAll('[data-sub]').forEach(function (b) {
      b.onclick = function () {
        S.subTab = b.getAttribute('data-sub');
        persist();
        updateHeaderControls();
        renderSubPanel();
      };
    });

    connBtn.onclick = function () {
      S.connectMode = !S.connectMode;
      updateHeaderControls();
    };

    root.querySelector('#dfa-layout').onclick = function () {
      autoLayout(S, VB_W, VB_H);
      persist();
      drawSvg();
    };

    root.querySelectorAll('[data-preset]').forEach(function (b) {
      b.onclick = function () {
        var key = b.getAttribute('data-preset');
        var p = PRESETS[key];
        if (!p) return;
        S.mode = p.mode;
        S.states = cloneMachine(p).states;
        S.edges = cloneMachine(p).edges;
        S.word = p.word;
        S.batch = p.batch;
        sim = null;
        closePopover();
        persist();
        drawAll();
      };
    });

    root.querySelector('#dfa-clear').onclick = function () {
      S = defaultState();
      sim = null;
      closePopover();
      persist();
      drawAll();
    };

    drawAll();

    return {
      destroy: function () {
        if (playTimer) clearInterval(playTimer);
        svg.removeEventListener('pointerdown', onPointerDown);
        svg.removeEventListener('pointermove', onPointerMove);
        svg.removeEventListener('pointerup', onPointerUp);
        svg.removeEventListener('pointercancel', onPointerUp);
        svg.removeEventListener('contextmenu', onContextMenu);
        el.innerHTML = '';
      },
      reset: function () {
        if (playTimer) clearInterval(playTimer);
        S = defaultState();
        sim = null;
        closePopover();
        persist();
        drawAll();
      }
    };
  }

  if (typeof window !== 'undefined') {
    window.SCRATCH_TOOLS = window.SCRATCH_TOOLS || [];
    window.SCRATCH_TOOLS.push({
      id: 'dfa',
      name: 'Dựng máy',
      icon: '⚙️',
      phan: ['Automata và ngôn ngữ hình thức'],
      mount: mount
    });
  }
})();
