/* Automata bằng hình: thấy máy kiểu này thì đọc ra cái này (dạng 20-25, 36-41). Nối thêm vào VOLONG, web và sổ tay PDF dùng chung.
   Máy viết gọn: 'ô, ô* | từ chữ tới; ...'. Ô đầu tiên là ô bắt đầu, * là ô nhận, ! là ô chết, @cột,hàng là chỗ đứng. Cung có ! phía trước thì tô cam.
   HINHMAY[so]: danh sách thẻ, soan/kiem_hinh.cjs chạy thử từng máy với biểu thức e */
(function () {
  var CAM = '#d9601a', LA = '#0a8a5f', XANH = '#3767ee', XAM = '#8a93a8', CX = 88, CY = 88, BK = 20;
  function doc(s) {
    var p = s.split('|'), o = [], e = [];
    p[0].trim().split(/\s+/).forEach(function (x, i) { var m = /^([^*!@]+)([*!]*)(?:@([\d.]+),([\d.]+))?$/.exec(x); o.push({ t: m[1], n: m[2].indexOf('*') >= 0, c: m[2].indexOf('!') >= 0, x: m[3] ? +m[3] : i, y: m[4] ? +m[4] : 0 }); });
    (p[1] || '').split(';').forEach(function (x) { x = x.trim(); if (!x) return; var m = x[0] === '!', a = (m ? x.slice(1) : x).split(' '); e.push({ a: a[0], l: a[1], b: a[2], m: m }); });
    return { o: o, e: e };
  }
  function ve(s, o) {
    o = o || {}; var M = doc(s), cx = o.cx || CX, N = {}, h = '', W, H, tren = 14, duoi = 0;
    M.o.forEach(function (q) { N[q.t] = q; });
    M.e.forEach(function (e) { var a = N[e.a], b = N[e.b]; if (a === b && !a.y) tren = Math.max(tren, 48); if (a === b && a.y) duoi = Math.max(duoi, 44); if (b.x < a.x - 1 || (b.x < a.x && b.y === a.y)) duoi = Math.max(duoi, a.x - b.x > 1 ? 58 : 24); if (b.x > a.x + 1 && a.y === b.y) tren = Math.max(tren, 50); if (a !== b && a.y === b.y && M.e.some(function (g) { return g.a === e.b && g.b === e.a; })) tren = Math.max(tren, 24); });
    function X(q) { return 46 + q.x * cx; } function Y(q) { return tren + BK + q.y * CY; }
    W = 46 + Math.max.apply(0, M.o.map(function (q) { return q.x; })) * cx + 28 + (M.e.some(function (e) { return N[e.a].x === N[e.b].x && e.a !== e.b && M.e.some(function (g) { return g.a === e.b && g.b === e.a; }); }) ? 12 : 0) + (/\/./.test(s.split('|')[1] || '') && M.o.length < 2 ? 14 : 0); H = tren + 2 * BK + 6 + Math.max.apply(0, M.o.map(function (q) { return q.y; })) * CY + duoi;
    function ten(x, y, u, v, m) { return '<polygon fill="' + m + '" points="' + [[x, y], [x - u * 10 - v * 5, y - v * 10 + u * 5], [x - u * 10 + v * 5, y - v * 10 - u * 5]].map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>'; }
    function nhan(x, y, t, m) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="middle" font-size="15" font-weight="800" fill="' + m + '" class="hm-n">' + t.replace(/\^(\*)/g, '*') + '</text>'; }
    M.e.forEach(function (e) {
      var a = N[e.a], b = N[e.b], m = e.m ? CAM : a.c || b.c ? XAM : 'currentColor', w = e.m ? 3 : 2, x1 = X(a), y1 = Y(a), x2 = X(b), y2 = Y(b);
      if (a === b) { var d = a.y ? 1 : -1; h += '<path d="M' + (x1 - 10) + ' ' + (y1 + d * 17) + ' C' + (x1 - 26) + ' ' + (y1 + d * 50) + ' ' + (x1 + 26) + ' ' + (y1 + d * 50) + ' ' + (x1 + 10) + ' ' + (y1 + d * 17) + '" fill="none" stroke="' + m + '" stroke-width="' + w + '"/>' + ten(x1 + 9, y1 + d * 18, -.4, -d * .92, m) + nhan(x1, y1 + (d < 0 ? -47 : 58), e.l, m); return; }
      var nguoc = M.e.some(function (f) { return f.a === e.b && f.b === e.a; }), xa = a.y === b.y && Math.abs(a.x - b.x) > 1, dx = x2 - x1, dy = y2 - y1, l = Math.sqrt(dx * dx + dy * dy), u = dx / l, v = dy / l, k = xa ? 56 * Math.min(1.5, Math.abs(a.x - b.x) / 2) + 14 : nguoc ? 24 : 0;
      var qx = (x1 + x2) / 2 + v * k, qy = (y1 + y2) / 2 - u * k, l1 = Math.hypot(qx - x1, qy - y1), l2 = Math.hypot(x2 - qx, y2 - qy), u2 = (x2 - qx) / l2, v2 = (y2 - qy) / l2, sx = x1 + (qx - x1) / l1 * BK, sy = y1 + (qy - y1) / l1 * BK, tx = x2 - u2 * (BK + 2), ty = y2 - v2 * (BK + 2);
      h += '<path d="M' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ' Q' + qx.toFixed(1) + ' ' + qy.toFixed(1) + ' ' + (tx - u2 * 6).toFixed(1) + ' ' + (ty - v2 * 6).toFixed(1) + '" fill="none" stroke="' + m + '" stroke-width="' + w + '"/>' + ten(tx, ty, u2, v2, m);
      var c0 = !k && a.y !== b.y ? .3 : .5, lx = k ? k * .62 + 13 : 12, mx = x1 + dx * c0 + v * lx, my = y1 + dy * c0 - u * lx; h += nhan(mx, my + 5, e.l, m);
    });
    M.o.forEach(function (q, i) {
      var x = X(q), y = Y(q), m = q.c ? XAM : q.n ? LA : 'currentColor';
      if (q.t === '…') { h += nhan(x, y + 5, '…', m); return; }
      if (!i && !o.kd) h += '<path d="M' + (x - 44) + ' ' + y + 'H' + (x - 28) + '" stroke="currentColor" stroke-width="2.5"/>' + ten(x - 21, y, 1, 0, 'currentColor');
      h += '<circle cx="' + x + '" cy="' + y + '" r="' + BK + '" fill="' + (q.n ? '#0a8a5f22' : 'none') + '" stroke="' + m + '" stroke-width="2.5"' + (q.c ? ' stroke-dasharray="4 4"' : '') + '/>' + (q.n ? '<circle cx="' + x + '" cy="' + y + '" r="' + (BK - 4.5) + '" fill="none" stroke="' + m + '" stroke-width="2"/>' : '');
      var c = q.c ? '✕' : o.ten ? q.t : ''; if (c) h += '<text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-size="' + (c.length > 4 ? 10 : c.length > 2 ? 11.5 : 14) + '" font-weight="800" fill="' + m + '">' + c + '</text>';
    });
    return '<svg class="hm" viewBox="0 0 ' + W + ' ' + H + '" style="width:' + W + 'px" role="img">' + h + '</svg>';
  }
  /* dãy khối chữ: 'ab|aa|baa' tô màu từng mảnh */
  function manh(s, chu) {
    var h = '', x = 4, M = [CAM, XANH, LA, '#8b3fd6']; s.split('|').forEach(function (p, i) { var w = p.length * 24; h += '<rect x="' + x + '" y="6" width="' + (w - 3) + '" height="32" rx="7" fill="' + M[i % 4] + '"/>'; p.split('').forEach(function (c, j) { h += '<text x="' + (x + j * 24 + 10.5) + '" y="28" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">' + c + '</text>'; }); if (chu && chu[i]) h += '<text x="' + (x + w / 2 - 1) + '" y="56" text-anchor="middle" font-size="13" font-weight="800" fill="' + M[i % 4] + '">' + chu[i] + '</text>'; x += w + 5; });
    return '<svg class="hm" viewBox="0 0 ' + x + ' ' + (chu ? 62 : 44) + '" style="width:' + x + 'px" role="img">' + h + '</svg>';
  }
  function hop(L, ten) { // cái hộp đựng chuỗi
    var w = Math.max(74, L.length * 46 + 14), h = '<rect x="3" y="8" width="' + (w - 6) + '" height="46" rx="9" fill="none" stroke="currentColor" stroke-width="2.5"/>'; L.forEach(function (c, i) { h += '<rect x="' + (12 + i * 46 + (L.length === 1 ? 6 : 0)) + '" y="18" width="38" height="26" rx="6" fill="' + CAM + '"/><text x="' + (31 + i * 46 + (L.length === 1 ? 6 : 0)) + '" y="37" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">' + c + '</text>'; });
    return '<div class="hm-h"><svg class="hm" viewBox="0 0 ' + w + ' 60" style="width:' + w + 'px" role="img">' + h + '</svg><b>' + ten + '</b></div>';
  }
  function luoi(va) { // máy tích 2x2
    var h = '', D = [['đậu', 'đậu'], ['đậu', 'rớt'], ['rớt', 'đậu'], ['rớt', 'rớt']]; D.forEach(function (d, i) { var ok = va ? i === 0 : i < 3, x = 6 + (i % 2) * 106, y = 6 + (i > 1 ? 50 : 0); h += '<rect x="' + x + '" y="' + y + '" width="100" height="44" rx="9" fill="' + (ok ? LA : 'none') + '" stroke="' + (ok ? LA : XAM) + '" stroke-width="2"/><text x="' + (x + 50) + '" y="' + (y + 27) + '" text-anchor="middle" font-size="14" font-weight="800" fill="' + (ok ? '#fff' : XAM) + '">' + d.join(' + ') + '</text>'; });
    return '<svg class="hm" viewBox="0 0 218 106" style="width:218px" role="img">' + h + '</svg>';
  }
  function so(L, k) { var h = '<path d="M6 40H' + (k * 20 + 24) + '" stroke="currentColor" stroke-width="2"/>'; for (var i = 1; i <= k; i++) { var c = L.indexOf(i) >= 0; h += '<circle cx="' + (i * 20) + '" cy="40" r="' + (c ? 9 : 2.5) + '" fill="' + (c ? LA : XAM) + '"/>' + (c ? '<text x="' + i * 20 + '" y="22" text-anchor="middle" font-size="14" font-weight="800" fill="' + LA + '">' + i + '</text>' : ''); } return '<svg class="hm" viewBox="0 0 ' + (k * 20 + 28) + ' 54" style="width:' + (k * 20 + 28) + 'px" role="img">' + h + '</svg>'; }

  var AB = 'a,b';
  /* thẻ: m máy, e biểu thức (kiểm bằng code), t chữ to, c câu chốt, o tuỳ chọn vẽ, h hình khác, k số ô ít nhất phải bằng số ô vẽ */
  var H = {
    20: [['Nhìn hình đọc ra ngôn ngữ', [
      { m: 's 1 2* | s b s; !s a 1; 1 a 1; !1 b 2; 2 ' + AB + ' 2', e: '(a+b)^*ab(a+b)^*', t: 'Ô nhận lặp MỌI chữ: "có chứa"', c: 'Vô rồi khỏi ra. Đọc chữ trên đường cam: `ab`.' },
      { m: 's 1 2* | s ' + AB + ' s; !s a 1; !1 b 2', e: '(a+b)^*ab', t: 'Ô ĐẦU lặp mọi chữ, cuối cụt: "kết thúc bằng"', c: 'Đọc đường cam: kết thúc bằng `ab`.' },
      { m: 's 1* x!@0,1 | !s a 1; 1 ' + AB + ' 1; s b x; x ' + AB + ' x', e: 'a(a+b)^*', t: 'Sai chữ đầu là rơi hố: "bắt đầu bằng"', c: 'Hố là ô nét đứt: vô rồi kẹt luôn.' },
      { m: 's* 1 2 | s b s; !s a 1; 1 b 1; !1 a 2; 2 b 2; !2 a s', e: '(b+ab^*ab^*a)^*', t: 'Vòng tròn $k$ ô: đếm dư cho $k$', c: 'Ba ô, đi bằng `a`: số chữ `a` chia hết cho $3$.' },
      { m: 's* 1* x! | s b s; !s a 1; 1 b 1; 1 a x; x ' + AB + ' x', e: 'b^*+b^*ab^*', t: 'Đi thẳng rồi rơi hố: "nhiều nhất"', c: 'Đi được một bước `a`. Bước hai là chết: nhiều nhất một chữ `a`.' },
      { m: 's 1* x! | s b s; !s a 1; 1 b 1; 1 a x; x ' + AB + ' x', e: 'b^*ab^*', t: 'Y hình trên, ô đầu KHÔNG nhận: "đúng"', c: 'Đúng một chữ `a`. Chỉ khác mỗi viền đôi ở ô đầu.' }]],
      ['Nhảy ε', [{ m: 's 1 2* | !s ε 1; 1 b 2; 2 a 2', e: 'ba^*', t: 'Đứng ở ô đầu là đứng luôn ở ô kế', c: 'Mũi tên ε đi miễn phí, không tốn chữ nào. Có MỘT đường tới ô nhận là đậu.' }]]],
    21: [['Biến NFA thành DFA', [
      { m: 's q* | s ' + AB + ' s; !s a q', e: '(a+b)^*a', o: { ten: 1 }, t: 'NFA: chữ `a` có hai đường', c: 'Đọc `a` thì vừa ở lại $s$, vừa qua $q$. Đứng HAI ô cùng lúc.' },
      { m: 's s,q* | s b s; !s a s,q; s,q a s,q; s,q b s', e: '(a+b)^*a', o: { ten: 1 }, k: 1, t: 'DFA: gom hai ô đó thành MỘT ô', c: 'Nhóm nào có dính ô nhận cũ thì nhận.' },
      { m: 's q* ∅! | s a q; q ' + AB + ' ∅; ∅ ' + AB + ' ∅; !s b ∅', e: 'a', t: 'Không có đường đi: rơi vào $\\emptyset$', c: 'NFA thì bỏ trống. DFA phải vẽ hố. Đề hỏi "tính cả ô chết" là tính nó.' }]],
      ['Nhìn là ra số ô', [{ m: 's 1 2* | s ' + AB + ' s; !s a 1; 1 ' + AB + ' 2', e: '(a+b)^*a(a+b)', t: 'Chữ thứ $k$ từ cuối: DFA cần $2^k$ ô', c: 'Sau chữ `a` còn đúng một bước nữa, nên `a` đứng thứ $2$ từ cuối: $2^2=4$ ô.' }]]],
    22: [['Thấy hình này, viết liền biểu thức', [
      { m: 's 1 2* | s a 1; 1 b 2', e: 'ab', t: 'Đi thẳng: viết liền', c: 'Qua `a` rồi qua `b`.' },
      { m: 's 1* | s ' + AB + ' 1', e: 'a+b', t: 'Hai chữ một mũi tên: dấu cộng', c: 'Cộng nghĩa là HOẶC.' },
      { m: 's* | !s a s', e: 'a^*', t: 'Vòng tại chỗ: dấu sao', c: 'Quay mấy lần cũng được, không quay cũng được.' },
      { m: 's 1* | !s b s; s a 1', e: 'b^*a', t: 'Vòng ở ô TRƯỚC: sao đứng trước', c: 'Quay `b` cho đã rồi mới đi `a`.' },
      { m: 's 1* | s a 1; !1 b 1', e: 'ab^*', t: 'Vòng ở ô SAU: sao đứng sau', c: 'Đi `a` xong mới được quay `b`.' },
      { m: 's* 1 | !s a 1; !1 b s', e: '(ab)^*', t: 'Đi một vòng VỀ ô nhận', c: 'Đọc cả vòng, bỏ ngoặc, thêm sao.' },
      { m: 's 1* | !s a 1; !1 b s', e: '(ab)^*a', t: 'Cũng vòng đó, nhận ở ô KIA', c: 'Đi mấy vòng rồi bước thêm một bước `a`.' },
      { m: 's* 1 | !s b s; !s a 1; 1 b 1; !1 a s', e: '(b+ab^*a)^*', t: 'Một ô có HAI vòng: cộng trong ngoặc sao', c: 'Vòng nhỏ `b`, vòng lớn $ab^*a$. Đây là "số chữ `a` chẵn".' },
      { m: 's 1* | s r s; s s 1; 1 u 1; 1 t s', e: 'r^*s(u+tr^*s)^*', t: 'Mẫu cho MỌI máy hai ô', c: 'Quay $r$, qua bằng $s$. Rồi quay $u$, hoặc về $t$, quay $r$, qua $s$ lại. Thay chữ vô là xong.' }]],
      ['Khử một ô', [
        { m: 'A X B* | A a X; !X b X; X c B', e: 'ab^*c', o: { ten: 1 }, t: 'Muốn xóa ô $X$', c: 'Nhìn ba thứ: chữ VÔ, chữ QUAY, chữ RA.' },
        { m: 'A B*@1.6,0 | !A ab^*c B', o: { ten: 1 }, t: 'Thay bằng: vô, quay sao, ra', c: 'Không có vòng thì chỉ vô rồi ra. Đã có sẵn đường $A$ tới $B$ thì cộng thêm.' }]],
      ['ε và ∅', [
        { m: 's 1* | !s ε 1', e: 'ε', t: 'ε là đường MIỄN PHÍ, như số $1$', c: '$\\varepsilon r=r$, như $1\\times r$.' },
        { m: 's 1* |', e: '∅', t: '∅ là KHÔNG có đường, như số $0$', c: '$\\emptyset r=\\emptyset$, $\\emptyset+r=r$. Riêng $\\emptyset^*=\\varepsilon$: đứng yên thì vẫn được.' }]]],
    23: [['Hai ô nào gộp được', [
      { m: 's P*@1,0 Q*@1,1 | s a P; s b Q; P ' + AB + ' P; Q ' + AB + ' Q', e: '(a+b)(a+b)^*', o: { ten: 1 }, t: 'P với Q đi đâu cũng y nhau', c: 'Cùng nhận, đọc chữ nào cũng ở lại vùng nhận. Gộp.' },
      { m: 's PQ* | s ' + AB + ' PQ; PQ ' + AB + ' PQ', e: '(a+b)(a+b)^*', o: { ten: 1 }, k: 1, t: 'Gộp xong còn hai ô', c: '$s$ không gộp được: một bên nhận, một bên không.' },
      { m: 's* 1@1,0 z@1,1 | s a 1; 1 a s; z a s', e: '(aa)^*', o: { ten: 1 }, t: 'Không ai trỏ tới $z$: bỏ liền', c: 'Bỏ ô mồ côi TRƯỚC, rồi mới gộp.' },
      { m: 's 1 2* x! | !s a 1; !1 a 2; 2 a x; x a x', e: 'aa', o: { ten: 1 }, k: 1, t: '$s$ và $1$ giống mà KHÁC', c: 'Đưa thêm `a`: ô $1$ đậu, ô $s$ chưa. Có một chuỗi đuôi phân biệt là không gộp.' }]]],
    24: [['Vì sao bơm được', [
      { m: 's o q* | s x o; !o y o; o z q', e: 'xy^*z', t: 'Chuỗi dài thì phải đi VÒNG', c: 'Quay vòng $y$ mấy lần cũng đậu: `xz`, `xyz`, `xyyz`. Quay thử mà rớt thì không có máy nào hết.' },
      { h: function () { return manh('aaaa|bbbb', ['p chữ a', 'p chữ b']); }, t: '$p$ chữ đầu toàn `a`', c: 'Khúc $y$ phải nằm trong $p$ chữ đầu, tức trong phần cam.' },
      { h: function () { return manh('aaaaaa|bbbb', ['dư chữ a', 'vẫn p chữ b']); }, t: 'Bơm lên là lệch', c: 'Chỉ `a` mọc thêm, `b` đứng yên. Hết bằng nhau: $a^nb^n$ không chính quy.' },
      { h: function () { return so([1, 4, 9, 16], 18); }, r: 1, t: '$a^{n^2}$: khoảng cách càng lúc càng xa', c: 'Từ $9$ nhảy tới $16$. Bơm thêm một khúc nhỏ là rơi vào giữa, trật.' }]]],
    25: [['Quy tắc thành máy', [
      { m: 's* 1* x! | s 0 s; !s 1 1; 1 0 s; !1 1 x; x 0,1 x', e: '(0+10)^*(ε+1)', t: 'Cấm trực hai ngày liền (`11`)', c: 'Ô giữa nghĩa là "hôm qua vừa trực". Trực nữa là rơi hố.' },
      { h: function () { return luoi(1); }, t: 'VÀ: cả hai máy cùng đậu', c: 'Lấy số ô nhận hai máy nhân nhau.' },
      { h: function () { return luoi(0); }, t: 'HOẶC: chỉ bỏ ô rớt cả hai', c: 'Tổng số cặp trừ đi cặp cùng rớt. Hai máy hai ô: $4-1=3$.' }]],
      ['Trải máy ra theo ngày', [{ m: 'N0 n1@1,0 t1@1,1 n2@2,0 t2@2,1 n3*@3,0 t3*@3,1 | N0 0 n1; !N0 1 t1; n1 0 n2; n1 1 t2; !t1 0 n2; n2 0 n3; !n2 1 t3; t2 0 n3', r: 1, t: 'Mỗi cột là một ngày, đường cam là lịch `101`', c: 'Hàng trên là nghỉ, hàng dưới là trực. Không có mũi tên ngang ở hàng dưới vì cấm trực liền. Lịch rẻ nhất là đường đi rẻ nhất.' }]]],
    36: [['Đề nói gì, máy hình gì, mấy ô', [
      { m: 's 1 2* | s b s; !s a 1; 1 a 1; !1 b 2; 2 ' + AB + ' 2', e: '(a+b)^*ab(a+b)^*', k: 1, t: 'Chứa `ab`: $3$ ô', c: 'Dài $2$ thì $2+1$. Tới đích thì ở luôn.' },
      { m: 's 1 2* | s b s; !s a 1; 1 a 1; !1 b 2; 2 a 1; 2 b s', e: '(a+b)^*ab', k: 1, t: 'Kết thúc bằng `ab`: $3$ ô', c: 'Cũng $2+1$, nhưng tới đích rồi vẫn phải quay lại.' },
      { m: 's 1 2* x!@1,1 | !s a 1; !1 b 2; 2 ' + AB + ' 2; s b x; 1 a x; x ' + AB + ' x', e: 'ab(a+b)^*', k: 1, t: 'Bắt đầu bằng `ab`: $4$ ô', c: '$2+2$: thêm cái hố cho đứa đi sai.' },
      { m: 's* 1* x! | s 0 s; !s 1 1; 1 0 s; !1 1 x; x 0,1 x', e: '(0+10)^*(ε+1)', k: 1, t: 'Không chứa `11`: $3$ ô', c: 'Lấy máy "có chứa", đổi nhận với không nhận.' },
      { m: 's* 1 2 | s b s; !s a 1; 1 b 1; !1 a 2; 2 b 2; !2 a s', e: '(b+ab^*ab^*a)^*', k: 1, t: 'Số `a` chia hết cho $3$: $3$ ô', c: 'Mỗi ô nhớ một số dư. Chữ `b` thì đứng yên.' },
      { m: 'cc* lc@1,0 cl@0,1 ll@1,1 | cc a lc; lc a cc; cl a ll; ll a cl; cc b cl; cl b cc; lc b ll; ll b lc', o: { ten: 1 }, e: '(aa+bb+(ab+ba)(aa+bb)^*(ab+ba))^*', k: 1, giau: 1, t: '`a` chẵn VÀ `b` chẵn: $2\\times2$ ô', c: 'Ngang đếm `a`, dọc đếm `b`. Tên ô: c là chẵn, l là lẻ.' }]]],
    37: [['Văn phạm chính là máy', [
      { m: 'S A* | !S a S; S b A', e: 'a^*b', o: { ten: 1 }, t: '$S\\to aS\\mid bA$, $A\\to\\varepsilon$', c: '$S\\to aS$ là vòng tại $S$. $S\\to bA$ là mũi tên qua $A$. $A\\to\\varepsilon$ là ô nhận.' },
      { m: 'S* A | S a A; A b S', e: '(ab)^*', o: { ten: 1 }, t: '$S\\to aA\\mid\\varepsilon$, $A\\to bS$', c: 'Đi một vòng về $S$: $(ab)^*$.' },
      { h: function () { return manh('aaa|b', ['mọc', 'gốc']); }, t: 'Biến đứng CUỐI: $S\\to aS\\mid b$', c: 'Chữ `a` xếp dần, gốc `b` nằm chót: $a^*b$.' },
      { h: function () { return manh('b|aaa', ['gốc', 'mọc']); }, t: 'Biến đứng ĐẦU: $S\\to Sa\\mid b$', c: 'Gốc `b` nằm trước: $ba^*$.' },
      { h: function () { return manh('aaa|bbb', ['trái', 'phải']); }, t: 'Biến ở GIỮA: $S\\to aSb\\mid\\varepsilon$', c: 'Mỗi lần thay mọc HAI đầu cùng lúc nên bằng nhau: $a^nb^n$. Hết chính quy.' }]]],
    38: [['Máy nhớ được hay không', [
      { m: 's* 1 2 | !s a 1; !1 a 2; !2 a s', e: '(aaa)^*', t: 'Đếm DƯ: đi vòng, đủ ô', c: 'Quay lại ô cũ được nên hữu hạn ô. Chính quy.' },
      { m: '0 1 2 3 … | !0 a 1; !1 a 2; !2 a 3; !3 a …', o: { ten: 1 }, r: 1, t: 'Đếm THẬT ($a^nb^n$): đi mãi không hết ô', c: 'Phải nhớ đã đọc bao nhiêu `a`. Số đó to tùy ý nên không máy nào đủ ô. Không chính quy.' }]],
      ['Lấy phần bù', [
        { m: 's q* | s b s; s a q; q a q; q b s', e: '(a+b)^*a', o: { ten: 1 }, t: 'Kết thúc bằng `a`', c: 'DFA đủ mũi tên.' },
        { m: 's* q | s b s; s a q; q a q; q b s', e: 'ε+(a+b)^*b', o: { ten: 1 }, t: 'Phần bù: đổi viền đôi', c: 'Mũi tên giữ y nguyên. NFA mà đổi kiểu này là SAI, phải có DFA trước.' }]]],
    39: [['Nhả chữ ở đâu', [
      { h: function () { return ve('A | !A a/1,b/0 A'); }, t: 'Mealy: chữ ra nằm trên MŨI TÊN', c: 'Đọc `a` nhả $1$, đọc `b` nhả $0$. Đưa `aba` ra `101`: vào ba, ra ba.' },
      { h: function () { return ve('q/0 q/1 | q/0 b q/0; q/0 a q/1; q/1 a q/1; q/1 b q/0', { ten: 1 }); }, t: 'Moore: chữ ra nằm trong Ô', c: 'Đứng ở đâu nhả số ở đó, kể cả lúc chưa đọc gì. Đưa `aba` ra `0101`: DƯ một số ở đầu.' }]]],
    40: [['Cắt chuỗi thành mảnh', [
      { h: function () { return manh('ab|aa|baa|ab|aa'); }, r: 1, t: '`abaabaaabaa` với $L=\\{ab,aa,baa\\}$', c: 'Cắt hết, mảnh nào cũng có trong $L$: thuộc $L^*$. Đếm được $5$ mảnh nên cũng thuộc $L^5$.' },
      { h: function () { return '<div class="hm-d">' + hop(['a', 'ab'], 'L₁') + hop(['b'], 'L₂') + '</div>' + '<div class="hm-d">' + hop(['ab', 'abb'], 'L₁L₂') + '</div>'; }, t: 'Ghép: mỗi đứa bên trái dán mỗi đứa bên phải', c: 'Bên trái luôn đứng trước. Có thể trùng nhau nên số chuỗi có khi ÍT hơn tích.' },
      { h: function () { return '<div class="hm-d">' + hop([], '∅') + hop(['ε'], '{ε}') + '</div>'; }, t: 'Hộp rỗng khác hộp có chuỗi rỗng', c: '$\\emptyset$ ghép ai cũng ra $\\emptyset$. $\\{\\varepsilon\\}$ ghép ai ra người đó. $\\emptyset^*=\\{\\varepsilon\\}$.' }]]],
    41: [['Mỗi biểu thức là một cái máy', [
      { m: 's* | !s ' + AB + ' s', e: '(a+b)^*', t: '$(a+b)^*$: mọi chuỗi', c: 'Mỗi vòng tự chọn `a` hay `b`. Muốn gì cũng có.' },
      { m: 's* 1* | !s a s; s b 1; !1 b 1', e: 'a^*b^*', t: '$a^*b^*$: qua `b` là hết đường về', c: 'Không bao giờ có `ba`. Thả `ba` là lộ.' },
      { m: 's* 1*@1,0 2*@1,1 | s a 1; s b 2; !1 a 1; !2 b 2', e: 'a^*+b^*', t: '$a^*+b^*$: chọn phe rồi ở luôn', c: 'Toàn `a` hoặc toàn `b`. Thả `ab` là lộ.' },
      { m: 's* 1 | !s a 1; !1 b s', e: '(ab)^*', t: '$(ab)^*$: đủ cặp mới về', c: 'Có `abab`, không có `a`, không có `aabb`.' },
      { m: 's 1* | s a 1; !1 b 1', e: 'ab^*', t: '$ab^*$: sao chỉ dính chữ sát nó', c: 'Một chữ `a` rồi toàn `b`. Khác hẳn $(ab)^*$.' },
      { m: 's* 1 | !s b s; !s a 1; 1 a 1; !1 b s', e: '(a^*b)^*', t: '$(a^*b)^*$: rỗng, hoặc kết thúc bằng `b`', c: 'Đi qua `a` là phải có `b` mới về được. Thả `a` là lộ.' }]]]
  };
  window.HINHMAY = { H: H, doc: doc, ve: ve };

  var cu = window.VOLONG;
  window.VOLONG = {
    co: function (n) { return !!H[n] || cu.co(n); },
    ve: function (n, r) {
      if (!H[n]) return cu.ve(n, r);
      return H[n].map(function (p, i) {
        return '<section class="vl"><h4><i>' + (i + 1) + '</i>' + p[0] + '</h4><div class="hm-l">' + p[1].map(function (x) {
          var rong = x.r || (x.m && Math.max.apply(0, doc(x.m).o.map(function (q) { return q.x; })) > 2);
          return '<figure class="hm-t' + (rong ? ' rong' : '') + '"><div class="hm-v">' + (x.h ? x.h() : ve(x.m, x.o)) + '</div>' + (x.e && !x.giau && x.e.length > 1 && x.t.indexOf('$' + x.e + '$') < 0 ? '<div class="hm-e">' + r('$' + x.e.replace(/ε/g, '\\varepsilon ') + '$') + '</div>' : '') + '<figcaption><b>' + r(x.t) + '</b><span>' + r(x.c) + '</span></figcaption></figure>';
        }).join('') + '</div></section>';
      });
    }
  };
})();
