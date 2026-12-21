/* fig/t20.js (tự chứa, không thư viện ngoài) */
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

/* ---- t20: ε-NFA aut-07, chạy "abab" ---- */
const D = { q0: { a: ['q0'], 'ε': ['q1'] }, q1: { b: ['q2'] }, q2: { 'ε': ['q1', 'q3'] }, q3: { a: ['q3'] } };
const WORD = 'abab';
function clo(set) {
  const out = [...set], mv = [];
  for (let k = 0; k < out.length; k++) for (const t of (D[out[k]]['ε'] || [])) if (!out.includes(t)) { out.push(t); mv.push([out[k], t, 'ε']); }
  return { set: sortSet(out), mv };
}
function frames() {
  const f0 = clo(['q0']), fr = [{ set: ['q0'], A: [], B: [], mid: ['q0'] }, { set: f0.set, A: [], B: f0.mv, mid: ['q0'] }];
  for (let i = 0; i < WORD.length; i++) {
    const prev = fr[i + 1], a = WORD[i], A = [], nx = [];
    prev.set.forEach(p => (D[p][a] || []).forEach(q => { A.push([p, q, a]); nx.push(q); }));
    const c = clo(nx); fr.push({ set: c.set, A, B: c.mv, mid: sortSet(nx) });
  }
  return fr;   // fr[i] = trạng thái hình sau bước i (i = 0..5)
}
const FR = frames();
let V = null, cancel = [];
function render(i, animate) {
  cancel.forEach(c => c()); cancel = [];
  const g = V.g;
  if (i >= 6) { // kết luận ngôn ngữ
    g.cur([]); g.tokens([]); g.on(g.E.map((e, k) => k), 'on'); g.clearCls('win'); g.clearCls('lose');
    V.strip.set(WORD.length, WORD.length - 1);
    V.read.textContent = 'L = a* b⁺ a*  ⇒ abab ∉ L'; V.read.setAttribute('class', 'ok'); return;
  }
  const f = FR[i], dead = f.set.length === 0, used = Math.max(0, i - 1);
  const iA = f.A.map(([p, q, s]) => g.find(p, q, s)), iB = f.B.map(([p, q]) => g.find(p, q, 'ε'));
  g.clearCls('win'); g.clearCls('lose');
  V.strip.set(used, dead ? used - 1 : undefined);
  const fin = () => {
    g.tokens(f.set); g.cur(f.set); g.on(iA.concat(iB));
    if (dead) g.cls(['q0', 'q1', 'q2', 'q3'], 'lose');
    V.read.textContent = (i === 0 ? 'S = {q0}' : i === 1 ? 'S₀ = ε-bao đóng(q0) = ' + setStr(f.set) : 'S' + (i - 1) + ' = ' + setStr(f.set) + (dead ? '  kẹt, từ chối' : ''));
    V.read.setAttribute('class', dead ? 'bad' : 'q');
  };
  if (!animate || V.svg.__red) { fin(); return; }
  const prev = FR[i - 1];
  g.cur(prev.set); g.on(iA);
  const phaseB = () => {
    g.tokens(f.mid); g.cur(f.set); g.on(iA.concat(iB));
    if (!iB.length) { fin(); return; }
    cancel.push(g.hop(iB.map(e => ({ e })), 280, fin));
  };
  if (dead) { g.tokens(prev.set); cancel.push(tween(350, () => {}, fin)); return; }
  if (!iA.length) { g.tokens(prev.set); phaseB(); return; }
  g.tokens([]);
  cancel.push(g.hop(iA.map(e => ({ e })), 300, phaseB));
}
FIG.t20 = {
  _frames: FR,
  mount(el, o) {
    const svg = svgRoot(el, 360, 235, o && o.reduced);
    const nodes = { q0: { x: 50, y: 130, start: 'l' }, q1: { x: 140, y: 130 }, q2: { x: 230, y: 130 }, q3: { x: 318, y: 130, acc: true } };
    const edges = [
      { f: 'q0', t: 'q0', l: 'a', lp: 'u' }, { f: 'q0', t: 'q1', l: 'ε', eps: true }, { f: 'q1', t: 'q2', l: 'b' },
      { f: 'q2', t: 'q1', l: 'ε', eps: true, b: 34 }, { f: 'q2', t: 'q3', l: 'ε', eps: true }, { f: 'q3', t: 'q3', l: 'a', lp: 'u' }];
    const strip = Strip(svg, WORD, 180, 24);
    const g = Graph(svg, nodes, edges);
    const read = T(svg, 180, 215, '', 'q');
    V = { svg, g, strip, read }; this.step(0);
  },
  step(i) { const p = V.cur === undefined ? -9 : V.cur; V.cur = i; render(i, i === p + 1 && i >= 1 && i <= 5); },
  hl: (s, on) => { if (V) hlGen(() => V.svg)(s, on); },
  trap(el, k) {
    const dfaNodes = { q0: { x: 40, y: 85, start: 'l' }, q1: { x: 135, y: 85 } };
    if (k === 0) trapPair(el, [
      { title: 'Sai: quên q1 trong S₀', nodes: dfaNodes, edges: [{ f: 'q0', t: 'q1', l: 'ε', eps: true }], notes: ['S₀ = {q0}', 'đọc b → ∅, kẹt'] },
      { title: 'Đúng: S₀ có cả q1', nodes: dfaNodes, edges: [{ f: 'q0', t: 'q1', l: 'ε', eps: true }], notes: ['S₀ = {q0,q1}', 'đọc b → {q2} → …'] }]);
    else trapPair(el, [
      { title: 'Sai: đọc xong bỏ ε', nodes: dfaNodes, edges: [{ f: 'q0', t: 'q1', l: 'b' }], notes: ['δ(q1,b) = {q2}', 'dừng ở {q2}'] },
      { title: 'Đúng: thêm bao đóng ε', nodes: dfaNodes, edges: [{ f: 'q0', t: 'q1', l: 'b' }], notes: ['{q2} + ε → {q1,q2,q3}', 'q3 ∈ F nên nhận'] }]);
  }
};

})();
