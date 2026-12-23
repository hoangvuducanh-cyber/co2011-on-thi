/* Máy ra đề số mới, phần Automata: tự dựng máy, tự chạy, tự tìm chuỗi phản ví dụ. */
(function () {
  var T = String.raw, K = SINH.them, f = SINH.f;

  /* ---------- lõi: NFA {n, s, F:[], d:[{chữ:[đích]}], e:[[đích ε]]}, DFA {n, d:[[..]], F:[bool]} (ô đầu là 0) ---------- */
  function dong(N, S) { var o = S.slice(), i = 0, x; while (i < o.length) { x = o[i++]; (N.e[x] || []).forEach(function (y) { if (o.indexOf(y) < 0) o.push(y); }); } return o.sort(function (a, b) { return a - b; }); }
  function buoc(N, S, c) { var o = []; S.forEach(function (x) { (N.d[x][c] || []).forEach(function (y) { if (o.indexOf(y) < 0) o.push(y); }); }); return dong(N, o); }
  function vet(N, w) { var S = dong(N, [N.s]), L = [S]; w.split('').forEach(function (c) { S = buoc(N, S, c); L.push(S); }); return L; }
  function nhanN(N, w) { var L = vet(N, w); return L[L.length - 1].some(function (x) { return N.F.indexOf(x) >= 0; }); }
  function det(N, sg) {
    var Q = [dong(N, [N.s])], id = {}, d = [], i, j; id[Q[0].join()] = 0;
    for (i = 0; i < Q.length; i++) { d[i] = []; for (j = 0; j < sg.length; j++) { var S = buoc(N, Q[i], sg[j]), k = S.join(); if (id[k] === undefined) { id[k] = Q.length; Q.push(S); } d[i][j] = id[k]; } }
    return { n: Q.length, d: d, F: Q.map(function (S) { return S.some(function (x) { return N.F.indexOf(x) >= 0; }); }), tap: Q };
  }
  function gop(D) { // tối thiểu hóa, giữ lại từng vòng tách nhóm
    var L = D.F.map(function (x) { return x ? 1 : 0; }), V = [L.slice()], n = 0, i;
    for (;;) {
      var id = {}, m = 0, M = L.map(function (x, q) { var k = x + '|' + D.d[q].map(function (y) { return L[y]; }).join(); if (id[k] === undefined) id[k] = m++; return id[k]; });
      if (m === new Set(L).size) break;
      L = M; V.push(L.slice());
    }
    var ten = {}, hang = [0], d = [], F = []; ten[L[0]] = 0; // đánh số lại theo thứ tự đi từ ô đầu
    for (i = 0; i < hang.length; i++) { d[i] = D.d[hang[i]].map(function (y) { if (ten[L[y]] === undefined) { ten[L[y]] = hang.length; hang.push(y); } return ten[L[y]]; }); F[i] = D.F[hang[i]]; }
    return { n: hang.length, d: d, F: F, lop: L, vong: V };
  }
  function chay(D, w, sg) { var q = 0; w.split('').forEach(function (c) { q = D.d[q][sg.indexOf(c)]; }); return q; }
  function nhan(D, w, sg) { return D.F[chay(D, w, sg)]; }
  function chet(D) { // ô chết: từ đó không bao giờ tới ô nhận
    var song = D.F.slice(), doi = true;
    while (doi) { doi = false; D.d.forEach(function (r, q) { if (!song[q] && r.some(function (y) { return song[y]; })) { song[q] = true; doi = true; } }); }
    return song.map(function (x) { return !x; });
  }
  function chungCu(A, B, sg) { // chuỗi ngắn nhất A nhận mà B không nhận
    var id = { '0,0': 1 }, H = [[0, 0, '']], i, j;
    for (i = 0; i < H.length; i++) { var x = H[i]; if (A.F[x[0]] && !B.F[x[1]]) return x[2]; for (j = 0; j < sg.length; j++) { var u = A.d[x[0]][j], v = B.d[x[1]][j], k = u + ',' + v; if (!id[k]) { id[k] = 1; H.push([u, v, x[2] + sg[j]]); } } }
    return null;
  }
  function lech(A, B, sg, dai) { // số chuỗi dài tới dai mà hai máy trả lời khác nhau
    var M = { '0,0': 1 }, s = 0, t;
    for (t = 0; t <= dai; t++) { var m = {}; Object.keys(M).forEach(function (k) { var z = k.split(','); if (A.F[z[0]] !== B.F[z[1]]) s += M[k]; sg.forEach(function (_, j) { var kk = A.d[z[0]][j] + ',' + B.d[z[1]][j]; m[kk] = (m[kk] || 0) + M[k]; }); }); M = m; }
    return s;
  }
  // biểu thức chính quy: chữ, + là hoặc, * lặp, e là ε
  var NHO = {};
  function reN(s) {
    var N = { n: 0, d: [], e: [], F: [] }, i = 0;
    function o() { N.d.push({}); N.e.push([]); return N.n++; }
    function cong() { var a = nhan2(); while (s[i] === '+') { i++; var b = nhan2(), u = o(), v = o(); N.e[u].push(a[0], b[0]); N.e[a[1]].push(v); N.e[b[1]].push(v); a = [u, v]; } return a; }
    function nhan2() { var a = sao(); while (i < s.length && s[i] !== '+' && s[i] !== ')') { var b = sao(); N.e[a[1]].push(b[0]); a = [a[0], b[1]]; } return a; }
    function sao() { var a; if (s[i] === '(') { i++; a = cong(); i++; } else { var u = o(), v = o(); if (s[i] === 'e') N.e[u].push(v); else N.d[u][s[i]] = [v]; i++; a = [u, v]; } while (s[i] === '*') { i++; var p = o(), q = o(); N.e[p].push(a[0], q); N.e[a[1]].push(a[0], q); a = [p, q]; } return a; }
    var z = cong(); N.s = z[0]; N.F = [z[1]]; return N;
  }
  function re(s, sg) { var k = s + '|' + sg.join(''); return NHO[k] || (NHO[k] = gop(det(reN(s), sg))); }
  function retex(s) { return s.replace(/e/g, T`\varepsilon `).replace(/\*/g, '^*'); }
  function chu(w) { return w ? '$' + w + '$' : T`$\varepsilon$`; }
  function boc(r, sg, a, b) { var n = r.i(a, b), w = ''; while (n--) w += r.c(sg); return w; }
  function tapT(S, ten) { return S.length ? T`\{${S.map(function (x) { return ten ? ten[x] : 'q_' + x; }).join(',')}\}` : T`\emptyset`; }

  /* ---------- vẽ máy tối đa 3 ô ---------- */
  function ve(n, E, F, o) { // E: [[từ, đến, 'a, b']]
    var L = [[[50, 100]], [[22, 105], [78, 105]], [[14, 64], [86, 64], [50, 222, 'b']]][n - 1], q = {}, co = {};
    E.forEach(function (e) { co[e[0] + '>' + e[1]] = 1; });
    L.forEach(function (z, i) { q['q' + i] = z; });
    return Object.assign({ k: 'auto', h: n === 3 ? 285 : 165, q: q, s: 'q0', f: F.map(function (x) { return 'q' + x; }), e: E.map(function (e) { return ['q' + e[0], 'q' + e[1], e[2], 0, undefined].concat(e[0] !== e[1] && co[e[1] + '>' + e[0]] ? [n === 3 ? 13 : 20] : []); }) }, o || {}); // đi về hai chiều thì cong nhẹ cho nhãn khỏi dính nhau
  }
  function canh(n, sg, dich) { var M = {}, L = []; for (var q = 0; q < n; q++) sg.concat(['ε']).forEach(function (c) { dich(q, c).forEach(function (y) { var k = q + '>' + y; if (!M[k]) { M[k] = [q, y, []]; L.push(M[k]); } M[k][2].push(c); }); }); return L.map(function (e) { return [e[0], e[1], e[2].join(', ')]; }); }
  function veN(N, sg, o) { return ve(N.n, canh(N.n, sg, function (q, c) { return c === 'ε' ? N.e[q] : N.d[q][c] || []; }), N.F, o); }
  function veD(D, sg, o) { var c = chet(D), S = []; D.F.forEach(function (_, q) { if (!c[q]) S.push(q); }); if (S.length > 3 || S.some(function (q, i) { return q !== i; })) return null; return ve(S.length, canh(S.length, sg, function (q, a) { return a === 'ε' ? [] : [D.d[q][sg.indexOf(a)]].filter(function (y) { return !c[y]; }); }), S.filter(function (q) { return D.F[q]; }), o); }
  function moN(N, sg) { // tả máy bằng chữ, cho giấy nháp và người đọc màn hình
    var L = []; for (var q = 0; q < N.n; q++) { sg.forEach(function (c) { if ((N.d[q][c] || []).length) L.push(T`$\delta(q_${q},${c})=${tapT(N.d[q][c])}$`); }); if (N.e[q].length) L.push(T`$\delta(q_${q},\varepsilon)=${tapT(N.e[q])}$`); }
    return T`Ô đầu $q_0$, ô nhận ${N.F.map(function (x) { return '$q_' + x + '$'; }).join(', ')}. ` + L.join('; ');
  }
  function bocN(r, sg, eps) { // NFA 3 ô, ô nào cũng tới được
    var N = { n: 3, s: 0, d: [], e: [[], [], []], F: [r.c([1, 2])] }, q, hai = 0;
    for (q = 0; q < 3; q++) { N.d[q] = {}; sg.forEach(function (c) { var m = r.c([0, 1, 1, 1, 2]); N.d[q][c] = r.lay([0, 1, 2], m).sort(); if (m === 2) hai++; }); }
    if (eps) { var u = r.i(0, 2), v = r.c([0, 1, 2].filter(function (x) { return x !== u; })); N.e[u] = [v]; }
    var S = dong(N, [0]), i, moi; for (i = 0; i < 3; i++) { moi = S; sg.forEach(function (c) { moi = moi.concat(buoc(N, S, c)); }); S = moi.filter(function (x, j) { return moi.indexOf(x) === j; }); }
    return S.length === 3 && (hai || eps) && hai < 4 ? N : null;
  }
  // chọn 1 chuỗi khác loại với 3 chuỗi kia
  function motBa(r, thu, sg, a, b) {
    var co = [], ko = [], i, w; for (i = 0; i < 40; i++) { w = boc(r, sg, a, b); (thu(w) ? co : ko).indexOf(w) < 0 && (thu(w) ? co : ko).push(w); }
    var dao = r.i(0, 1);
    if (dao ? co.length < 3 || !ko.length : ko.length < 3 || !co.length) dao = 1 - dao;
    if (dao ? co.length < 3 || !ko.length : ko.length < 3 || !co.length) return null;
    return dao ? { ko: true, w: ko[0], sai: co.slice(0, 3) } : { ko: false, w: co[0], sai: ko.slice(0, 3) };
  }
  function bangVet(N, w, at) { var V = vet(N, w); return { k: 'tbl', cap: 'Đọc ' + chu(w), h: ['Đọc', 'Đang đứng ở'], r: V.map(function (S, i) { return [at, i ? '$' + w[i - 1] + '$' : 'chưa', (i === V.length - 1 ? (S.some(function (x) { return N.F.indexOf(x) >= 0; }) ? '*' : '!') : '') + '$' + tapT(S) + '$']; }) }; }

  /* ---------- t20 chạy máy ---------- */
  function chayMay(ll) {
    return function (r) {
      var sg = r.c([['a', 'b'], ['0', '1']]), N, i;
      if (ll) N = bocN(r, sg, r.k() < 0.4);
      else { N = { n: 3, s: 0, d: [], e: [[], [], []], F: [r.i(0, 2)] }; for (i = 0; i < 3; i++) { N.d[i] = {}; sg.forEach(function (c) { N.d[i][c] = [r.i(0, 2)]; }); } if (gop(det(N, sg)).n < 3) return null; }
      if (!N) return null;
      var M = motBa(r, function (w) { return nhanN(N, w); }, sg, 3, 6);
      if (!M) return null;
      function cuoi(w) { var V = vet(N, w); return V[V.length - 1]; }
      return {
        text: T`Máy trong hình${N.e.some(function (x) { return x.length; }) ? T` (có mũi tên $\varepsilon$)` : ''}, chuỗi nào ${M.ko ? 'KHÔNG được nhận' : 'được nhận'}?`, p: { N: N, sg: sg, ko: M.ko, w: M.w, sai: M.sai }, dung: chu(M.w),
        sai: M.sai.map(function (w) { return [chu(w), T`Đọc xong đứng ở $${tapT(cuoi(w))}$, ${M.ko ? T`có ô nhận nên được nhận.` : T`không có ô nhận.`}`]; }),
        doc: ll ? T`Đặt ngón tay lên MỌI ô có thể đứng. Đọc từng chữ rồi dời hết các ngón.${N.e.some(function (x) { return x.length; }) ? T` Mũi tên $\varepsilon$ thì đi luôn, không tốn chữ.` : ''}` : 'Đặt ngón tay ở ô đầu, đọc từng chữ rồi đi theo mũi tên.',
        steps: [['Đứng ở ô đầu.', tapT(dong(N, [0])), N.e[0].length ? T`Có mũi tên $\varepsilon$ nên đứng luôn ở ô kia.` : ''], [T`Đọc ${chu(M.w)} từng chữ.`, '', ll ? 'Coi bảng: mỗi dòng là tất cả các ô đang đứng.' : 'Coi bảng: mỗi dòng một chữ.'], ['Đọc hết thì nhìn ô nhận.', T`${tapT(cuoi(M.w))}\ ${M.ko ? T`\text{không có}` : T`\text{có}`}\ ${tapT(N.F)}`, M.ko ? 'Không có ô nhận nên bị loại.' : ll ? 'Chỉ cần MỘT ngón đứng ở ô nhận là được.' : 'Đứng đúng ô nhận.']],
        chot: ll ? 'NFA: có một đường tới ô nhận là nhận.' : 'DFA: chỉ có một đường, đi hết chuỗi rồi nhìn chỗ đứng.',
        bang: moN(N, sg), hinh: [veN(N, sg), bangVet(N, M.w, 2)]
      };
    };
  }
  K('t20', chayMay(true));
  K('t20', chayMay(false));
  K('t20', function (r) {
    var sg = r.c([['a', 'b'], ['0', '1']]), N = bocN(r, sg, r.k() < 0.6), w = boc(r, sg, 2, 4);
    if (!N) return null;
    var V = vet(N, w), S = V[V.length - 1], L = [[], [0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]], k = S.join();
    if (!S.length || V.some(function (z) { return !z.length; })) return null;
    var truoc = V[V.length - 2];
    return {
      text: T`Máy trong hình bắt đầu ở $q_0$. Đọc xong chuỗi ${chu(w)}, máy có thể đang ở những ô nào?`, p: { N: N, sg: sg, w: w, S: S }, dung: '$' + tapT(S) + '$',
      sai: (truoc.join() !== k ? [['$' + tapT(truoc) + '$', 'Mới đọc tới chữ áp chót.']] : []).concat(r.xao(L.filter(function (z) { return z.join() !== k; })).map(function (z) { var thieu = S.filter(function (x) { return z.indexOf(x) < 0; }), du = z.filter(function (x) { return S.indexOf(x) < 0; }); return ['$' + tapT(z) + '$', (thieu.length ? T`Sót $${tapT(thieu)}$. ` : '') + (du.length ? T`Không có đường tới $${tapT(du)}$.` : '')]; })),
      doc: T`Giữ TẤT CẢ các ô có thể đứng sau mỗi chữ.`,
      steps: [['Chưa đọc gì.', tapT(V[0]), N.e[0].length ? T`Tính luôn ô tới được bằng $\varepsilon$.` : ''], ['Đọc từng chữ, dời hết các ngón tay.', '', T`Từ mỗi ô đang đứng, đi mọi mũi tên mang chữ đó.${N.e.some(function (x) { return x.length; }) ? T` Xong mỗi chữ thì đi thêm $\varepsilon$.` : ''}`], ['Đọc hết chuỗi.', tapT(S), '']],
      chot: 'Dời từng ngón một, gom lại, bỏ trùng.', bang: moN(N, sg), hinh: [veN(N, sg), bangVet(N, w, 2)]
    };
  });

  /* ---------- t21 NFA sang DFA ---------- */
  K('t21', function (r) {
    var sg = r.c([['a', 'b'], ['0', '1']]), N = bocN(r, sg, false);
    if (!N) return null;
    var D = det(N, sg), S = D.tap.filter(function (x) { return x.length; }), n = S.length, rong = n < D.n;
    if (n < 3 || n > 6) return null;
    var i = 0, R = D.tap.map(function (x, q) { return x.length ? [Math.min(3, 1 + Math.floor(q / 2)), (D.F[q] ? '*' : '') + '$' + tapT(x) + '$'].concat(sg.map(function (_, j) { return '$' + tapT(D.tap[D.d[q][j]]) + '$'; })) : null; }).filter(Boolean);
    return {
      text: 'Đơn định hóa NFA trong hình bằng cách gom tập, chỉ giữ các tập đi tới được. DFA có bao nhiêu trạng thái, không tính tập rỗng?', p: { N: N, sg: sg }, so: { d: 0 }, dung: n,
      sai: [[8, T`$2^3=8$ là nhiều nhất có thể. Ở đây nhiều tập không bao giờ tới được.`], [n + 1, rong ? 'Đã tính cả tập rỗng.' : 'Đếm trùng một tập.'], [n - 1, T`Sót một tập, thường là tập đầu $\{q_0\}$.`], [3, 'Đó là số ô của NFA.'], [n + 2, 'Đếm trùng.'], [n - 2, 'Dừng sớm, còn tập chưa xét.']],
      doc: T`Bắt đầu từ $\{q_0\}$. Đọc từng chữ ra tập mới thì ghi thêm dòng. Hết tập mới thì dừng.`,
      steps: [[T`Dòng đầu là $\{q_0\}$.`, sg.map(function (c, j) { return T`\{q_0\}\xrightarrow{${c}}${tapT(D.tap[D.d[0][j]])}`; }).join(T`,\quad `), ''], ['Tập nào mới thì thêm một dòng, đọc tiếp.', '', 'Tập đã có thì khỏi ghi lại.'], ['Không còn tập mới thì đếm dòng.', T`${n}\text{ tập}`, rong ? 'Không đếm tập rỗng.' : '']],
      chot: 'Đếm số dòng trong bảng, đừng đếm hết các tập con.', bang: moN(N, sg), hinh: [veN(N, sg), { k: 'tbl', h: ['Tập'].concat(sg.map(function (c) { return 'đọc $' + c + '$'; })), r: R }]
    };
  });
  K('t21', function (r) {
    var sg = r.c([['a', 'b'], ['0', '1']]), N = bocN(r, sg, r.k() < 0.4), A = r.c([[0, 1], [0, 2], [1, 2], [0, 1, 2]]), c = r.c(sg);
    if (!N) return null;
    var S = buoc(N, A, c), L = [[], [0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]], tung = A.map(function (x) { return T`\delta(q_${x},${c})=${tapT(N.d[x][c] || [])}`; });
    return {
      text: T`Đơn định hóa NFA trong hình. Từ tập $${tapT(A)}$ đọc $${c}$ thì tới tập nào?`, p: { N: N, sg: sg, A: A, c: c }, dung: '$' + tapT(S) + '$',
      sai: r.xao(L.filter(function (z) { return z.join() !== S.join(); })).map(function (z) { var thieu = S.filter(function (x) { return z.indexOf(x) < 0; }), du = z.filter(function (x) { return S.indexOf(x) < 0; }); return ['$' + tapT(z) + '$', (thieu.length ? T`Sót $${tapT(thieu)}$. ` : '') + (du.length ? T`Không có mũi tên $${c}$ nào tới $${tapT(du)}$.` : '')]; }),
      doc: T`Hỏi từng ô trong tập: đọc $${c}$ thì đi đâu? Gom hết lại.`,
      steps: [['Hỏi từng ô.', tung.join(T`,\quad `), ''], ['Gom lại, bỏ trùng.', tapT(S), N.e.some(function (x) { return x.length; }) ? T`Nhớ đi thêm mũi tên $\varepsilon$.` : '']],
      chot: 'Một tập đi tới đâu = gom chỗ tới của từng ô trong tập.', bang: moN(N, sg), hinh: veN(N, sg, { on: { 1: A.map(function (x) { return 'q' + x; }), 2: S.map(function (x) { return 'q' + x; }) }, go: { 1: [].concat.apply([], A.map(function (x) { return (N.d[x][c] || []).map(function (y) { return 'q' + x + '>q' + y; }); })) } })
    };
  });

  /* ---------- t22 máy <-> biểu thức ---------- */
  var KHOI = ['a*b', 'b*a', '(a+b)*a', '(a+b)*b', 'a(a+b)*', 'b(a+b)*', '(ab)*', '(ba)*', 'a*b*', 'b*a*', '(a+b)*ab', '(a+b)*ba', '(a+b)*aa', '(a+b)*bb', '(a+b)*a(a+b)*', '(a+b)*b(a+b)*', 'b*ab*', 'a*ba*', '(aa)*', '(bb)*', '(b*ab*a)*b*', '(a*ba*b)*a*', '(a+ba)*', '(b+ab)*', 'ab*', 'ba*', '(ab)*a', '(ba)*b', 'a(ba)*b', 'aa*bb*', 'bb*aa*', 'aa*b*', 'a*bb*', '(a+b)*aa(a+b)*', '(a+b)*ab(a+b)*', '(a+b)*bb(a+b)*', 'a(a+b)*b', '(a+bb)*', '(b+aa)*', '(ab+b)*a', 'ab*a', 'ba*b'];
  var SAB = ['a', 'b'];
  function gan(r, s) { // 3 biểu thức dễ nhầm nhất với s
    var D = re(s, SAB), L = KHOI.filter(function (z) { return z !== s; }).map(function (z) { return [lech(D, re(z, SAB), SAB, 5), z]; }).filter(function (z) { return z[0]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, 9), o = [];
    r.xao(L).forEach(function (z) { if (o.length < 3 && o.every(function (y) { return lech(re(y, SAB), re(z[1], SAB), SAB, 6); })) o.push(z[1]); });
    return o.length === 3 ? o : null;
  }
  function vi2(s, z, ten) { var A = re(s, SAB), B = re(z, SAB), u = chungCu(A, B, SAB), v = chungCu(B, A, SAB); return u !== null && (v === null || u.length <= v.length) ? { w: u, may: 1, t: T`Thử ${chu(u)}: ${ten} nhận, biểu thức này không ra được.` } : { w: v, may: 0, t: T`Thử ${chu(v)}: biểu thức này ra được, ${ten} không nhận.` }; }
  function theThu(S, sai, ten) { return { k: 'tbl', cap: 'Mỗi đáp án sai chỉ cần một chuỗi để loại', h: ['Đáp án', 'Thử', ten, 'biểu thức'], r: sai.map(function (z) { var v = vi2(S, z, ten); return [2, '$' + retex(z) + '$', chu(v.w), v.may ? '*có' : '!không', v.may ? '!không' : '*có']; }) }; }
  function ngan(D, n) { var o = [], H = [''], i; for (i = 0; i < H.length && o.length < n && H[i].length < 6; i++) { if (nhan(D, H[i], SAB)) o.push(H[i]); H.push(H[i] + 'a', H[i] + 'b'); } return o; }
  K('t22', function (r) {
    var s = r.c(KHOI), D = re(s, SAB), H = veD(D, SAB), sai = H && gan(r, s);
    if (!sai) return null;
    var it = ngan(D, 4);
    return {
      text: T`Biểu thức nào mô tả đúng máy trong hình? (Thiếu mũi tên nghĩa là bị loại.)`, p: { s: s, sai: sai, D: { n: D.n, d: D.d, F: D.F } }, dung: '$' + retex(s) + '$', sai: sai.map(function (z) { return ['$' + retex(z) + '$', vi2(s, z, 'máy').t]; }),
      doc: 'Tìm vài chuỗi ngắn nhất máy nhận, rồi thử vào từng đáp án.',
      steps: [['Lấy vài chuỗi ngắn nhất máy nhận.', it.map(function (w) { return w || T`\varepsilon`; }).join(T`,\;`), it[0] === '' ? T`Ô đầu là ô nhận nên có $\varepsilon$.` : T`Ô đầu không phải ô nhận nên không có $\varepsilon$.`], ['Mỗi đáp án sai chỉ cần một chuỗi để loại.', '', 'Coi bảng dưới.'], ['Còn lại một đáp án.', retex(s), '']],
      chot: T`Thử $\varepsilon$, $a$, $b$, $aa$, $ab$ trước. Thường 1 phút là loại xong.`,
      bang: 'Máy: ô đầu $q_0$. ' + D.F.map(function (x, q) { return x ? '$q_' + q + '$ là ô nhận' : ''; }).filter(Boolean).join(', '), hinh: [H, theThu(s, sai, 'máy')]
    };
  });

  /* ---------- t23 tối thiểu hóa ---------- */
  function bocD(r, n) { var D = { n: n, d: [], F: [] }, i; for (i = 0; i < n; i++) { D.d[i] = [r.i(0, n - 1), r.i(0, n - 1)]; D.F[i] = r.k() < 0.4; } var S = [0]; for (i = 0; i < S.length; i++) D.d[S[i]].forEach(function (y) { if (S.indexOf(y) < 0) S.push(y); }); return S.length === n && D.F.indexOf(true) >= 0 && D.F.indexOf(false) >= 0 ? D : null; }
  function nhom(L) { var M = {}, o = []; L.forEach(function (x, q) { if (!M[x]) o.push(M[x] = []); M[x].push('ABCDEF'[q]); }); return o; }
  function nhomT(L) { return nhom(L).map(function (g) { return T`\{${g.join(',')}\}`; }).join(T`\,`); }
  function bangD(D) { return { k: 'tbl', h: ['Ở ô', 'đọc 0', 'đọc 1'], r: D.d.map(function (z, q) { return [0, (D.F[q] ? '*' : '') + (q ? '' : '→ ') + 'ABCDEF'[q], 'ABCDEF'[z[0]], 'ABCDEF'[z[1]]]; }) }; }
  function deD(D) { return T`DFA có ô đầu $A$, ô nhận ${D.F.map(function (x, q) { return x ? '$' + 'ABCDEF'[q] + '$' : ''; }).filter(Boolean).join(', ')}, bảng chuyển như hình.`; }
  function moD(D) { return D.d.map(function (z, q) { return T`$${'ABCDEF'[q]}$: $0\to ${'ABCDEF'[z[0]]}$, $1\to ${'ABCDEF'[z[1]]}$`; }).join('; '); }
  function buocTach(G) { return G.vong.map(function (L, i) { return i ? [T`Vòng ${i}: cùng nhóm mà đi tới hai nhóm khác nhau thì tách.`, nhomT(L), ''] : ['Vòng 0: chia nhận với không nhận.', nhomT(L), '']; }).concat([['Không tách thêm được nữa thì dừng.', T`${G.n}\text{ nhóm}`, '']]); }
  function bangVong(G) { return { k: 'tbl', h: ['Vòng', 'Nhóm'], r: G.vong.map(function (L, i) { return [i + 1, String(i), '$' + nhomT(L) + '$']; }) }; }
  K('t23', function (r) {
    var n = r.i(5, 6), D = bocD(r, n), G = D && gop(D);
    if (!G || G.n < 2 || G.n >= n || G.vong.length > 4) return null;
    return {
      text: deD(D) + ' DFA tối tiểu có bao nhiêu trạng thái?', p: { D: D }, so: { d: 0 }, dung: G.n,
      sai: [[n, 'Chưa gộp ô nào.'], [G.n + 1, 'Còn hai ô gộp được mà chưa gộp.'], [G.n - 1, 'Gộp quá tay, có hai ô khác nhau thật.'], [G.n + 2 <= n ? G.n + 2 : NaN, 'Còn sót nhiều ô gộp được.'], [G.n - 2, 'Gộp quá tay.'], [G.n - 3, 'Gộp quá tay.']],
      doc: 'Chia hai nhóm: nhận và không nhận. Rồi tách dần cho tới khi không tách được nữa.', steps: buocTach(G), chot: 'Số nhóm cuối cùng là đáp án. Nhớ tách tới khi một vòng không đổi gì.', bang: moD(D), hinh: [bangD(D), bangVong(G)]
    };
  });
  K('t23', function (r) {
    var n = r.i(5, 6), D = bocD(r, n), G = D && gop(D), co = [], ko = [], i, j;
    if (!G || G.n >= n || G.n < 3 || G.vong.length > 4) return null;
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) (G.lop[i] === G.lop[j] ? co : ko).push([i, j]);
    if (ko.length < 3) return null;
    ko = r.xao(ko).sort(function (a, b) { return (D.F[a[0]] !== D.F[a[1]]) - (D.F[b[0]] !== D.F[b[1]]); });
    function o(z) { return T`$${'ABCDEF'[z[0]]}$ và $${'ABCDEF'[z[1]]}$`; }
    return {
      text: deD(D) + ' Hai ô nào gộp được với nhau?', p: { D: D }, dung: o(r.c(co)),
      sai: ko.slice(0, 3).map(function (z) { var v = 0; while (G.vong[v][z[0]] === G.vong[v][z[1]]) v++; return [o(z), v ? T`Tới vòng ${v} thì bị tách vì đi tới hai nhóm khác nhau.` : 'Một ô nhận, một ô không nhận, tách ngay từ đầu.']; }),
      doc: 'Hai ô gộp được khi cùng loại và đọc chữ nào cũng đi tới cùng nhóm.', steps: buocTach(G).slice(0, -1).concat([['Còn chung nhóm thì gộp được.', nhomT(G.lop), '']]), chot: 'Loại nhanh: một nhận một không là loại. Rồi so dòng trong bảng.', bang: moD(D), hinh: [bangD(D), bangVong(G)]
    };
  });

  /* ---------- t24 bổ đề bơm ---------- */
  K('t24', function (r) {
    var i = r.c([0, 2, 3]), L = r.c([[T`a^nb^n`, T`a^pb^p`, 'p', T`b^p`], [T`a^nb^{2n}`, T`a^pb^{2p}`, 'p', T`b^{2p}`], [T`a^nba^n`, T`a^pba^p`, 'p', T`ba^p`], [T`a^nc^n`, T`a^pc^p`, 'p', T`c^p`]]);
    function mu(k) { return T`$a^{p${k ? (k > 0 ? '+' : '-') + (Math.abs(k) === 1 ? '' : Math.abs(k)) + 'k' : ''}}${L[3]}$`; }
    return {
      text: T`Chứng minh $\{${L[0]}: n\ge0\}$ không chính quy. Chọn $w=${L[1]}$, $y=a^k$ với $k\ge1$. Chuỗi $xy^{${i}}z$ là`, p: { i: i, duoi: L[3] }, dung: mu(i - 1),
      sai: [[mu(i), i ? T`$w$ đã có sẵn MỘT đoạn $y$. $y^{${i}}$ chỉ thêm $${i - 1}$ đoạn.` : T`Bỏ $y$ đi thì phải bớt $k$ chữ.`], [mu(-(i - 1)), 'Ngược chiều: thêm với bớt.'], [mu(0), T`Đó là $xy^1z$, tức chuỗi gốc.`], [mu(i + 1), T`Đếm dư đoạn $y$.`]],
      doc: T`$w=xyz$ đã có một $y$. Đổi thành $${i}$ cái $y$ thì chênh $${i - 1}$ cái.`,
      steps: [[T`Vì $|xy|\le p$ nên $y$ toàn chữ $a$.`, T`y=a^k,\;k\ge1`, ''], [T`Từ một $y$ thành $${i}$ cái $y$.`, T`p+(${i}-1)k=p${i === 1 ? '' : i ? '+' + (i - 1 === 1 ? '' : i - 1) + 'k' : '-k'}`, ''], ['Phần sau đứng yên nên lệch nhau.', mu(i - 1).slice(1, -1), T`Không còn thuộc ngôn ngữ, xong chứng minh.`]],
      chot: T`$xy^iz$ thêm $(i-1)$ đoạn $y$, không phải $i$ đoạn.`,
      hinh: { k: 'str', cap: 'Ví dụ $p=4$, $k=2$', r: [[0, 'Gốc', [['aa', 'n', 'x'], ['aa', 'r', 'y'], ['…', 'x', 'z']], ''], [2, T`Bơm $i=${i}$`, [['aa', 'n', 'x']].concat(i ? [[new Array(2 * i + 1).join('a'), 'r', T`${i} đoạn y`]] : []).concat([['…', 'x', 'z']]), '']] }
    };
  });
  K('t24', function (r) {
    var x = r.c([[T`a^nb^m: n>m`, T`a^{p+1}b^p`, 0], [T`a^nb^m: n<m`, T`a^pb^{p+1}`, 2], [T`a^nb^m: n\ge m`, T`a^pb^p`, 0], [T`a^nb^m: n\le m`, T`a^pb^p`, 2]]), bot = !x[2];
    var L = [T`Bơm lên $i=2$: số $a$ tăng`, T`Bỏ $y$ đi, $i=0$: số $a$ giảm`, T`Giữ nguyên $i=1$`, 'Bơm kiểu nào cũng phá được'];
    return {
      text: T`Chứng minh $\{${x[0]}\}$ không chính quy, chọn $w=${x[1]}$, $y$ toàn chữ $a$. Phải bơm thế nào mới CHẮC CHẮN ra khỏi ngôn ngữ?`, p: { bot: bot, x: x }, dung: L[bot ? 1 : 0],
      sai: [[L[bot ? 0 : 1], T`Làm vậy số $a$ ${bot ? 'tăng' : 'giảm'}, điều kiện vẫn đúng, chưa phá được.`], [L[2], T`$i=1$ là chuỗi gốc, vẫn thuộc ngôn ngữ.`], [L[3], 'Có một chiều bơm vẫn nằm trong ngôn ngữ.']],
      doc: T`Điều kiện đang cần số $a$ ${bot ? 'NHIỀU' : 'ÍT'}. Muốn phá thì làm ngược lại.`, steps: [[T`Đọc điều kiện.`, x[0], T`$a$ phải ${bot ? 'nhiều' : 'ít'}.`], [bot ? T`Bớt $a$ bằng cách bỏ $y$.` : T`Thêm $a$ bằng cách lặp $y$.`, bot ? T`i=0:\;\text{mất ít nhất một chữ }a` : T`i=2:\;\text{thêm ít nhất một chữ }a`, T`$w$ nằm sát mép nên lệch một chữ là hỏng.`]],
      chot: T`Cần nhiều $a$ thì bỏ bớt ($i=0$). Cần ít $a$ thì bơm thêm ($i=2$).`
    };
  });

  /* ---------- t25 tích DFA, đếm chuỗi, xếp lịch ---------- */
  K('t25', function (r) {
    var m = r.i(2, 5), n = r.i(2, 5), u = r.i(1, m - 1), v = r.i(1, n - 1), k = r.i(0, 3), D = [m * n, u * v, m * n - (m - u) * (n - v), u * (n - v)][k];
    var hoi = [T`Máy tích có bao nhiêu trạng thái?`, T`Máy tích cho $L_1\cap L_2$ có bao nhiêu ô nhận?`, T`Máy tích cho $L_1\cup L_2$ có bao nhiêu ô nhận?`, T`Máy tích cho $L_1\setminus L_2$ có bao nhiêu ô nhận?`][k];
    return {
      text: T`$M_1$ có $${m}$ trạng thái, $${u}$ ô nhận. $M_2$ có $${n}$ trạng thái, $${v}$ ô nhận. ` + hoi, p: { m: m, n: n, u: u, v: v, k: k }, so: { d: 0 }, dung: D,
      sai: [[u + v, 'Cộng thẳng. Máy tích ghép CẶP nên phải nhân.'], [u * v, 'Đó là ô mà CẢ HAI cùng nhận.'], [m * n, 'Đó là tổng số cặp.'], [m * n - (m - u) * (n - v), 'Đó là ô mà ít nhất một máy nhận.'], [u * (n - v), 'Đó là máy 1 nhận, máy 2 không.'], [m + n, 'Phải nhân, không phải cộng.'], [D + 1, 'Đếm dư một.']],
      doc: T`Mỗi ô của máy tích là một cặp $(p,q)$. ${['Đếm mọi cặp.', T`Giao: cả hai cùng nhận.`, T`Hợp: ít nhất một bên nhận.`, T`Hiệu: máy 1 nhận, máy 2 KHÔNG.`][k]}`,
      steps: [['Ghép cặp.', T`${m}\times${n}=${m * n}\text{ cặp}`, '']].concat(k ? [[['', 'Giao: cả hai cùng nhận.', 'Hợp: lấy tất cả trừ cặp mà hai bên cùng lắc.', 'Hiệu: máy 1 nhận, máy 2 lắc.'][k], ['', T`${u}\times${v}=${D}`, T`${m * n}-${m - u}\times${n - v}=${D}`, T`${u}\times${n - v}=${D}`][k], '']] : [['Đề hỏi số trạng thái nên lấy hết.', String(D), '']]),
      chot: T`Giao: nhân ô nhận. Hợp: tổng trừ (lắc nhân lắc). Hiệu: nhận nhân lắc.`,
      hinh: { k: 'tbl', h: ['', T`$M_2$ nhận ($${v}$)`, T`$M_2$ lắc ($${n - v}$)`], r: [[1, T`$M_1$ nhận ($${u}$)`, (k !== 3 ? '*' : '~') + u * v, (k !== 1 ? '*' : '~') + u * (n - v)], [1, T`$M_1$ lắc ($${m - u}$)`, (k === 0 || k === 2 ? '*' : '~') + (m - u) * v, (k ? '~' : '*') + (m - u) * (n - v)]] }
    };
  });
  K('t25', function (r) {
    var n = r.i(4, 8), C = r.c([['11', T`hai số $1$ liền nhau`], ['00', T`hai số $0$ liền nhau`], ['111', T`ba số $1$ liền nhau`], ['000', T`ba số $0$ liền nhau`]]), m = C[0].length, A = [1], i, j, s;
    for (i = 1; i <= n + 1; i++) { s = 0; if (i < m) s = Math.pow(2, i); else for (j = 1; j <= m; j++) s += A[i - j]; A.push(s); }
    return {
      text: T`Có bao nhiêu chuỗi $${n}$ bit KHÔNG chứa ${C[1]}?`, p: { n: n, cam: C[0] }, so: { d: 0 }, dung: A[n],
      sai: [[Math.pow(2, n), 'Đó là mọi chuỗi, chưa bỏ chuỗi nào.'], [A[n + 1], T`Đếm dư một bit.`], [A[n - 1], 'Đếm thiếu một bit.'], [Math.pow(2, n) - A[n], 'Đó là số chuỗi CÓ chứa, tức phần phải bỏ.'], [A[n] + 2, 'Cộng nhầm.']],
      doc: T`Gọi $x_n$ là số chuỗi tốt dài $n$. ${m === 2 ? T`$x_n=x_{n-1}+x_{n-2}$.` : T`$x_n=x_{n-1}+x_{n-2}+x_{n-3}$.`}`,
      steps: [['Tính mấy số nhỏ bằng tay.', A.slice(0, m).map(function (x, k) { return T`x_{${k}}=${x}`; }).join(T`,\;`), T`Ngắn hơn $${m}$ bit thì chuỗi nào cũng tốt.`], ['Mỗi số bằng tổng ' + (m === 2 ? 'hai' : 'ba') + ' số trước.', T`x_n=x_{n-1}+x_{n-2}${m === 3 ? '+x_{n-3}' : ''}`, 'Chuỗi tốt kết thúc bằng 0 đến ' + (m - 1) + ' chữ bị cấm.'], [T`Cộng tới $n=${n}$.`, T`x_{${n}}=${A[n]}`, '']],
      chot: 'Cấm hai chữ liền: cộng hai số trước. Cấm ba chữ liền: cộng ba số trước.',
      hinh: { k: 'tbl', h: ['$n$'].concat(A.slice(0, n + 1).map(function (_, k) { return String(k); }).slice(-7)), r: [[1, '$x_n$'].concat(A.slice(0, n + 1).map(function (x, k) { return (k < m ? '' : '@2|') + (k === n ? '*' : '') + x; }).slice(-7))] }
    };
  });
  K('t25', function (r) {
    var n = r.i(4, 5), G = [], i, L = [], k = r.i(0, 1), it = 2;
    for (i = 0; i < n; i++) G.push(r.i(1, 9));
    for (i = 0; i < 1 << n; i++) { var w = '', c = 0, d = 0; for (var j = 0; j < n; j++) { var b = i >> j & 1; w += b; if (b) { c += G[j]; d++; } } L.push({ w: w, c: c, d: d, ok: k ? !/00/.test(w) && d >= it : !/11/.test(w) && d >= it }); }
    var tot = L.filter(function (z) { return z.ok; }).sort(function (a, b) { return a.c - b.c || (a.w < b.w ? 1 : -1); }), xau = L.filter(function (z) { return !z.ok && z.d >= it; }).sort(function (a, b) { return a.c - b.c; }), D = tot[0].c;
    var kh = tot.filter(function (z, j) { return tot.findIndex(function (y) { return y.c === z.c; }) === j; });
    function ng(w) { return w.split('').map(function (x, j) { return x === '1' ? j + 1 : 0; }).filter(Boolean).join(', '); }
    if (kh.length < 3) return null;
    return {
      text: T`Xếp lịch $${n}$ ngày, mỗi ngày trực ($1$) hoặc nghỉ ($0$). Cấm ${k ? 'NGHỈ' : 'TRỰC'} hai ngày liền nhau, phải trực ít nhất $2$ ngày. Phí trực từng ngày: $${G.join(',\\;')}$. Phí nhỏ nhất là`, p: { G: G, k: k }, so: { d: 0 }, dung: D,
      sai: (xau.length && xau[0].c < D ? [[xau[0].c, T`Lịch $${xau[0].w}$ rẻ hơn nhưng phạm luật ${k ? 'nghỉ' : 'trực'} hai ngày liền.`]] : []).concat(kh.slice(1, 4).map(function (z) { return [z.c, T`Lịch $${z.w}$ hợp lệ nhưng chưa rẻ nhất.`]; })).concat([[D + 1, 'Cộng nhầm.'], [G.reduce(function (a, b) { return a + b; }, 0), 'Đó là trực mọi ngày.']]),
      doc: 'Liệt kê các lịch hợp lệ, ưu tiên ngày rẻ, rồi cộng phí.',
      steps: [['Bắt đầu từ các ngày rẻ nhất.', G.map(function (g, j) { return T`c_${j + 1}=${g}`; }).join(T`,\;`), ''], ['Loại lịch phạm luật.', '', xau.length && xau[0].c < D ? T`$${xau[0].w}$ tốn $${xau[0].c}$ nhưng phạm luật.` : T`Không được có $${k ? '00' : '11'}$.`], ['Lịch hợp lệ rẻ nhất.', T`${tot[0].w}:\;${tot[0].w.split('').map(function (x, j) { return x === '1' ? G[j] : 0; }).filter(Boolean).join('+')}=${D}`, '']],
      chot: 'Đường đi ngắn nhất trên đồ thị phân tầng cũng chính là việc này.',
      hinh: [{ k: 'str', r: [[0, '', G.map(function (v, j) { return [[String(v)], 'a', 'ngày ' + (j + 1)]; })]] }, { k: 'tbl', h: ['Lịch', 'Trực ngày', 'Phí', ''], r: (xau.length && xau[0].c < D ? [[2, xau[0].w, ng(xau[0].w), String(xau[0].c), '!phạm luật']] : []).concat(tot.slice(0, 3).map(function (z) { return [3, z.w, ng(z.w), (z.c === D ? '*' : '') + z.c, z.c === D ? '*rẻ nhất' : 'được']; })) }]
    };
  });

  /* ---------- t36 thiết kế DFA ---------- */
  function dem(m, k) { return function (sg) { var D = { n: m * k, d: [], F: [] }; for (var i = 0; i < m; i++) for (var j = 0; j < k; j++) { D.d[i * k + j] = [((i + 1) % m) * k + j, i * k + (j + 1) % k]; D.F[i * k + j] = !i && !j; } return D; }; }
  function dai(n, dung) { var D = { n: n + 2, d: [], F: [] }; for (var i = 0; i < n + 2; i++) { var y = Math.min(i + 1, n + 1); D.d[i] = [y, y]; D.F[i] = dung ? i === n : i >= n; } return D; }
  function boi(n) { var D = { n: n, d: [], F: [] }; for (var i = 0; i < n; i++) { D.d[i] = [2 * i % n, (2 * i + 1) % n]; D.F[i] = !i; } return D; }
  K('t36', function (r) {
    var sg = r.c([['a', 'b'], ['0', '1']]), x = sg[0], y = sg[1], A = '(' + x + '+' + y + ')*', w = boc(r, sg, 2, 3), n = w.length, m = r.i(2, 5), k = r.i(2, 4), t = r.i(0, 9), D, mo, nho, ds;
    if (t === 0) { D = re(A + w + A, sg); mo = T`chứa chuỗi con $${w}$`; nho = T`đang khớp được mấy chữ của $${w}$`; ds = T`0,1,\ldots,${n}`; }
    if (t === 1) { D = re(A + w + A, sg); D = { n: D.n, d: D.d, F: D.F.map(function (z) { return !z; }) }; mo = T`KHÔNG chứa chuỗi con $${w}$`; nho = T`đang khớp được mấy chữ của $${w}$ (khớp đủ là ô chết)`; ds = T`0,1,\ldots,${n}`; }
    if (t === 2) { D = re(A + w, sg); mo = T`kết thúc bằng $${w}$`; nho = T`đuôi hiện tại khớp được mấy chữ đầu của $${w}$`; ds = T`0,1,\ldots,${n}`; }
    if (t === 3) { D = re(w + A, sg); mo = T`bắt đầu bằng $${w}$`; nho = T`đã khớp mấy chữ đầu, cộng một ô chết cho chuỗi sai đầu`; ds = T`0,1,\ldots,${n},\text{chết}`; }
    if (t === 4) { D = dem(m, 1)(sg); mo = T`có số chữ $${x}$ chia hết cho $${m}$`; nho = T`số chữ $${x}$ chia $${m}$ dư mấy`; ds = T`0,\ldots,${m - 1}`; }
    if (t === 5 || t === 6) { D = dem(m = r.i(2, 3), k)(sg); mo = T`có số chữ $${x}$ chia hết cho $${m}$ và số chữ $${y}$ chia hết cho $${k}$`; nho = 'hai số dư cùng lúc'; ds = T`${m}\times${k}`; }
    if (t === 7) { var dg = r.i(0, 1); m = r.i(2, 6); D = dai(m, dg); mo = dg ? T`có đúng $${m}$ chữ` : T`có ít nhất $${m}$ chữ`; nho = dg ? T`đã đọc mấy chữ, cộng một ô chết cho chuỗi dài quá` : T`đã đọc mấy chữ, đủ $${m}$ thì thôi`; ds = dg ? T`0,\ldots,${m},\text{chết}` : T`0,\ldots,${m}`; }
    if (t === 8) { m = r.i(2, 4); D = re(A + y + new Array(m).join('(' + x + '+' + y + ')'), sg); mo = T`có chữ thứ $${m}$ TÍNH TỪ CUỐI là $${y}$`; nho = T`$${m}$ chữ cuối cùng vừa đọc`; ds = T`2^{${m}}`; }
    if (t === 9) { sg = ['0', '1']; m = r.c([3, 5, 6, 7]); D = boi(m); mo = T`là số nhị phân chia hết cho $${m}$ (chuỗi rỗng coi là $0$)`; nho = T`số đang đọc chia $${m}$ dư mấy`; ds = T`0,\ldots,${m - 1}`; }
    var G = gop(D), N = G.n;
    return {
      text: T`$L$ gồm các chuỗi trên $\{${sg.join(',')}\}$ ${mo}. DFA tối tiểu đầy đủ mũi tên (tính cả ô chết) có bao nhiêu trạng thái?`, p: { t: t, sg: sg, w: w, m: m, k: k, dg: dg }, so: { d: 0 }, dung: N,
      sai: [[N - 1, t === 3 || dg ? 'Quên ô chết.' : 'Quên ô lúc chưa đọc gì.'], [N + 1, t === 3 || dg ? 'Đếm dư một ô.' : 'Ở đây không cần thêm ô chết riêng.'], t === 5 || t === 6 ? [m + k, 'Phải ghép CẶP số dư nên nhân, không cộng.'] : t === 8 ? [m + 1, 'Đó là số ô của NFA, không phải DFA.'] : [N + 2, 'Đếm dư.'], [N * 2, 'Nhân dư 2.'], [N - 2, 'Đếm thiếu.'], [N + 3, 'Đếm dư.']],
      doc: 'Hỏi: đọc tới giữa chừng, máy phải NHỚ điều gì? Mỗi điều cần nhớ là một ô.',
      steps: [['Máy phải nhớ gì?', '', 'Phải nhớ: ' + nho + '.'], ['Liệt kê các tình huống khác nhau.', ds, ''], ['Đếm.', String(N), t === 9 && m === 6 ? T`Có hai số dư cư xử y như nhau nên gộp lại, còn $${N}$.` : 'Mỗi tình huống một ô.']],
      chot: 'Đếm số điều phải nhớ, đừng vẽ mò.'
    };
  });

  /* ---------- t37 văn phạm ---------- */
  function vp(ten, d, F) { return ten.slice(0, d.length).map(function (X, q) { var v = d[q].map(function (z) { return z[0] + ten[z[1]]; }); if (F[q]) v.push(T`\varepsilon`); return v.length ? T`${X}\to ${v.join(T`\mid `)}` : ''; }).filter(Boolean); }
  K('t37', function (r) {
    var sg = ['a', 'b'], N = bocN(r, sg, false), X = ['S', 'A', 'B'];
    if (!N) return null;
    var M = motBa(r, function (w) { return nhanN(N, w); }, sg, 2, 5);
    if (!M) return null;
    var d = [0, 1, 2].map(function (q) { var o = []; sg.forEach(function (c) { N.d[q][c].forEach(function (y) { o.push([c, y]); }); }); return o; });
    if (d.some(function (z, q) { return !z.length && N.F.indexOf(q) < 0; })) return null;
    function duong(w) { var o = null; (function di(q, i, L) { if (o) return; if (i === w.length) { if (N.F.indexOf(q) >= 0) o = L; return; } N.d[q][w[i]].forEach(function (y) { di(y, i + 1, L.concat([y])); }); })(0, 0, [0]); return o; }
    function suy(w) { var L = duong(w); return L.map(function (q, i) { return (i ? T`\Rightarrow ` : '') + w.slice(0, i) + X[q]; }).join('') + T`\Rightarrow ` + w; }
    function ket(w) { var V = vet(N, w), i = 0; while (i < V.length && V[i].length) i++; return i < V.length ? T`Viết tới $${w.slice(0, i - 1)}$ thì không có luật nào ra tiếp chữ $${w[i - 1]}$.` : T`Viết đủ chữ rồi mà còn dính chữ hoa $${V[V.length - 1].map(function (x) { return X[x]; }).join(',')}$, không xóa được.`; }
    return {
      text: T`Văn phạm $G$: $${vp(X, d, [0, 1, 2].map(function (q) { return N.F.indexOf(q) >= 0; })).join(T`$, $`)}$. Chuỗi nào ${M.ko ? 'KHÔNG sinh ra được' : 'sinh ra được'}?`, p: { N: N, sg: sg, ko: M.ko, w: M.w, sai: M.sai }, dung: chu(M.w),
      sai: M.sai.map(function (w) { return [chu(w), M.ko ? T`Sinh được: $${suy(w)}$.` : ket(w)]; }),
      doc: T`Coi mỗi chữ hoa là một ô: $S\to aA$ nghĩa là đang ở $S$, đọc $a$ thì sang $A$. Chữ hoa nào có $\varepsilon$ là ô nhận.`,
      steps: [['Đổi văn phạm thành máy.', T`X\to cY\;\Rightarrow\;X\xrightarrow{c}Y`, T`Ô nhận: $${N.F.map(function (x) { return X[x]; }).join(',')}$ (có luật ra $\varepsilon$).`], M.ko ? [T`Chạy ${chu(M.w)} thử.`, '', ket(M.w)] : [T`Viết từng bước ra ${chu(M.w)}.`, suy(M.w), T`Bước cuối dùng luật ra $\varepsilon$ để xóa chữ hoa.`]],
      chot: 'Văn phạm tuyến tính phải chính là một NFA viết bằng chữ.', hinh: veN(N, sg, { at: { q0: 1, q1: 1, q2: 1 }, lb: { q0: 'S', q1: 'A', q2: 'B' }, e: veN(N, sg).e.map(function (e) { e = e.slice(); e[3] = 1; return e; }) })
    };
  });
  K('t37', function (r) {
    var s = r.c(KHOI), D = re(s, SAB), c = chet(D), S = [], sai; D.F.forEach(function (_, q) { if (!c[q]) S.push(q); });
    if (S.length > 3 || S.length < 2 || S.some(function (q, i) { return q !== i; }) || !(sai = gan(r, s))) return null;
    var G = vp(['S', 'A', 'B'], S.map(function (q) { return SAB.map(function (a, j) { return [a, D.d[q][j]]; }).filter(function (z) { return !c[z[1]]; }); }), D.F), it = ngan(D, 4);
    return {
      text: T`Văn phạm $${G.join(T`$, $`)}$ sinh ra ngôn ngữ nào?`, p: { s: s, sai: sai, D: { n: D.n, d: D.d, F: D.F } }, dung: '$' + retex(s) + '$', sai: sai.map(function (z) { return ['$' + retex(z) + '$', vi2(s, z, 'văn phạm').t.replace(/nhận/g, 'sinh')]; }),
      doc: 'Viết ra vài chuỗi ngắn nhất văn phạm sinh được, rồi thử vào từng đáp án.', steps: [['Vài chuỗi ngắn nhất.', it.map(function (w) { return w || T`\varepsilon`; }).join(T`,\;`), D.F[0] ? T`$S\to\varepsilon$ nên có chuỗi rỗng.` : T`$S$ không ra $\varepsilon$ nên không có chuỗi rỗng.`], ['Mỗi đáp án sai chỉ cần một chuỗi để loại.', '', 'Coi bảng dưới.'], ['Còn lại một đáp án.', retex(s), '']],
      chot: 'Coi văn phạm là máy, rồi thử chuỗi ngắn như bài biểu thức.', hinh: theThu(s, sai, 'văn phạm')
    };
  });

  /* ---------- t38 chính quy hay không ---------- */
  var CQ = [[T`\{a^nb^m: n,m\ge0\}`, T`$n$ và $m$ không dính nhau, chỉ là $a^*b^*$.`], [T`\{a^nb^m: n+m\text{ chẵn}\}`, 'Chỉ cần nhớ chẵn hay lẻ.'], [T`\{w:\text{số }a\text{ chia hết cho }3\}`, 'Chỉ cần nhớ số dư 0, 1, 2.'], [T`\{a^nb^m: n\ge2,\,m\ge3\}`, T`Là $aaa^*bbbb^*$.`], [T`\{w: w\text{ chứa }aba\}`, T`Là $(a+b)^*aba(a+b)^*$.`], [T`\{a^nb^n: n\le50\}`, 'Có giới hạn nên hữu hạn, hữu hạn là chính quy.'], [T`\{(ab)^n: n\ge0\}`, T`Là $(ab)^*$, không cần đếm.`], [T`\{a^{3n}: n\ge0\}`, T`Là $(aaa)^*$.`], [T`\{a^{2n}b^{3m}: n,m\ge0\}`, T`$n$ và $m$ không dính nhau: $(aa)^*(bbb)^*$.`], [T`\{w:\text{chữ đầu bằng chữ cuối}\}`, 'Chỉ cần nhớ chữ đầu.']];
  var KCQ = [[T`\{a^nb^n: n\ge0\}`, T`Phải đếm $a$ không giới hạn để so với $b$.`], [T`\{a^nb^{2n}: n\ge0\}`, T`Phải đếm $a$ rồi so với $b$.`], [T`\{a^nb^m: n>m\}`, T`Phải đếm để so $n$ với $m$.`], [T`\{a^nb^m: n\ne m\}`, T`Phải đếm để biết khác nhau.`], [T`\{w:\text{số }a=\text{số }b\}`, T`Hiệu số $a$ trừ số $b$ có thể lớn tùy ý.`], [T`\{ww: w\in\{a,b\}^*\}`, 'Phải nhớ nguyên nửa đầu.'], [T`\{w: w=w^R\}`, 'Phải nhớ nguyên nửa đầu để so ngược lại.'], [T`\{a^{n^2}: n\ge0\}`, 'Khoảng cách giữa các độ dài cứ giãn ra mãi.'], [T`\{a^{2^n}: n\ge0\}`, 'Khoảng cách giữa các độ dài cứ gấp đôi mãi.'], [T`\{a^q: q\text{ nguyên tố}\}`, 'Độ dài nguyên tố không lặp theo chu kỳ.'], [T`\{a^nb^ma^n: n,m\ge0\}`, T`Phải nhớ $n$ để so hai đầu.`]];
  K('t38', function (r) {
    var ko = r.i(0, 1), D = r.c(ko ? KCQ : CQ), S = r.lay(ko ? CQ : KCQ, 3);
    return {
      text: T`Ngôn ngữ nào sau đây ${ko ? 'KHÔNG chính quy' : 'chính quy'}?`, p: { ko: ko, d: D[0], sai: S.map(function (z) { return z[0]; }) }, dung: '$' + D[0] + '$', sai: S.map(function (z) { return ['$' + z[0] + '$', (ko ? 'Chính quy. ' : 'Không chính quy. ') + z[1]]; }),
      doc: 'Hỏi: máy có phải ĐẾM không giới hạn không? Phải đếm thì không chính quy.',
      steps: [['Một câu hỏi cho từng đáp án.', '', 'Đọc tới giữa chừng, có phải nhớ một con số lớn tùy ý không?'], [ko ? 'Có đúng một cái phải nhớ vô hạn.' : 'Có đúng một cái không cần nhớ nhiều.', D[0], D[1]]],
      chot: 'Nhớ số dư, nhớ chữ đầu, hữu hạn: chính quy. So hai số đếm, bình phương, nguyên tố, lặp lại: không.',
      hinh: { k: 'tbl', h: ['Từng ngôn ngữ một'], r: [D].concat(S).map(function (z, i) { return [2, (i ? '' : '*') + '$' + z[0] + '$. ' + z[1]]; }) }
    };
  });
  var DUNG = [[T`$L_1,L_2$ chính quy thì $L_1\cap L_2$ chính quy`, 'Dùng máy tích.'], [T`$L$ chính quy thì phần bù $\overline L$ chính quy`, 'Đảo ô nhận của DFA.'], [T`$L$ chính quy thì $L^R$ (viết ngược) chính quy`, 'Đảo chiều mọi mũi tên.'], [T`$L_1,L_2$ chính quy thì $L_1\setminus L_2$ chính quy`, T`$L_1\setminus L_2=L_1\cap\overline{L_2}$.`], ['Mọi ngôn ngữ hữu hạn đều chính quy', 'Liệt kê hết rồi nối bằng dấu cộng.'], [T`$L$ không chính quy thì $\overline L$ cũng không chính quy`, T`Nếu $\overline L$ chính quy thì $L$ là phần bù của nó, cũng chính quy.`], [T`$L$ chính quy thì $L^*$ chính quy`, 'Nối ô nhận về ô đầu.']];
  var SAI = [[T`Tập con của ngôn ngữ chính quy thì chính quy`, T`$a^nb^n$ nằm trong $a^*b^*$ mà không chính quy.`], [T`Hợp của vô hạn ngôn ngữ chính quy thì chính quy`, T`$\{ab\}\cup\{aabb\}\cup\cdots$ ra $a^nb^n$.`], [T`$L_1\cup L_2$ chính quy thì $L_1$ chính quy`, T`Lấy $L_1=\{a^nb^n\}$, $L_2=\overline{L_1}$: hợp lại là tất cả.`], [T`$L_1\cap L_2$ chính quy thì $L_1$ chính quy`, T`Lấy $L_2=\emptyset$ thì giao luôn rỗng.`], ['Mọi ngôn ngữ vô hạn đều không chính quy', T`$a^*$ vô hạn mà chính quy.`], [T`$L^*$ chính quy thì $L$ chính quy`, T`$L=\{a^{n^2}\}$ có $L^*=a^*$ chính quy.`], ['Hợp hai ngôn ngữ không chính quy thì không chính quy', T`$L\cup\overline L$ là tất cả các chuỗi, chính quy.`]];
  K('t38', function (r) {
    var sai = r.i(0, 1), D = r.c(sai ? SAI : DUNG), S = r.lay(sai ? DUNG : SAI, 3);
    return {
      text: 'Khẳng định nào ' + (sai ? 'SAI' : 'ĐÚNG') + '?', p: { ko: sai, d: D[0], sai: S.map(function (z) { return z[0]; }) }, dung: D[0], sai: S.map(function (z) { return [z[0], (sai ? 'Đúng. ' : 'Sai. ') + z[1]]; }),
      doc: T`Lấy $\{a^nb^n\}$ và phần bù của nó ra thử phá từng câu.`, steps: [['Chiều đi thì đúng.', T`\cup,\;\cap,\;\overline{L},\;\setminus,\;L_1L_2,\;L^*,\;L^R`, 'Chính quy qua các phép này vẫn chính quy.'], ['Chiều ngược lại thì hỏng.', '', 'Kết quả chính quy không bảo được gì về từng phần.'], ['Vậy chọn.', '', D[1]]],
      chot: 'Đi xuôi thì đúng. Đi ngược, tập con, hợp vô hạn thì sai.'
    };
  });

  /* ---------- t39 Mealy ---------- */
  K('t39', function (r) {
    var d = [], o = [], i, w = boc(r, ['0', '1'], 5, 6), q = 0, ra = '', V = [0], nx = '';
    for (i = 0; i < 3; i++) { d.push([r.i(0, 2), r.i(0, 2)]); o.push([r.i(0, 1), r.i(0, 1)]); }
    w.split('').forEach(function (c) { ra += o[q][+c]; q = d[q][+c]; V.push(q); });
    if (new Set(V).size < 3 || !/01|10/.test(ra)) return null;
    V.slice(1).forEach(function (x, j) { nx += o[x][+w[j]]; });
    function lat(s, k) { return s.slice(0, k) + (s[k] === '1' ? '0' : '1') + s.slice(k + 1); }
    var bu = ra.replace(/./g, function (c) { return c === '1' ? '0' : '1'; }), M = {}, E = [];
    [0, 1, 2].forEach(function (a) { [0, 1].forEach(function (c) { var k = a + '>' + d[a][c]; if (!M[k]) E.push(M[k] = [a, d[a][c], []]); M[k][2].push(c + '/' + o[a][c]); }); });
    var on = { 1: ['q0'] }, hs = ve(3, E.map(function (e) { return [e[0], e[1], e[2].join(', ')]; }), [], { lb: { q0: 'A', q1: 'B', q2: 'C' }, on: on });
    return {
      text: T`Máy Mealy trong hình, nhãn $x/y$ là đọc $x$ nhả $y$, bắt đầu ở $A$. Đọc $${w}$ thì nhả ra gì?`, p: { d: d, o: o, w: w }, dung: '$' + ra + '$',
      sai: [['$' + nx + '$', 'Lấy nhãn của ô vừa TỚI. Phải lấy nhãn trên mũi tên đang đi.'], ['$' + bu + '$', T`Đảo hết $0$ với $1$.`], ['$' + w + '$', 'Đó là chuỗi đọc vào.'], ['$' + lat(ra, r.i(0, ra.length - 1)) + '$', 'Sai một bit, dò lại từng mũi tên.'], ['$' + lat(ra, 0) + '$', 'Sai ngay bit đầu.'], ['$' + lat(ra, ra.length - 1) + '$', 'Sai bit cuối.']],
      doc: T`Đứng ở $A$. Mỗi chữ: tìm mũi tên có số đó ĐỨNG TRƯỚC dấu gạch, ghi số đứng sau.`,
      steps: [[T`Đứng ở $A$, đọc chữ đầu $${w[0]}$.`, T`A\xrightarrow{${w[0]}/${ra[0]}}${'ABC'[V[1]]}`, ''], ['Làm tiếp từng chữ.', '', 'Coi bảng.'], ['Chép hàng nhả ra.', ra, T`Đọc $${w.length}$ chữ thì nhả đúng $${w.length}$ chữ.`]],
      chot: 'Kẻ bảng ba hàng: đọc, đứng ở, nhả. Khỏi lạc.', bang: [0, 1, 2].map(function (a) { return [0, 1].map(function (c) { return T`$${'ABC'[a]}\xrightarrow{${c}/${o[a][c]}}${'ABC'[d[a][c]]}$`; }).join(', '); }).join('; '),
      hinh: [hs, { k: 'tbl', h: ['Đọc'].concat(w.split('')), r: [[2, 'từ ô'].concat(V.slice(0, -1).map(function (x) { return 'ABC'[x]; })), [2, 'nhả'].concat(ra.split('').map(function (c) { return '*' + c; }))] }]
    };
  });

  /* ---------- t40 cắt chuỗi ---------- */
  function cat(w, L) { if (!w) return []; for (var i = 0; i < L.length; i++) if (w.slice(0, L[i].length) === L[i]) { var z = cat(w.slice(L[i].length), L); if (z) return [L[i]].concat(z); } return null; }
  function tapL(L) { return T`\{${L.join(',\\,')}\}`; }
  K('t40', function (r) {
    var L = r.lay(['a', 'b', 'ab', 'ba', 'aa', 'bb', 'aab', 'abb', 'bab', 'aba', 'baa', 'bba'], r.i(2, 4)), sg = SAB;
    if (L.indexOf('a') >= 0 && L.indexOf('b') >= 0) return null;
    var M = motBa(r, function (w) { return !!cat(w, L); }, sg, 5, 8);
    if (!M) return null;
    function vs(w) { var z = cat(w, L); if (z) return T`Cắt được: $${z.join(T`\,|\,`)}$.`; for (var i = w.length - 1; i > 0; i--) if (cat(w.slice(0, i), L)) return T`Cắt xa nhất được $${cat(w.slice(0, i), L).join(T`\,|\,`)}$, còn $${w.slice(i)}$ thì tắc.`; return T`Tắc ngay từ đầu: không khúc nào khớp.`; }
    var mm = M.ko ? M.sai[0] : M.w, C = cat(mm, L);
    return {
      text: T`Cho $L=${tapL(L)}$. Chuỗi nào ${M.ko ? 'KHÔNG thuộc' : 'thuộc'} $L^*$?`, p: { L: L, ko: M.ko, w: M.w, sai: M.sai }, dung: chu(M.w), sai: M.sai.map(function (w) { return [chu(w), vs(w)]; }),
      doc: T`$L^*$ là ghép các khúc của $L$ bao nhiêu lần cũng được. Cắt chuỗi từ trái sang.`,
      steps: [['Cắt từ trái sang, khúc nào khớp thì cắt.', '', T`Tắc thì lùi lại, thử khúc khác.`], M.ko ? [T`Ba chuỗi kia đều cắt được. Còn ${chu(M.w)} thì không.`, '', vs(M.w)] : [T`${chu(M.w)} cắt được trọn vẹn.`, C.join(T`\;|\;`), 'Mỗi khúc đều nằm trong $L$.']],
      chot: 'Cắt được một cách là thuộc. Muốn nói không thuộc thì phải thử hết các cách cắt.',
      hinh: { k: 'str', r: [[1, chu(mm), C.map(function (z, i) { return [z, ['r', 'b', 'g', 'a'][i % 4]]; }), 'cắt được', 'g']] }
    };
  });
  K('t40', function (r) {
    var S = ['a', 'b', 'ab', 'ba', 'aa', 'bb', 'aba'], A = r.lay(S, r.i(2, 3)), B = r.lay(S, r.i(2, 3)), G = {}, n = 0, tr = '';
    if (r.k() < 0.3) A[0] = '';
    A.forEach(function (x) { B.forEach(function (y) { if (G[x + y]) tr = x + y; else { G[x + y] = 1; n++; } }); });
    if (!tr && r.k() < 0.75) return null;
    function t(L) { return T`\{${L.map(function (x) { return x || T`\varepsilon`; }).join(',\\,')}\}`; }
    var m = A.length * B.length;
    return {
      text: T`$L_1=${t(A)}$, $L_2=${t(B)}$. $L_1L_2$ có bao nhiêu chuỗi khác nhau?`, p: { A: A, B: B }, so: { d: 0 }, dung: n,
      sai: [[m, T`Quên bỏ chuỗi trùng: ${chu(tr)} ra hai lần.`], [A.length + B.length, 'Ghép thì nhân, không cộng.'], [n - 1, tr ? 'Bỏ trùng quá tay.' : 'Bỏ nhầm một chuỗi, ở đây không có chuỗi nào trùng.'], [n + 1, tr ? 'Còn sót một chuỗi trùng.' : 'Đếm dư một chuỗi.'], [n + 2, 'Đếm dư.'], [n - 2, 'Đếm thiếu.']],
      doc: T`Kẻ bảng: hàng là $L_1$, cột là $L_2$. Ghép rồi bỏ chuỗi trùng.`, steps: [['Ghép hết các cặp.', T`${A.length}\times${B.length}=${m}\text{ ô}`, ''], [tr ? 'Bỏ chuỗi trùng.' : 'Không có chuỗi nào trùng.', T`${n}\text{ chuỗi}`, tr ? T`${chu(tr)} xuất hiện nhiều lần, chỉ đếm một.` : '']],
      chot: 'Nhân trước, rồi mới trừ chuỗi trùng.',
      hinh: { k: 'tbl', h: [''].concat(B.map(function (y) { return chu(y); })), r: A.map(function (x) { return [1, chu(x)].concat(B.map(function (y) { return (x + y === tr ? '!' : '') + chu(x + y); })); }) }
    };
  });

  /* ---------- t41 biểu thức chính quy ---------- */
  var CAP = [['(a+b)*', '(a*b*)*'], ['(a+b)*', '(a*+b*)*'], ['(a+b)*', '(a*b)*a*'], ['a(ba)*', '(ab)*a'], ['a*', '(aa+a)*'], ['aa*', 'a*a'], ['(a+ba)*', '(b*a)*'], ['(ab)*', 'e+a(ba)*b'], ['a*', '(a*)*'], ['(a+b)*', '(a+b)*(a+b)*'], ['a*b', 'b+aa*b'], ['(ab)*', '(ab+abab)*']];
  K('t41', function (r) {
    var k = r.i(0, 3), P, A, B, i, u, v, x;
    for (i = 0; i < 80; i++) { P = k ? [r.c(KHOI.concat(['(a+b)*', '(a*b*)*', 'a*'])), r.c(KHOI.concat(['(a+b)*', '(a*b*)*', 'a*']))] : r.xao(r.c(CAP)); A = re(P[0], SAB); B = re(P[1], SAB); u = chungCu(A, B, SAB); v = chungCu(B, A, SAB); x = u === null ? (v === null ? 0 : 1) : v === null ? 2 : 3; if (x === k && P[0] !== P[1]) break; }
    if (x !== k) return null;
    var L = [T`$L(E_1)=L(E_2)$`, T`$L(E_1)\subset L(E_2)$, không bằng`, T`$L(E_2)\subset L(E_1)$, không bằng`, 'Không bên nào chứa bên nào'];
    var cu = u === null ? T`Mọi chuỗi của $E_1$ đều có trong $E_2$.` : T`$E_1$ có ${chu(u)} mà $E_2$ không có.`, cv = v === null ? T`Mọi chuỗi của $E_2$ đều có trong $E_1$.` : T`$E_2$ có ${chu(v)} mà $E_1$ không có.`;
    return {
      text: T`Quan hệ giữa $E_1=${retex(P[0])}$ và $E_2=${retex(P[1])}$ là gì?`, p: { a: P[0], b: P[1] }, dung: L[k], sai: [0, 1, 2, 3].filter(function (j) { return j !== k; }).map(function (j) { return [L[j], cu + ' ' + cv]; }),
      doc: T`Hỏi hai câu: có chuỗi nào $E_1$ có mà $E_2$ không? Rồi hỏi ngược lại.`,
      steps: [[T`$E_1$ có gì mà $E_2$ không có?`, u === null ? '' : u || T`\varepsilon`, cu], [T`$E_2$ có gì mà $E_1$ không có?`, v === null ? '' : v || T`\varepsilon`, cv], ['Ghép hai câu trả lời.', L[k].indexOf('$') === 0 && k < 1 ? L[k].slice(1, -1) : '', ['Không ai có gì riêng: bằng nhau.', T`Chỉ $E_2$ có phần riêng: $E_1$ nằm trong $E_2$.`, T`Chỉ $E_1$ có phần riêng: $E_2$ nằm trong $E_1$.`, 'Bên nào cũng có phần riêng.'][k]]],
      chot: T`Thử $\varepsilon,a,b,aa,ab,ba,bb$ là gần như luôn đủ.`,
      hinh: { k: 'tbl', h: ['Chuỗi', '$E_1$', '$E_2$'], r: ['', 'a', 'b', 'aa', 'ab', 'ba', 'bb'].concat([u, v].filter(function (z) { return z !== null && z.length > 2; })).filter(function (z, j, M) { return M.indexOf(z) === j; }).map(function (w) { var p = nhan(A, w, SAB), q = nhan(B, w, SAB); return [1, chu(w), (p === q ? '' : p ? '*' : '!') + (p ? 'có' : 'không'), (p === q ? '' : q ? '*' : '!') + (q ? 'có' : 'không')]; }) }
    };
  });
  K('t41', function (r) {
    var s = r.c(KHOI.filter(function (z) { return z.length > 4; })), D = re(s, SAB), M = motBa(r, function (w) { return nhan(D, w, SAB); }, SAB, 2, 6);
    if (!M) return null;
    var it = ngan(D, 4), cd = chet(D);
    function tac(w) { for (var i = 1; i <= w.length; i++) if (cd[chay(D, w.slice(0, i), SAB)]) return i === 1 ? T`Sai ngay chữ đầu: không chuỗi nào của $E$ bắt đầu bằng $${w[0]}$.` : T`Tới $${w.slice(0, i - 1)}$ còn được, thêm $${w[i - 1]}$ là hết đường.`; return 'Dừng ở đây thì còn thiếu, phải viết thêm nữa mới thuộc.'; }
    return {
      text: T`Cho $E=${retex(s)}$. Chuỗi nào ${M.ko ? 'KHÔNG thuộc' : 'thuộc'} $L(E)$?`, p: { s: s, ko: M.ko, w: M.w, sai: M.sai }, dung: chu(M.w), sai: M.sai.map(function (w) { return [chu(w), M.ko ? 'Ghép ra được nên thuộc.' : tac(w)]; }),
      doc: T`Dịch biểu thức ra tiếng thường: dấu $+$ là HOẶC, dấu $*$ là lặp mấy lần cũng được, kể cả $0$ lần.`,
      steps: [['Vài chuỗi ngắn nhất cho dễ hình dung.', it.map(function (w) { return w || T`\varepsilon`; }).join(T`,\;`), ''], ['Dò từng đáp án từ trái sang.', '', M.ko ? T`Ba chuỗi kia ghép ra được. Còn ${chu(M.w)}: ` + tac(M.w) : T`Chỉ ${chu(M.w)} ghép ra được trọn vẹn.`]],
      chot: 'Nhìn chữ đầu và chữ cuối trước, loại nhanh nhất.'
    };
  });

  SINH.AU = { re: re, nhan: nhan, chungCu: chungCu, gop: gop, det: det };
})();
