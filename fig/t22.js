/* fig/t22.js (tự chứa, không thư viện ngoài) */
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

/* ---- t22: NFA/DFA → regex bằng khử trạng thái (aut-21) ---- */
const RESULT = '(b+ab)*aa(a+b)*';
// trạng thái hình sau mỗi bước: cung nào hiện, nhãn, cung nào tô, nút nào hiện
const ST = [
  { nodes: ['q0', 'q1', 'q2'], edges: { e0: 'a', e1: 'a', e2: 'b', e3: 'b', e4: 'a,b' }, on: [], start: 'q0', acc: ['q2'], txt: 'DFA gốc, nhận khi tới q2' },
  { nodes: ['S', 'q0', 'q1', 'q2', 'T'], edges: { e0: 'a', e1: 'a', e2: 'b', e3: 'b', e4: 'a+b', e5: 'ε', e6: 'ε' }, on: ['e5', 'e6'], start: 'S', acc: ['T'], txt: 'thêm S đầu, T cuối, nối bằng ε' },
  { nodes: ['S', 'q0', 'q2', 'T'], edges: { e3: 'b+ab', e4: 'a+b', e5: 'ε', e6: 'ε', e7: 'aa' }, on: ['e3', 'e7'], start: 'S', acc: ['T'], txt: 'xóa q1: q0→q2 = aa, vòng q0 = b+ab' },
  { nodes: ['S', 'q0', 'T'], edges: { e3: 'b+ab', e5: 'ε', e8: 'aa(a+b)*' }, on: ['e8'], start: 'S', acc: ['T'], txt: 'xóa q2: q0→T = aa(a+b)*' },
  { nodes: ['S', 'T'], edges: { e9: RESULT }, on: ['e9'], start: 'S', acc: ['T'], txt: 'xóa q0, còn một cung S→T' }
];
const ELIM = { 2: { m1: [0, 0], m2: [1, 2] }, 3: { m1: [7], m2: [6] }, 4: { m1: [5], m2: [8] } };   // chỉ số cung token chạy qua
let V = null, cancel = [];
function apply(i) {
  const g = V.g, s = ST[i];
  for (const id in g.N) { g.showNode(id, s.nodes.includes(id)); g.sa(id, id === s.start); g.acc(id, s.acc.includes(id)); }
  g.E.forEach((e, k) => { const key = 'e' + k, vis = key in s.edges; g.showEdge(k, vis); if (vis) g.label(k, s.edges[key]); });
  g.on(s.on.map(k => +k.slice(1)));
  V.read.textContent = s.txt; V.read.setAttribute('class', i === 4 ? 'ok' : 'q');
  V.read2.textContent = i === 4 ? 'L(M) = ' + RESULT : '';
}
function render(i, animate) {
  cancel.forEach(c => c()); cancel = [];
  const g = V.g, el = ELIM[i];
  if (!animate || V.svg.__red || !el) { apply(i); return; }
  apply(i - 1); g.tokens([]);
  g.on(el.m1.concat(el.m2));
  cancel.push(g.hop(el.m1.map(e => ({ e })), 280, () => {
    cancel.push(g.hop(el.m2.map(e => ({ e })), 280, () => { g.tokens([]); apply(i); }));
  }));
}
FIG.t22 = {
  mount(el, o) {
    const svg = svgRoot(el, 360, 185, o && o.reduced);
    const nodes = { S: { x: 48, y: 95, start: 'l' }, q0: { x: 115, y: 95 }, q1: { x: 192, y: 95 }, q2: { x: 266, y: 95 }, T: { x: 330, y: 95, acc: true } };
    const edges = [
      { f: 'q0', t: 'q1', l: 'a', b: 1 }, { f: 'q1', t: 'q2', l: 'a' }, { f: 'q1', t: 'q0', l: 'b', b: 30 },
      { f: 'q0', t: 'q0', l: 'b', lp: 'u' }, { f: 'q2', t: 'q2', l: 'a,b', lp: 'u' },
      { f: 'S', t: 'q0', l: 'ε', eps: true }, { f: 'q2', t: 'T', l: 'ε', eps: true },
      { f: 'q0', t: 'q2', l: 'aa', b: 1 }, { f: 'q0', t: 'T', l: 'aa(a+b)*', b: 1 }, { f: 'S', t: 'T', l: RESULT, b: 1 }];
    const g = Graph(svg, nodes, edges);
    const read = T(svg, 180, 150, '', 'q'), read2 = T(svg, 180, 172, '', 'ok');
    V = { svg, g, read, read2 }; this.step(0);
  },
  step(i) { const p = V.last === undefined ? -9 : V.last; V.last = i; render(i, i === p + 1); },
  hl: (s, on) => { if (V) hlGen(() => V.svg)(s, on); },
  trap(el, k) {
    const n = { q0: { x: 30, y: 85, start: 'l' }, q2: { x: 140, y: 85, acc: true } };
    if (k === 0) trapPair(el, [
      { title: 'Sai: bỏ ab ở vòng q0', nodes: n, edges: [{ f: 'q0', t: 'q0', l: 'b', lp: 'u' }, { f: 'q0', t: 'q2', l: 'aa' }], notes: ['(b)* aa …', 'mất chuỗi abaa'] },
      { title: 'Đúng: vòng q0 = b+ab', nodes: n, edges: [{ f: 'q0', t: 'q0', l: 'b+ab', lp: 'u' }, { f: 'q0', t: 'q2', l: 'aa' }], notes: ['(b+ab)* aa …', 'nhận abaa'] }]);
    else trapPair(el, [
      { title: 'Sai: R·∅ = R', nodes: n, edges: [{ f: 'q0', t: 'q2', l: 'R∅' }], notes: ['nối với ∅ = đường chết', 'tập rỗng, không phải R'] },
      { title: 'Đúng: R·ε = R, R·∅ = ∅', nodes: n, edges: [{ f: 'q0', t: 'q2', l: 'Rε' }], notes: ['ε giữ nguyên R', '∅ làm cả đường biến mất'] }]);
  }
};

})();
