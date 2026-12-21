/* fig/t21.js (tự chứa, không thư viện ngoài) */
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

/* ---- t21: NFA → DFA, bảng tập con đầy đủ, aut-26 ---- */
const NFA = { q0: { a: ['q1', 'q2'] }, q1: { b: ['q1'] }, q2: { a: ['q2'], b: ['q0'] } };
const ACC = ['q1'], SIG = ['a', 'b'];
function subset() {
  const names = 'ABCDEFGH', key = s => s.join(','), rows = [], idx = {};
  const add = s => { const k = key(s); if (!(k in idx)) { idx[k] = rows.length; rows.push({ set: s, name: names[rows.length], to: {}, used: [] }); } return idx[k]; };
  add(['q0']);
  for (let r = 0; r < rows.length; r++) {
    for (const c of SIG) {
      const nx = [], used = [];
      rows[r].set.forEach(p => ((NFA[p] || {})[c] || []).forEach(q => { nx.push(q); used.push([p, q, c]); }));
      rows[r].to[c] = add(sortSet(nx)); rows[r].used.push(...used);
    }
  }
  rows.forEach(r => { r.acc = r.set.some(q => ACC.includes(q)); });
  return rows;
}
const ROWS = subset();
const GROUPS = [[0], [1], [2, 3], [4, 5]];   // hàng điền ở bước 1..4
const fillAt = ROWS.map((r, k) => GROUPS.findIndex(g => g.includes(k)) + 1);
const discAt = ROWS.map((r, k) => k === 0 ? 1 : Math.min(...ROWS.map((q, j) => (SIG.some(c => q.to[c] === k) ? fillAt[j] : 99))));
let V = null, cancel = [];
const RY = 247, RH = 28, CX = [10, 130, 240, 350];
function render(i, animate) {
  const g = V.g, red = V.svg.__red || !animate;
  const used = [], cur = [];
  ROWS.forEach((r, k) => { if (fillAt[k] === i) { r.used.forEach(u => used.push(g.find(u[0], u[1], u[2]))); r.set.forEach(q => cur.push(q)); } });
  g.on(used); g.cur(cur);
  let d = 0;
  const show = (el, v, fresh) => {
    const was = !el.classList.contains('hid');
    el.style.transitionDelay = (v && !was && !red) ? (d++ * 45) + 'ms' : '0ms';
    el.classList.toggle('hid', !v);
    el.classList.toggle('new', !!fresh);
  };
  ROWS.forEach((r, k) => {
    const c = V.cells[k];
    show(c.n, discAt[k] <= i, discAt[k] === i);
    SIG.forEach((s, j) => show(c[s], fillAt[k] <= i, fillAt[k] === i));
    c.n.querySelector('text').setAttribute('class', i >= 5 && r.acc ? 'ok' : 'q');
  });
  V.dfa.style.transitionDelay = '0ms'; V.dfa.classList.toggle('hid', i < 5);
  V.note.textContent = i < 5 ? '' : 'vòng đôi: tập chứa q1 ∈ F';
  if (i >= 5) g.on([]);
}
FIG.t21 = {
  _rows: ROWS,
  mount(el, o) {
    const svg = svgRoot(el, 360, 695, o && o.reduced);
    const nodes = { q0: { x: 50, y: 100, start: 'l' }, q1: { x: 190, y: 62, acc: true }, q2: { x: 190, y: 138 } };
    const edges = [{ f: 'q0', t: 'q1', l: 'a', b: -1 }, { f: 'q0', t: 'q2', l: 'a', b: 14 }, { f: 'q1', t: 'q1', l: 'b', lp: 'u' },
      { f: 'q2', t: 'q2', l: 'a', lp: 'd' }, { f: 'q2', t: 'q0', l: 'b', b: 14 }];
    const g = Graph(svg, nodes, edges);
    // bảng
    T(svg, 70, RY - 14 - 14, 'Tập con', 'sm'); T(svg, 185, RY - 28, 'a', 'lb').setAttribute('data-sym', 'sym'); T(svg, 295, RY - 28, 'b', 'lb').setAttribute('data-sym', 'sym');
    const cells = ROWS.map((r, k) => {
      const y = RY + k * RH, c = {};
      const mk = (x0, x1, txt, cls) => { const e = S('g', { class: 'cell fade hid' }, svg); S('rect', { x: x0, y, width: x1 - x0, height: RH }, e); const t = T(e, (x0 + x1) / 2, y + RH / 2, txt, cls); return e; };
      c.n = mk(CX[0], CX[1], r.name + ' ' + setStr(r.set), 'q');
      c.n.querySelector('text').setAttribute('data-sym', 'q');
      SIG.forEach((s, j) => { const t = ROWS[r.to[s]]; c[s] = mk(CX[j + 1], CX[j + 2], setStr(t.set) + '=' + t.name, ''); });
      return c;
    });
    svg.querySelectorAll('.cell').forEach(e => { e.style.opacity = ''; });
    // DFA
    const dg = S('g', { class: 'fade hid', transform: 'translate(0,435)' }, svg);
    const dn = { A: { x: 38, y: 105, start: 'l' }, B: { x: 118, y: 34, acc: true }, C: { x: 118, y: 158 }, D: { x: 215, y: 118 }, E: { x: 290, y: 34, acc: true }, F: { x: 312, y: 108, acc: true } };
    const de = [{ f: 'A', t: 'B', l: 'a' }, { f: 'A', t: 'C', l: 'b' }, { f: 'B', t: 'D', l: 'a' }, { f: 'B', t: 'E', l: 'b', b: 12 },
      { f: 'C', t: 'C', l: 'a,b', lp: 'd' }, { f: 'D', t: 'D', l: 'a', lp: 'u' }, { f: 'D', t: 'A', l: 'b' }, { f: 'E', t: 'B', l: 'a', b: 12 },
      { f: 'E', t: 'F', l: 'b' }, { f: 'F', t: 'C', l: 'a', b: -45 }, { f: 'F', t: 'F', l: 'b', lp: 'd' }];
    Graph(dg, dn, de);
    const note = T(svg, 180, 688, '', 'ok');
    V = { svg, g, cells, dfa: dg, note }; this.step(0);
  },
  step(i) { const p = V.last === undefined ? -9 : V.last; V.last = i; render(i, i === p + 1); },
  hl: (s, on) => { if (V) hlGen(() => V.svg)(s, on); },
  trap(el, k) {
    const nd = { A: { x: 40, y: 80, start: 'l' }, B: { x: 135, y: 80, acc: true } };
    if (k === 0) trapPair(el, [
      { title: 'Sai: bỏ ô ∅', nodes: nd, edges: [{ f: 'A', t: 'B', l: 'a' }], notes: ['A đọc b: ô trống', 'DFA thiếu cung b'] },
      { title: 'Đúng: ∅ thành nút chết', nodes: { ...nd, C: { x: 135, y: 125 } }, edges: [{ f: 'A', t: 'B', l: 'a' }, { f: 'A', t: 'C', l: 'b' }], notes: ['A đọc b → ∅ = C', 'C tự lặp với a và b'] }]);
    else trapPair(el, [
      { title: 'Sai: nhận khi S = F', nodes: { A: { x: 40, y: 80 }, B: { x: 135, y: 80 } }, edges: [], notes: ['{q1,q2} ≠ {q1}', 'B bị loại nhầm'] },
      { title: 'Đúng: S ∩ F ≠ ∅', nodes: { A: { x: 40, y: 80 }, B: { x: 135, y: 80, acc: true } }, edges: [], notes: ['{q1,q2} chứa q1', 'B nhận (vòng đôi)'] }]);
  }
};

})();
