/* fig/t23.js (tự chứa, không thư viện ngoài) */
window.FIG = window.FIG || {};
(function () {
'use strict';
const FIG = window.FIG;
/* ---- tiện ích dùng chung (sao nguyên vào từng module, không thư viện ngoài) ---- */
const NS = 'http://www.w3.org/2000/svg', R = 20;
const S = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const T = (p, x, y, s, cls) => { const e = S('text', { x, y, class: cls || '' }, p); e.textContent = s; return e; };
const ease = t => 1 - Math.pow(1 - t, 3);
const CSS = `
.fg{overflow:visible}
.fg text{font:14px system-ui,-apple-system,"Segoe UI",sans-serif;fill:currentColor;text-anchor:middle;dominant-baseline:central}
.fg text.lb{fill:var(--c-s,currentColor);font-weight:700}
.fg text.sm{fill-opacity:.7}
.fg text.ok{fill:var(--c-ok,currentColor);font-weight:700}
.fg text.bad{fill:var(--c-bad,currentColor);font-weight:700}
.fg text.q{fill:var(--c-q,currentColor);font-weight:700}
.fg text.tl{text-anchor:start}
.fg .ed path{fill:none;stroke:currentColor;stroke-opacity:.55;stroke-width:1.7}
.fg .ed polygon{fill:currentColor;fill-opacity:.55}
.fg .ed.eps path{stroke-dasharray:5 4}
.fg .ed.on path{stroke:var(--c-ok,currentColor);stroke-opacity:1;stroke-width:3.2}
.fg .ed.on polygon{fill:var(--c-ok,currentColor);fill-opacity:1}
.fg .ed.off path{stroke:var(--c-bad,currentColor);stroke-opacity:.9;stroke-width:3}
.fg .st .main,.fg .st .acc{fill:none;stroke:var(--c-q,currentColor);stroke-width:2}
.fg .st .disc{fill:var(--c-q,currentColor);fill-opacity:0}
.fg .st.is-cur .disc{fill-opacity:.35}
.fg .st.win .disc{fill:var(--c-ok,currentColor);fill-opacity:.4}
.fg .st.lose .disc{fill:var(--c-bad,currentColor);fill-opacity:.4}
.fg .st.dim{opacity:.35}
.fg .st line,.fg .st polygon{stroke:currentColor;fill:currentColor;stroke-width:1.7}
.fg .tk{fill:var(--c-s,currentColor);stroke:currentColor;stroke-width:1.2}
.fg .sb rect{fill:none;stroke:currentColor;stroke-opacity:.5;stroke-width:1.5}
.fg .sb.done rect{fill:var(--c-s,currentColor);fill-opacity:.3}
.fg .sb.cur rect{stroke:var(--c-ok,currentColor);stroke-opacity:1;stroke-width:3}
.fg .sb.bad rect{fill:var(--c-bad,currentColor);fill-opacity:.4;stroke:var(--c-bad,currentColor);stroke-opacity:1}
.fg .cell rect{fill:none;stroke:currentColor;stroke-opacity:.35;stroke-width:1}
.fg .cell.new rect{fill:var(--c-q,currentColor);fill-opacity:.22}
.fg .cell.mk rect{fill:var(--c-bad,currentColor);fill-opacity:.28}
.fg .cell.eq rect{fill:var(--c-ok,currentColor);fill-opacity:.28}
.fg .hid{opacity:0}
.fg .fade{transition:opacity .3s ease-out}
.fg .is-hl{stroke-width:4;font-weight:800}
.fg g.is-hl .main,.fg g.is-hl path{stroke-width:4;stroke-opacity:1}
.fg text.is-hl{font-size:16px}
@media (prefers-reduced-motion:reduce){.fg .fade{transition:none}}
`;

function svgRoot(el, w, h, reduced) {
  el.textContent = '';
  const svg = S('svg', { viewBox: `0 0 ${w} ${h}`, width: '100%', class: 'fg', role: 'img', preserveAspectRatio: 'xMidYMid meet' }, el);
  svg.style.maxWidth = w + 'px'; svg.style.display = 'block'; svg.style.margin = '0 auto';
  const st = S('style', {}, svg); st.textContent = CSS;
  svg.__red = !!reduced;
  return svg;
}
function hlGen(svgGetter) {
  return (sym, on) => { const s = svgGetter(); if (!s) return; s.querySelectorAll('[data-sym="' + sym + '"]').forEach(e => e.classList.toggle('is-hl', !!on)); };
}
// tween: trả hàm huỷ
function tween(dur, fn, done) {
  let dead = false, t0 = null;
  const f = ts => { if (dead) return; if (t0 === null) t0 = ts; const u = Math.min(1, (ts - t0) / dur); fn(ease(u)); if (u < 1) requestAnimationFrame(f); else if (done) done(); };
  requestAnimationFrame(f);
  return () => { dead = true; };
}
const sortSet = a => [...new Set(a)].sort();
const setStr = a => a.length ? '{' + a.join(',') + '}' : '∅';

/* Graph: nodes {id:{x,y,acc,start('l'|'u'|'d'),lab}}, edges [{f,t,l,b,lp,eps}] */
function Graph(parent, nodes, edges) {
  const g = S('g', {}, parent), eg = S('g', {}, g), ng = S('g', {}, g), tg = S('g', {}, g);
  const N = {}, E = [];
  const rest = n => [n.x + 14, n.y - 14];
  for (const id in nodes) {
    const n = nodes[id], gr = S('g', { class: 'st', 'data-sym': 'q' }, ng);
    S('circle', { class: 'disc', cx: n.x, cy: n.y, r: R - 2 }, gr);
    S('circle', { class: 'main', cx: n.x, cy: n.y, r: R }, gr);
    const ring = S('circle', { class: 'acc', cx: n.x, cy: n.y, r: R - 5 }, gr);
    ring.style.display = n.acc ? '' : 'none';
    T(gr, n.x, n.y, n.lab || id);
    if (n.start) {
      const d = n.start, v = d === 'u' ? [0, 1] : d === 'd' ? [0, -1] : [1, 0];
      const x1 = n.x - v[0] * (R + 26), y1 = n.y - v[1] * (R + 26), x0 = n.x - v[0] * R, y0 = n.y - v[1] * R;
      S('line', { class: 'sa', x1, y1, x2: x0 - v[0] * 9, y2: y0 - v[1] * 9 }, gr);
      S('polygon', { class: 'sa', points: `${x0},${y0} ${x0 - v[0] * 10 - v[1] * 5},${y0 - v[1] * 10 + v[0] * 5} ${x0 - v[0] * 10 + v[1] * 5},${y0 - v[1] * 10 - v[0] * 5}` }, gr);
    }
    N[id] = { ...n, g: gr, ring };
  }
  const cub = (e, t) => { const u = 1 - t, [p0, c1, c2, p1] = [e.p0, e.c1, e.c2, e.p1]; return [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * p1[k]); };
  function addEdge(e) {
    const a = nodes[e.f], b = nodes[e.t], o = { ...e };
    if (e.f === e.t) {
      const s = e.lp === 'd' ? 1 : -1;
      o.p0 = [a.x - 9, a.y + s * (R - 1)]; o.p1 = [a.x + 9, a.y + s * (R - 1)];
      o.c1 = [a.x - 26, a.y + s * (R + 30)]; o.c2 = [a.x + 26, a.y + s * (R + 30)];
      o.lx = a.x; o.ly = a.y + s * 54;
    } else {
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, bend = e.b || 0;
      const m = [(a.x + b.x) / 2 + nx * bend, (a.y + b.y) / 2 + ny * bend];
      const tr = (c, q) => { const vx = m[0] - c.x, vy = m[1] - c.y, l = Math.hypot(vx, vy); return [c.x + vx / l * R, c.y + vy / l * R]; };
      o.p0 = tr(a); o.p1 = tr(b);
      o.c1 = [o.p0[0] + 2 / 3 * (m[0] - o.p0[0]), o.p0[1] + 2 / 3 * (m[1] - o.p0[1])];
      o.c2 = [o.p1[0] + 2 / 3 * (m[0] - o.p1[0]), o.p1[1] + 2 / 3 * (m[1] - o.p1[1])];
      const mid = cub(o, .5), sg = bend < 0 ? -1 : 1, off = e.lo === undefined ? 13 : e.lo;
      o.lx = mid[0] + nx * sg * off; o.ly = mid[1] + ny * sg * off;
    }
    const el = S('g', { class: 'ed' + (e.eps ? ' eps' : '') }, eg);
    S('path', { d: `M${o.p0} C${o.c1} ${o.c2} ${o.p1}` }, el);
    let tx = o.p1[0] - o.c2[0], ty = o.p1[1] - o.c2[1]; const tl = Math.hypot(tx, ty); tx /= tl; ty /= tl;
    const px = o.p1[0], py = o.p1[1];
    S('polygon', { points: `${px},${py} ${px - tx * 11 - ty * 5},${py - ty * 11 + tx * 5} ${px - tx * 11 + ty * 5},${py - ty * 11 - tx * 5}` }, el);
    o.lab = T(el, o.lx, o.ly, e.l, 'lb'); o.lab.setAttribute('data-sym', 'sym');
    o.el = el; E.push(o); return E.length - 1;
  }
  edges.forEach(addEdge);
  const api = {
    N, E, g, addEdge,
    find(f, t, l) { return E.findIndex(e => e.f === f && e.t === t && (l === undefined || e.l.split(',').map(s => s.trim()).includes(l))); },
    cur(ids) { for (const id in N) N[id].g.classList.toggle('is-cur', ids.includes(id)); },
    cls(ids, c, on) { ids.forEach(id => N[id] && N[id].g.classList.toggle(c, on !== false)); },
    clearCls(c) { for (const id in N) N[id].g.classList.remove(c); },
    on(idxs, c) { E.forEach((e, i) => { e.el.classList.remove('on', 'off'); }); idxs.forEach(i => i >= 0 && E[i].el.classList.add(c || 'on')); },
    showEdge(i, v) { E[i].el.style.opacity = v ? 1 : 0; },
    showNode(id, v) { N[id].g.style.opacity = v ? 1 : 0; },
    sa(id, v) { N[id].g.querySelectorAll('.sa').forEach(e => { e.style.display = v ? '' : 'none'; }); },
    acc(id, v) { N[id].ring.style.display = v ? '' : 'none'; },
    label(i, s) { E[i].lab.textContent = s; },
    tokens(ids) { tg.textContent = ''; ids.forEach(id => S('circle', { class: 'tk', cx: rest(N[id])[0], cy: rest(N[id])[1], r: 7 }, tg)); },
    // moves: [{e, from}] -> token chạy dọc cung e, xong gọi done
    hop(moves, dur, done) {
      const items = moves.map(m => {
        const e = E[m.e], a = N[e.f], b = N[e.t], pts = [rest(a), e.p0];
        for (let k = 1; k < 10; k++) pts.push(cub(e, k / 10));
        pts.push(e.p1, rest(b));
        return { c: S('circle', { class: 'tk', r: 7 }, tg), pts };
      });
      return tween(dur, u => items.forEach(it => {
        const f = u * (it.pts.length - 1), i = Math.min(it.pts.length - 2, Math.floor(f)), r = f - i;
        it.c.setAttribute('cx', it.pts[i][0] + (it.pts[i + 1][0] - it.pts[i][0]) * r);
        it.c.setAttribute('cy', it.pts[i][1] + (it.pts[i + 1][1] - it.pts[i][1]) * r);
      }), done);
    }
  };
  return api;
}
/* dải chữ đầu vào */
function Strip(parent, word, cx, y) {
  const w = 30, x0 = cx - word.length * w / 2, bs = [];
  [...word].forEach((ch, i) => {
    const g = S('g', { class: 'sb' }, parent);
    S('rect', { x: x0 + i * w + 2, y: y - 14, width: w - 4, height: 28, rx: 4 }, g);
    const t = T(g, x0 + i * w + w / 2, y, ch, 'lb'); t.setAttribute('data-sym', 'sym');
    bs.push(g);
  });
  return { set(n, bad) { bs.forEach((g, i) => { g.classList.toggle('done', i < n); g.classList.toggle('cur', i === n); g.classList.toggle('bad', bad === i); }); } };
}
/* hai hình nhỏ cạnh nhau cho bẫy: sai | đúng */
function trapPair(el, panels) {
  const svg = svgRoot(el, 360, 224, false); const col = [0, 190];
  panels.forEach((p, k) => {
    const g = S('g', { transform: `translate(${col[k]},0)` }, svg);
    T(g, 85, 12, p.title, k ? 'ok' : 'bad');
    Graph(S('g', { transform: 'translate(26,34)' }, g), p.nodes, p.edges);
    (p.notes || []).forEach((s, i) => T(g, 85, 192 + i * 18, s, 'sm'));
  });
}

/* ---- t23: tối thiểu hóa DFA bằng bảng khác biệt (aut-42) ---- */
const Q = ['A', 'B', 'C', 'D', 'E', 'F'], FIN = ['C', 'D', 'E'];
const DL = { A: { 0: 'B', 1: 'C' }, B: { 0: 'A', 1: 'D' }, C: { 0: 'E', 1: 'F' }, D: { 0: 'E', 1: 'F' }, E: { 0: 'E', 1: 'F' }, F: { 0: 'F', 1: 'F' } };
const pk = (p, q) => Q.indexOf(p) < Q.indexOf(q) ? p + q : q + p;
function table() {
  const mark = {}; let round = 0;
  const pairs = []; for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) pairs.push([Q[j], Q[i]]);
  pairs.forEach(([p, q]) => { if (FIN.includes(p) !== FIN.includes(q)) mark[p + q] = { r: 0, w: 'ε' }; });
  for (let ch = true; ch;) {
    ch = false; round++; const nw = {};
    pairs.forEach(([p, q]) => {
      if (mark[p + q] || nw[p + q]) return;
      for (const s of ['0', '1']) { const m = mark[pk(DL[p][s], DL[q][s])]; if (m) { nw[p + q] = { r: round, w: s + (m.w === 'ε' ? '' : m.w) }; ch = true; break; } }
    });
    Object.assign(mark, nw);
  }
  return { mark, pairs, rounds: round };
}
const TB = table();
const REACH = ['A', 'B', 'C', 'D', 'E', 'F'];
const CLS = { A: 0, B: 0, C: 1, D: 1, E: 1, F: 2 };
const TXT = ['', 'tới được từ A: đủ 6 nút', 'vòng 0: một nhận, một không → ε', 'vòng 1: đọc 1 rơi vào ô đã đánh dấu', 'vòng 2: không ô nào đổi, dừng', '6 nút → 3 nút'];
let V = null;
const X0 = 84, CW = 38, Y0 = 296, CH = 34;
function render(i, animate) {
  const g = V.g, red = V.svg.__red || !animate;
  g.clearCls('win'); g.clearCls('lose'); g.cur([]); g.on([]);
  if (i === 1) g.cls(REACH, 'win');
  if (i === 2) g.cur(FIN);
  if (i === 3) { g.cur(['A', 'B', 'F']); g.on(['A', 'B', 'F'].map(q => g.find(q, DL[q][1], '1'))); }
  if (i >= 4) { g.cls(['C', 'D', 'E'], 'win'); g.cls(['F'], 'lose'); g.cur(['A', 'B']); }
  let d = 0;
  TB.pairs.forEach(([p, q]) => {
    const c = V.cell[p + q], m = TB.mark[p + q];
    const shown = m ? (m.r === 0 ? i >= 2 : m.r === 1 ? i >= 3 : i >= 4) : i >= 4;
    const was = !c.t.classList.contains('hid');
    c.t.style.transitionDelay = (shown && !was && !red) ? (d++ * 45) + 'ms' : '0ms';
    c.t.classList.toggle('hid', !shown);
    c.g.classList.toggle('mk', !!m && shown); c.g.classList.toggle('eq', !m && i >= 4);
    c.t.textContent = m ? m.w : '≡';
    c.t.setAttribute('class', 'fade ' + (m ? 'bad' : 'ok') + (shown ? '' : ' hid'));
  });
  V.read.textContent = TXT[i];
  V.mer.style.transitionDelay = '0ms'; V.mer.classList.toggle('hid', i < 5);
  V.read2.textContent = i >= 4 ? 'lớp: {A,B}  {C,D,E}  {F}' : '';
}
FIG.t23 = {
  _tb: TB,
  mount(el, o) {
    const svg = svgRoot(el, 360, 612, o && o.reduced);
    const nodes = { A: { x: 50, y: 85, start: 'l' }, B: { x: 50, y: 185 }, C: { x: 135, y: 45, acc: true }, D: { x: 135, y: 205, acc: true }, E: { x: 225, y: 125, acc: true }, F: { x: 315, y: 125 } };
    const edges = [{ f: 'A', t: 'B', l: '0', b: 12 }, { f: 'B', t: 'A', l: '0', b: 12 }, { f: 'A', t: 'C', l: '1' }, { f: 'B', t: 'D', l: '1' },
      { f: 'C', t: 'E', l: '0' }, { f: 'D', t: 'E', l: '0' }, { f: 'E', t: 'E', l: '0', lp: 'u' }, { f: 'E', t: 'F', l: '1' },
      { f: 'C', t: 'F', l: '1', b: -60 }, { f: 'D', t: 'F', l: '1' }, { f: 'F', t: 'F', l: '0,1', lp: 'u' }];
    const g = Graph(svg, nodes, edges);
    const read = T(svg, 180, 238, '', 'q'), read2 = T(svg, 180, 258, '', 'ok');
    // bảng tam giác
    ['A', 'B', 'C', 'D', 'E'].forEach((q, c) => { const t = T(svg, X0 + c * CW + CW / 2, Y0 - 16, q, 'q'); t.setAttribute('data-sym', 'q'); });
    const cell = {};
    for (let r = 1; r < 6; r++) {
      const t = T(svg, X0 - 14, Y0 + (r - 1) * CH + CH / 2, Q[r], 'q'); t.setAttribute('data-sym', 'q');
      for (let c = 0; c < r; c++) {
        const gg = S('g', { class: 'cell' }, svg);
        S('rect', { x: X0 + c * CW, y: Y0 + (r - 1) * CH, width: CW, height: CH }, gg);
        const tx = T(gg, X0 + c * CW + CW / 2, Y0 + (r - 1) * CH + CH / 2, '', 'fade hid');
        cell[Q[c] + Q[r]] = { g: gg, t: tx };
      }
    }
    // DFA tối thiểu
    const mer = S('g', { class: 'fade hid', transform: 'translate(0,490)' }, svg);
    Graph(mer, { AB: { x: 75, y: 75, start: 'l' }, CDE: { x: 190, y: 75, acc: true }, F: { x: 300, y: 75 } },
      [{ f: 'AB', t: 'AB', l: '0', lp: 'u' }, { f: 'AB', t: 'CDE', l: '1' }, { f: 'CDE', t: 'CDE', l: '0', lp: 'u' }, { f: 'CDE', t: 'F', l: '1' }, { f: 'F', t: 'F', l: '0,1', lp: 'u' }]);
    V = { svg, g, read, read2, cell, mer }; this.step(0);
  },
  step(i) { const p = V.last === undefined ? -9 : V.last; V.last = i; render(i, i === p + 1); },
  hl: (s, on) => { if (V) hlGen(() => V.svg)(s, on); },
  trap(el, k) {
    const ab = { A: { x: 30, y: 60 }, B: { x: 130, y: 60 } }, ee = [{ f: 'A', t: 'B', l: '0', b: 12 }, { f: 'B', t: 'A', l: '0', b: 12 }];
    if (k === 0) trapPair(el, [
      { title: 'Sai: A≠B vì δ khác nút', nodes: ab, edges: ee, notes: ['A→B, B→A: tên khác', 'tách nhầm, ra 4 lớp'] },
      { title: 'Đúng: xét cặp đích', nodes: ab, edges: ee, notes: ['0: (A,B) → (B,A)', 'cùng một cặp, chưa tách'] }]);
    else trapPair(el, [
      { title: 'Sai: giữ nút thừa Z', nodes: { A: { x: 30, y: 60, start: 'l' }, B: { x: 130, y: 60, acc: true }, Z: { x: 130, y: 130 } }, edges: [{ f: 'A', t: 'B', l: '0' }], notes: ['Z không có cung vào', 'đếm thừa 1 trạng thái'] },
      { title: 'Đúng: xóa Z trước', nodes: { A: { x: 30, y: 60, start: 'l' }, B: { x: 130, y: 60, acc: true } }, edges: [{ f: 'A', t: 'B', l: '0' }], notes: ['duyệt từ A, bỏ Z', 'rồi mới lập bảng'] }]);
  }
};

})();
