/* Nấc 1 "Nghịch": mỗi dạng một mô hình nhỏ để tự thấy quy luật trước khi đụng công thức.
   NGHICH[tid] = { hoi, s:[[khoa, nhan, min, max, buoc, macdinh, doi?]], b:[[chu, khoa, gia tri]], spec(p), say(p), nv:[[nhiem vu, dat(p)]], thay }
   hoặc { may: {...} } = máy trạng thái bấm chữ. */
(function () {
  var vn = VIZ.vn, E = Math.exp, P = Math.pow, LN = Math.log, A = Math.abs, run = HK.run;
  var pc = function (v) { return vn(v * 100, 1) + '\\%'; };
  var pt = function (v) { return Math.round(v * 100) + '%'; };
  var n1 = function (v) { return vn(v, 1); }, n2 = function (v) { return vn(v, 2); };
  var near = function (a, b, e) { return A(a - b) <= e; };
  var T = function (v) { return vn(v, 2).replace(',', '{,}').replace('−', '-'); };
  var N = window.NGHICH = {};

  /* --- hai nhóm đổi chỗ --- */
  function nhom(A1, B1, u, v, hoi, thay, nv) {
    return {
      hoi: hoi, thay: thay, nv: nv,
      s: [['u', A1 + ' → ' + B1, 0, 1, 0.05, u, pt], ['v', B1 + ' → ' + A1, 0, 1, 0.05, v, pt]],
      spec: function (p) {
        var r = 1 - p.u - p.v, f = function (x) { return p.u + r * x; }, s = p.u / (p.u + p.v || 1);
        return [{ k: 'flow', h: 118, box: [['A', 20, 60, A1, '', 'g'], ['B', 80, 60, B1, '', 'r']], arr: [['A', 'B', pt(p.u), 'r', 0, -13], ['B', 'A', pt(p.v), 'g', 0, -13]] },
          { k: 'plot', h: 190, x: [0, 10, 'tháng'], y: [0, 1, 'phần ' + B1], xt: [0, 2, 4, 6, 8, 10], yt: [[0, '0%'], [0.5, '50%'], [1, '100%']], e: [['s', 0, run(f, 0, 10), 'b', { line: 1 }], ['s', 0, run(f, 1, 10), 'a', { line: 1 }]].concat(p.u + p.v > 0 ? [['h', 0, s, 'đứng yên ' + n1(s * 100) + '%', 'x']] : []) }];
      },
      say: function (p) { var t = p.u + p.v; return t ? 'Đứng yên ở $\\frac{\\text{vào}}{\\text{vào}+\\text{ra}}=\\frac{' + T(p.u) + '}{' + T(p.u) + '+' + T(p.v) + '}=' + pc(p.u / t).replace(',', '{,}') + '$' : 'Không ai đổi chỗ thì mọi thứ đứng im.'; }
    };
  }
  var tl = function (p) { return p.u / (p.u + p.v || 1); };
  N.t01 = nhom('Khỏe', 'Nhiễm', 0.2, 0.25, 'Hai đường: một làng bắt đầu không ai bệnh, một làng ai cũng bệnh. Kéo thử xem chúng về đâu.', 'Bắt đầu từ đâu cũng về cùng một mức. Mức đó chỉ do hai con số phần trăm quyết định.', [['Kéo cho mức đứng yên lên 75%', function (p) { return near(tl(p), 0.75, 0.006); }], ['Làm hai đường nhảy lên nhảy xuống', function (p) { return p.u + p.v > 1.15 && p.u + p.v < 1.95; }]]);
  N.t02 = nhom('Khỏe', 'Nhiễm', 0.2, 0.25, 'Chỉ cần đếm một nhóm là biết nhóm kia. Kéo thử.', 'Số nhiễm tháng sau = phần cũ ở lại + phần mới lây sang.', [['Cho không ai khỏi bệnh. Cả làng ra sao?', function (p) { return p.v === 0 && p.u > 0; }], ['Kéo cho nửa làng nhiễm về lâu dài', function (p) { return p.u > 0 && near(tl(p), 0.5, 0.004); }]]);
  N.t05 = nhom('VietJet', 'VNA', 0.4, 0.2, 'Hai hãng giành khách. Kéo xem ai chiếm phần lớn về lâu dài.', 'Phần lâu dài = VÀO ÷ (VÀO + RA). Lúc đầu ai đông hơn không quan trọng.', [['Cho Vietnam Airlines (VNA) giữ 75% khách', function (p) { return near(tl(p), 0.75, 0.006); }], ['Chia đôi thị phần 50% và 50%', function (p) { return p.u > 0 && near(tl(p), 0.5, 0.004); }]]);
  N.t28 = nhom('Bãi A', 'Bãi B', 0.2, 0.4, 'Xe thuê chạy qua lại giữa hai bãi. Kéo xem lâu dài xe nằm đâu nhiều hơn.', 'Tỉ lệ dài hạn không phụ thuộc lúc đầu. Bên nào xe rời đi nhiều hơn thì còn ít xe hơn.', [['Kéo thành $A\\to B$ là 30%, $B\\to A$ là 20%', function (p) { return near(p.u, 0.3, 0.001) && near(p.v, 0.2, 0.001); }], ['Cho hai bãi có số xe bằng nhau', function (p) { return p.u > 0 && near(p.u, p.v, 0.001); }]]);

  /* --- khớp mô hình --- */
  var hoa = [[1, 125], [2, 150], [3, 180], [4, 220], [5, 260]];
  N.t03 = {
    hoi: 'Kéo cho đường cong nằm sát các chấm nhất.', thay: 'Đo độ khớp bằng tổng độ lệch, bỏ dấu âm dương. Lệch bé nhất là thắng.',
    s: [['r', 'Mỗi năm nhân', 1.1, 1.35, 0.01, 1.3, n2]],
    err: function (p) { return hoa.reduce(function (s, q) { return s + A(100 * P(p.r, q[0]) - q[1]); }, 0); },
    spec: function (p) { return [{ k: 'plot', h: 220, x: [0, 5.4, 'năm'], y: [90, 460, 'số hoa'], xt: [1, 2, 3, 4, 5], yt: [100, 200, 300, 400], e: [['f', 0, function (t) { return 100 * P(p.r, t); }, 'r', ''], ['s', 0, hoa, 'k', { r: 6 }]].concat(hoa.map(function (q) { return ['g', 0, q[0], q[1], q[0], 100 * P(p.r, q[0]), '', 'd']; })) }, { k: 'bar', max: 420, r: [[0, 'Tổng lệch', N.t03.err(p), n1(N.t03.err(p)), N.t03.err(p) < 20 ? 'g' : 'd']] }]; },
    say: function (p) { return 'Mỗi vạch đỏ là một độ lệch. Cộng hết được ' + n1(N.t03.err(p)) + '.'; },
    nv: [['Kéo cho tổng lệch dưới 20', function (p) { return N.t03.err(p) < 20; }]]
  };

  /* --- tiền --- */
  N.t04 = {
    hoi: 'Có 100000 trong ngân hàng, lãi 1% mỗi tháng. Kéo số tiền rút mỗi tháng.', thay: 'Rút đúng bằng tiền lãi thì vốn đứng yên mãi. Rút hơn một chút thôi là có ngày cạn.',
    s: [['p', 'Mỗi tháng rút', 700, 1500, 5, 1300, function (v) { return vn(v, 0); }]],
    het: function (p) { return p.p <= 1000 ? Infinity : LN((p.p / 0.01) / (p.p / 0.01 - 100000)) / LN(1.01); },
    spec: function (p) { var s = p.p / 0.01; return { k: 'plot', h: 230, x: [0, 370, 'tháng'], y: [0, 200000, 'còn trong sổ'], xt: [0, 60, 120, 180, 240, 300, 360], yt: [0, 100000, 200000], e: [['f', 0, function (t) { var v = s + P(1.01, t) * (100000 - s); return v < 0 ? NaN : v; }, 'r', ''], ['p', 0, 0, 100000, '', 'a']].concat(N.t04.het(p) < 365 ? [['p', 0, N.t04.het(p), 0, 'cạn: tháng ' + Math.ceil(N.t04.het(p)), 'd']] : []) }; },
    say: function (p) { return 'Lãi mỗi tháng là $1000$, rút ' + vn(p.p, 0) + '. ' + (p.p === 1000 ? 'Vào bằng ra: đứng yên.' : p.p < 1000 ? 'Lãi thắng: tiền phình ra.' : 'Rút thắng: tiền cạn dần.'); },
    nv: [['Tìm mức rút để tiền không bao giờ đổi', function (p) { return p.p === 1000; }], ['Rút sao cho cạn đúng khoảng tháng 240', function (p) { return near(N.t04.het(p), 240, 6); }]]
  };
  N.t12 = {
    hoi: 'Nợ 500, lãi 2% mỗi tháng. Kéo số tiền trả mỗi tháng.', thay: 'Trả bằng tiền lãi thì nợ đứng yên cả đời. Trả phần dư ra mới thật sự bớt nợ.',
    s: [['p', 'Mỗi tháng trả', 5, 60, 0.5, 20, n1]],
    ky: function (p) { var a = 500, n = 0; while (a > 0.5 && n < 400) { a = a * 1.02 - p.p; n++; } return n; },
    spec: function (p) { var a = [], x = 500; for (var i = 0; i <= 40; i++) { if (x > 0) a.push([i, x]); x = x * 1.02 - p.p; } return { k: 'plot', h: 220, x: [-0.6, 41, 'tháng'], y: [0, 1000, 'còn nợ'], xt: [0, 6, 12, 18, 24, 30, 36], yt: [0, 500, 1000], e: [['bar', 0, a.filter(function (q) { return q[1] <= 1000; }), p.p > 10 ? 'b' : 'd']] }; },
    say: function (p) { var k = N.t12.ky(p); return 'Tháng đầu lãi đẻ $500\\cdot2\\%=10$. ' + (p.p < 10 ? 'Trả ít hơn lãi: nợ phình ra.' : p.p === 10 ? 'Trả đúng tiền lãi: nợ đứng yên.' : 'Hết nợ sau khoảng ' + k + ' tháng.'); },
    nv: [['Trả sao cho nợ đứng yên mãi', function (p) { return p.p === 10; }], ['Trả sao cho hết nợ sau đúng 18 tháng', function (p) { return p.p >= 33 && p.p <= 34.5; }]]
  };

  /* --- diện tích --- */
  N.t06 = {
    hoi: 'Đường cong là tốc độ chảy. Diện tích dưới nó là lượng nước đã chảy vào.', thay: 'Tích phân chỉ là diện tích, tức là lượng cộng dồn. Số cuối = số đầu + diện tích.',
    s: [['a', 'Từ lúc', 0, 5, 0.5, 0, n1], ['b', 'Tới lúc', 0, 6, 0.5, 2, n1]],
    F: function (p) { var G = function (t) { return 2 * t * t + 3 * t; }; return G(p.b) - G(p.a); },
    spec: function (p) { var f = function (t) { return 4 * t + 3; }; return [{ k: 'plot', h: 210, x: [0, 6.3, 'giờ'], y: [0, 30, 'tốc độ 4t + 3'], xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, 10, 20], e: [['f', 0, f, 'r', '']].concat(p.b > p.a ? [['area', 0, f, p.a, p.b, 'thêm ' + n1(N.t06.F(p)), 'b']] : []) }, { k: 'seg', full: 110, r: [[0, 'Trong bể', [[20, 'có sẵn 20', 'a'], [Math.max(0, N.t06.F(p)), '', 'b']], 'tổng ' + n1(20 + Math.max(0, N.t06.F(p)))]] }]; },
    say: function (p) { return p.b > p.a ? '$20+' + T(N.t06.F(p)) + '=' + T(20 + N.t06.F(p)) + '$' : 'Kéo "Tới lúc" lớn hơn "Từ lúc".'; },
    nv: [['Lấy đúng đoạn từ 2 tới 5', function (p) { return p.a === 2 && p.b === 5; }], ['Làm diện tích bằng 5', function (p) { return near(N.t06.F(p), 5, 0.01); }]]
  };

  /* --- logistic, mũ --- */
  N.t07 = {
    hoi: 'Đàn cá trong hồ có sức chứa $K$. Kéo rồi nhìn đường cong.', thay: '$K$ quyết định chạy về đâu. $r$ chỉ quyết định nhanh hay chậm.',
    s: [['K', 'Sức chứa K', 500, 2000, 100, 1000, function (v) { return vn(v, 0); }], ['r', 'Tốc độ r', 0.2, 2, 0.1, 0.8, n1], ['a', 'Ban đầu', 50, 2000, 50, 100, function (v) { return vn(v, 0); }]],
    spec: function (p) { return { k: 'plot', h: 240, x: [0, 12, 'năm'], y: [0, 2300, 'số cá'], xt: [0, 3, 6, 9, 12], yt: [0, 500, 1000, 1500, 2000], e: [['h', 0, p.K, 'trần K', 'x'], ['f', 0, HK.logi(p.K, p.a, p.r), 'r', '', { w: 4 }], ['p', 0, 0, p.a, '', 'a']] }; },
    say: function (p) { return '$P(t)=\\dfrac{' + p.K + '}{1+Ae^{-' + T(p.r) + 't}}$, càng lâu $e^{-' + T(p.r) + 't}$ càng về $0$, còn lại $' + p.K + '$.'; },
    nv: [['Cho đàn cá dừng ở 1500', function (p) { return p.K === 1500; }], ['Thả quá đông để đường cong đi XUỐNG', function (p) { return p.a > p.K; }]]
  };
  N.t08 = {
    hoi: 'Vi khuẩn cứ $T$ giờ lại nhân $m$ lần. Kéo để xem.', thay: 'Đếm số chu kỳ rồi mũ lên: $m^{t/T}$. Không cần tìm $k$ vẫn ra.',
    s: [['m', 'Gấp mấy lần', 2, 4, 1, 2, String], ['T', 'Mỗi bao nhiêu giờ', 5, 20, 5, 20, String], ['t', 'Sau mấy giờ', 0, 40, 5, 15, String]],
    kq: function (p) { return P(p.m, p.t / p.T); },
    spec: function (p) { var top = Math.max(4.5, Math.min(40, N.t08.kq(p) * 1.3)); return { k: 'plot', h: 230, x: [0, 42, 'giờ'], y: [0, top, 'gấp mấy lần'], xt: [0, 10, 20, 30, 40], yt: [0, 1, Math.round(top / 2), Math.floor(top)], e: [['f', 0, function (t) { return P(p.m, t / p.T); }, 'r', ''], ['p', 0, 0, 1, '1', 'a'], ['v', 0, p.t, '', 'g', undefined, Math.min(top, N.t08.kq(p))]].concat(N.t08.kq(p) <= top ? [['p', 0, p.t, N.t08.kq(p), '×' + n2(N.t08.kq(p)), 'g']] : []) }; },
    say: function (p) { return '$' + p.t + '$ giờ là $\\frac{' + p.t + '}{' + p.T + '}=' + T(p.t / p.T) + '$ chu kỳ, nên gấp $' + p.m + '^{' + T(p.t / p.T) + '}=' + T(N.t08.kq(p)) + '$ lần.'; },
    nv: [['Gấp đôi mỗi 20 giờ: tìm lúc gấp đúng 4 lần', function (p) { return p.m === 2 && p.T === 20 && p.t === 40; }], ['Dừng ở nửa chu kỳ: có phải gấp 1,5 lần không?', function (p) { return p.m === 2 && p.t * 2 === p.T; }]]
  };
  N.t09 = {
    hoi: 'Đường cong xanh: số cá đẻ thêm. Đường đỏ: số cá bị bắt. Kéo mức bắt.', thay: 'Chỗ hai đường cắt nhau là chỗ đứng yên. Bắt mạnh hơn sức đẻ ($m\\ge r$) thì hết cá.',
    s: [['m', 'Tỉ lệ bắt m', 0, 0.7, 0.05, 0.3, n2]],
    spec: function (p) { var s = 100 * (1 - p.m / 0.5); return { k: 'plot', h: 240, x: [0, 115, 'số cá P'], y: [0, 16, 'con mỗi năm'], xt: [0, 20, 40, 60, 80, 100], yt: [0, 5, 10, 15], e: [['f', 0, function (x) { return 0.5 * x * (1 - x / 100); }, 'g', '', { to: 100 }], ['f', 0, function (x) { return p.m * x; }, 'd', '']].concat(s > 0 ? [['v', 0, s, 'P* = ' + n1(s), 'x', undefined, p.m * s], ['p', 0, s, p.m * s, '', 'x']] : [['p', 0, 0, 0, 'hết cá', 'd']]) }; },
    say: function (p) { return 'Sức đẻ $r=0{,}5$, hồ chứa $100$. $P^*=100\\left(1-\\frac{' + T(p.m) + '}{0{,}5}\\right)=' + T(Math.max(0, 100 * (1 - p.m / 0.5))) + '$'; },
    nv: [['Bắt sao cho cá dừng ở 80 con', function (p) { return near(p.m, 0.1, 0.001); }], ['Bắt tới tuyệt chủng', function (p) { return p.m >= 0.5; }]]
  };
  N.t10 = {
    hoi: 'Kéo phần trăm tăng hoặc giảm, nhìn số nhân $r$.', thay: 'Luôn bắt đầu từ 100% rồi cộng hoặc trừ. Số con cố định thêm bớt thì nằm ngoài $r$.',
    s: [['k', 'Mỗi kỳ đổi', -30, 30, 1, 0, function (v) { return (v > 0 ? '+' : '') + String(v).replace('-', '−') + '%'; }]],
    spec: function (p) { var r = 1 + p.k / 100; return { k: 'seg', full: 1.3, r: [[0, 'Trước', [[1, '100%', 'a']]], [0, 'Sau', p.k >= 0 ? [[1, '100%', 'a'], [p.k / 100 || 0.0001, p.k > 5 ? '+' + p.k + '%' : '', 'g']] : [[r, vn(r * 100, 0) + '%', 'g'], [-p.k / 100, p.k < -8 ? 'mất' : '', 'd']]]] }; },
    say: function (p) { return '$r=1' + (p.k < 0 ? '-' : '+') + T(A(p.k) / 100) + '=' + T(1 + p.k / 100) + '$'; },
    nv: [['Lọc mất 12% mỗi giờ: kéo cho đúng $r$', function (p) { return p.k === -12; }], ['Kéo để $r=1{,}07$', function (p) { return p.k === 7; }]]
  };
  N.t11 = {
    hoi: 'Dãy $u_n=r\\,u_{n-1}+3$. Kéo $r$ và số đầu.', thay: 'Đo từ mức đứng yên thì mỗi bước khoảng cách chỉ nhân $r$. Bắt đầu đúng ở đó thì đứng yên mãi.',
    s: [['r', 'Hệ số r', -1, 2, 0.5, 0.5, n1], ['u', 'Số đầu u₀', -6, 10, 1, 1, function (v) { return vn(v, 0); }]],
    x: function (p) { return p.r === 1 ? NaN : 3 / (1 - p.r); },
    spec: function (p) { var a = run(function (x) { return p.r * x + 3; }, p.u, 8).filter(function (q) { return A(q[1]) <= 12; }), s = N.t11.x(p); return { k: 'plot', h: 240, x: [0, 8.4, 'n'], y: [-12, 12, 'u_n'], xt: [2, 4, 6, 8], yt: [-10, -5, 0, 5, 10], e: [['s', 0, a, 'r', { line: 1, r: 6 }]].concat(isFinite(s) ? [['h', 0, s, 'đứng yên ' + n1(s), 'x']] : []) }; },
    say: function (p) { var s = N.t11.x(p); return isFinite(s) ? '$x^*=\\frac{3}{1-(' + T(p.r) + ')}=' + T(s) + '$, lệch ban đầu $' + T(p.u - s) + '$, mỗi bước nhân $' + T(p.r) + '$.' : '$r=1$: mỗi bước cộng thêm $3$, không có chỗ đứng yên.'; },
    nv: [['$r=2$: tìm số đầu để dãy đứng yên', function (p) { return p.r === 2 && p.u === -3; }], ['Tìm $r$ để dãy nhảy qua nhảy lại mãi', function (p) { return p.r === -1 && p.u !== 1.5; }]]
  };
  N.t13 = {
    hoi: 'Hồ chứa 1000 con, thả 100 con. Kéo số cá đếm được sau năm đầu.', thay: 'Nhìn tỉ số trống ÷ có thay vì số cá: mỗi năm nó nhân cùng một số $q$.',
    s: [['a', 'Năm 1 đếm được', 150, 600, 10, 150, String]],
    q: function (p) { return (1000 - p.a) / p.a / 9; },
    spec: function (p) { var q = N.t13.q(p), x = function (t) { return 1000 / (1 + 9 * P(q, t)); }; return [{ k: 'plot', h: 190, x: [0, 6.3, 'năm'], y: [0, 1150, 'số cá'], xt: [0, 1, 2, 3, 4, 5, 6], yt: [0, 500, 1000], e: [['h', 0, 1000, 'đầy hồ', 'x'], ['s', 0, [0, 1, 2, 3, 4, 5, 6].map(function (t) { return [t, x(t)]; }), 'r', { line: 1, r: 6 }]] }, { k: 'tbl', h: ['Năm', '0', '1', '2', '3'], r: [[0, 'Trống ÷ có', '9', n2(9 * q), n2(9 * q * q), n2(9 * q * q * q)]] }]; },
    say: function (p) { return 'Mỗi năm tỉ số nhân $q=' + T(N.t13.q(p)) + '$.'; },
    nv: [['Kéo để năm 2 vừa đúng nửa hồ (500 con)', function (p) { return p.a === 250; }]]
  };
  function hai(hoi, thay, nv, d) {
    return {
      hoi: hoi, thay: thay, nv: nv, s: [['a', 'Luồng 1 nhân', -3, 3, 0.5, d[0], n1], ['b', 'Luồng 2 nhân', -3, 3, 0.5, d[1], n1]],
      spec: function (p) { var r = [1, 3, 6, 10].map(function (n) { var u = A(P(p.a, n)), v = A(P(p.b, n)), t = u + v || 1; return [0, 'n = ' + n, [[u / t || 0.0001, u / t > 0.2 ? vn(100 * u / t, 0) + '%' : '', 'r'], [v / t || 0.0001, v / t > 0.2 ? vn(100 * v / t, 0) + '%' : '', 'x']]]; }); return { k: 'seg', full: 1, cap: 'Cam: luồng 1. Xanh: luồng 2. Ai chiếm phần lớn?', r: r }; },
      say: function (p) { return '$(' + T(p.a) + ')^{10}=' + T(P(p.a, 10)) + '$ còn $(' + T(p.b) + ')^{10}=' + T(P(p.b, 10)) + '$'; }
    };
  }
  N.t14 = hai('Dãy gồm hai luồng, mỗi bước mỗi luồng nhân số của nó. Càng lâu ai lấn ai?', 'So độ lớn, bỏ dấu. Số âm vẫn làm trùm được.', [['Cho số ÂM làm trùm', function (p) { return Math.min(p.a, p.b) < 0 && A(Math.min(p.a, p.b)) > Math.max(p.a, p.b); }], ['Cho hai luồng ngang nhau mãi', function (p) { return p.a !== 0 && A(p.a) === A(p.b); }]], [1.5, 1]);
  N.t27 = hai('$a_n$ là hai nhịp nhân cộng lại. Kéo xem nhịp nào thắng về lâu dài.', 'Tìm hai số nhân $\\lambda$ là hiểu cả dãy. Số to hơn quyết định đường dài.', [['Đặt hai nhịp là 2 và 3 (đúng câu mẫu)', function (p) { return (p.a === 2 && p.b === 3) || (p.a === 3 && p.b === 2); }], ['Cho hai nhịp trùng nhau: nghiệm kép', function (p) { return p.a === p.b && p.a !== 0; }]], [1, 1.5]);
  N.t15 = {
    hoi: 'Mỗi kỳ: trẻ đẻ 1, lớn đẻ $b$, trẻ sống tới lớn theo tỉ lệ $c$. Kéo xem đàn tăng hay giảm.', thay: 'Lâu dài cả đàn nhân đúng một số $\\lambda$ mỗi kỳ. Trên 1 là tăng, dưới 1 là chết dần.',
    s: [['b', 'Lớn đẻ', 0, 6, 0.5, 1, n1], ['c', 'Trẻ sống sót', 0, 1, 0.1, 0.2, pt]],
    l: function (p) { return (1 + Math.sqrt(1 + 4 * p.b * p.c)) / 2; },
    spec: function (p) { var x = 4, y = 1, a = [[0, 5]]; for (var i = 1; i <= 5; i++) { var u = x + p.b * y; y = p.c * x; x = u; a.push([i, x + y]); } return [{ k: 'flow', h: 130, box: [['T', 22, 86, 'Trẻ', '', 'g'], ['L', 78, 86, 'Lớn', '', 'x']], arr: [['T', 'T', '×1', 'r', 0], ['L', 'T', 'đẻ ×' + n1(p.b), 'r', 0, -13], ['T', 'L', 'sống ' + pt(p.c), 'b', 0, -13]] }, { k: 'plot', h: 180, x: [-0.5, 5.6, 'kỳ'], y: [0, 170, 'cả đàn'], xt: [0, 1, 2, 3, 4, 5], yt: [0, 80, 160], e: [['bar', 0, a.filter(function (q) { return q[1] <= 170; }), 'b']] }]; },
    say: function (p) { return '$\\lambda^2-\\lambda-' + T(p.b * p.c) + '=0$, trùm là $\\lambda=' + T(N.t15.l(p)) + '$'; },
    nv: [['Kéo để cả đàn gấp ĐÔI mỗi kỳ', function (p) { return near(N.t15.l(p), 2, 0.001); }], ['Kéo để đàn đứng yên, không tăng', function (p) { return p.b * p.c === 0; }]]
  };
  N.t16 = {
    hoi: 'Tốc độ đổi là $y\'=-ky+c$. Kéo ba núm, nhìn chỗ dừng.', thay: 'Chỗ dừng là $\\frac{c}{k}$. Bắt đầu từ đâu cũng về đó, vì có dấu trừ trước $k$.',
    s: [['k', 'k', 0.5, 3, 0.5, 1, n1], ['c', 'c', 0, 6, 1, 0, String], ['y', 'Bắt đầu y(0)', -4, 10, 1, 8, function (v) { return vn(v, 0); }]],
    spec: function (p) { var s = p.c / p.k; return { k: 'plot', h: 230, x: [0, 5, 't'], y: [-5, 12, 'y'], xt: [1, 2, 3, 4, 5], yt: [-4, 0, 4, 8, 12], e: [['h', 0, s, 'dừng ở ' + n2(s), 'x'], ['f', 0, function (t) { return s + (p.y - s) * E(-p.k * t); }, 'r', '', { w: 4 }], ['p', 0, 0, p.y, '', 'a']] }; },
    say: function (p) { return 'Cho $-' + T(p.k) + 'y+' + p.c + '=0$ thì $y=' + T(p.c / p.k) + '$'; },
    nv: [['Kéo $k$, $c$ để dừng ở 2', function (p) { return near(p.c / p.k, 2, 0.001); }], ['Bắt đầu từ số âm: có về cùng chỗ không?', function (p) { return p.y < 0; }]]
  };

  /* --- hai loài, dịch --- */
  function ode(f, x, y, dt, n, every) { var o = [[x, y]]; for (var i = 1; i <= n; i++) { var a = f(x, y), b = f(x + a[0] * dt / 2, y + a[1] * dt / 2); x = Math.max(0, x + b[0] * dt); y = Math.max(0, y + b[1] * dt); if (i % every === 0) o.push([x, y]); } return o; }
  N.t17 = {
    hoi: 'Thỏ ($x$) và cáo ($y$) đuổi nhau thành vòng. Chấm xanh là chỗ cả hai đứng yên.', thay: 'Lấy chéo: $x^*=\\frac{c}{d}$ (của cáo), $y^*=\\frac{a}{b}$ (của thỏ).',
    s: [['a', 'a: thỏ đẻ', 1, 4, 0.5, 2, n1], ['b', 'b: thỏ bị ăn', 0.5, 2, 0.5, 1, n1], ['c', 'c: cáo chết đói', 1, 4, 0.5, 2, n1], ['d', 'd: cáo đẻ', 0.5, 2, 0.5, 1, n1]],
    spec: function (p) { var X = p.c / p.d, Y = p.a / p.b, o = ode(function (x, y) { return [p.a * x - p.b * x * y, -p.c * y + p.d * x * y]; }, X * 1.35, Y, 0.005, 1600, 20); return { k: 'plot', h: 260, x: [0, 9, 'thỏ x'], y: [0, 9, 'cáo y'], xt: [0, 2, 4, 6, 8], yt: [0, 2, 4, 6, 8], e: [['s', 0, o.filter(function (q) { return q[0] <= 9 && q[1] <= 9; }), 'r', { line: 1, r: 0, lw: 3 }], ['v', 0, X, '', 'n'], ['h', 0, Y, '', 'n'], ['p', 0, X, Y, '(' + n2(X) + '; ' + n2(Y) + ')', 'x']] }; },
    say: function (p) { return '$x^*=\\frac{c}{d}=' + T(p.c / p.d) + ',\\quad y^*=\\frac{a}{b}=' + T(p.a / p.b) + '$'; },
    nv: [['Đưa chấm xanh về $(4;\\,2)$', function (p) { return near(p.c / p.d, 4, 0.001) && near(p.a / p.b, 2, 0.001); }], ['Tăng thỏ đẻ $a$ lên 4: số nào đổi?', function (p) { return p.a === 4; }]]
  };
  N.t18 = {
    hoi: '1000 người, 10 người bệnh. Kéo độ lây và tốc độ khỏi.', thay: 'Dịch đạt đỉnh đúng lúc số người lành còn $\\frac{\\beta}{\\alpha}$. Ít người lành hơn mức đó thì dịch tự tắt.',
    s: [['al', 'Lây α (×0,001)', 0.5, 4, 0.5, 2, n1], ['be', 'Khỏi β', 0.1, 1.2, 0.1, 0.5, n1]],
    ch: function (p) { var S = 990, I = 10, o = [[0, S, I]], pk = [0, S, I]; for (var i = 1; i <= 1500; i++) { var x = p.al / 1000 * S * I, y = p.be * I; S -= x * 0.02; I += (x - y) * 0.02; if (I > pk[2]) pk = [i * 0.02, S, I]; if (i % 15 === 0) o.push([i * 0.02, S, I]); } o.pk = pk; return o; },
    spec: function (p) { var o = N.t18.ch(p), s = p.be / p.al * 1000; return { k: 'plot', h: 240, x: [0, 31, 'ngày'], y: [0, 1080, 'người'], xt: [0, 10, 20, 30], yt: [0, 500, 1000], e: [['s', 0, o.map(function (q) { return [q[0], q[1]]; }), 'x', { line: 1, r: 0, lw: 3 }], ['s', 0, o.map(function (q) { return [q[0], q[2]]; }), 'r', { line: 1, r: 0, lw: 4 }]].concat(s < 1000 ? [['h', 0, s, 'β/α = ' + vn(s, 0), 'n']] : []).concat(o.pk[0] > 0.5 ? [['p', 0, o.pk[0], o.pk[2], 'đỉnh ' + vn(o.pk[2], 0), 'r'], ['p', 0, o.pk[0], o.pk[1], '', 'x']] : []) }; },
    say: function (p) { return 'Xanh: người lành. Cam: người bệnh. $\\frac{\\beta}{\\alpha}=' + vn(p.be / p.al * 1000, 0) + '$ người.'; },
    nv: [['Ép đỉnh dịch xuống dưới 200 người', function (p) { return N.t18.ch(p).pk[2] < 200; }], ['Làm dịch không bùng lên được', function (p) { return p.be / p.al * 1000 >= 990; }]]
  };
  N.t34 = {
    hoi: 'Hai loài giành chỗ. Chọn số con ban đầu rồi xem ai sống.', thay: 'Có khi kết cục tùy điểm xuất phát: điểm giữa là yên ngựa, lệch một chút là trượt về một phía.',
    s: [['x', 'X ban đầu', 0.5, 7, 0.5, 3, n1], ['y', 'Y ban đầu', 0.5, 6, 0.5, 3, n1]],
    o: function (p) { return ode(function (x, y) { return [x * (9 - x - 2 * y), y * (6 - x - y)]; }, p.x, p.y, 0.002, 16000, 60); },
    spec: function (p) { var o = N.t34.o(p), z = o[o.length - 1]; return { k: 'plot', h: 270, x: [0, 10, 'X'], y: [0, 7, 'Y'], xt: [0, 3, 6, 9], yt: [0, 3, 6], e: [['f', 0, function (x) { return (9 - x) / 2; }, 'n', '', { to: 9, dash: 1, w: 2 }], ['f', 0, function (x) { return 6 - x; }, 'n', '', { to: 6, dash: 1, w: 2 }], ['s', 0, o, 'r', { line: 1, r: 0, lw: 4 }], ['p', 0, p.x, p.y, 'bắt đầu', 'a'], ['p', 0, z[0], z[1], z[0] > 6 ? 'X thắng' : z[1] > 5 ? 'Y thắng' : 'đứng yên', 'g']] }; },
    say: function (p) { var z = N.t34.o(p); z = z[z.length - 1]; return 'Cuối cùng: X còn ' + n1(z[0]) + ', Y còn ' + n1(z[1]) + '.'; },
    nv: [['Chọn chỗ bắt đầu cho X thắng', function (p) { var z = N.t34.o(p); return z[z.length - 1][0] > 8; }], ['Chọn chỗ bắt đầu cho Y thắng', function (p) { var z = N.t34.o(p); return z[z.length - 1][1] > 5; }]]
  };
  N.t35 = {
    hoi: 'Lính Y bắn giỏi gấp 4 lần lính X. Kéo số quân, xem ai còn sống.', thay: 'Sức mạnh = hỏa lực × quân². Muốn bù hỏa lực gấp 4 chỉ cần đông gấp 2.',
    s: [['x', 'Quân X (hỏa lực 0,1)', 100, 1200, 50, 600, String], ['y', 'Quân Y (hỏa lực 0,4)', 100, 600, 50, 500, String]],
    K: function (p) { return 0.1 * p.x * p.x - 0.4 * p.y * p.y; },
    spec: function (p) { var a = 0.1 * p.x * p.x, b = 0.4 * p.y * p.y, k = N.t35.K(p); return [{ k: 'bar', cap: 'Sức mạnh', max: 144000, r: [[0, 'X', a, vn(a, 0), 'r'], [0, 'Y', b, vn(b, 0), 'x']] }, { k: 'plot', h: 210, x: [0, 1250, 'quân X'], y: [0, 660, 'quân Y'], xt: [0, 400, 800, 1200], yt: [0, 200, 400, 600], e: [['f', 0, k >= 0 ? function (x) { return Math.sqrt(Math.max(0, (0.1 * x * x - k) / 0.4)); } : function (x) { return Math.sqrt((0.1 * x * x - k) / 0.4); }, 'n', '', { from: k >= 0 ? Math.sqrt(k / 0.1) : 0, to: p.x }], ['p', 0, p.x, p.y, 'bắt đầu', 'a'], ['p', 0, k > 0 ? Math.sqrt(k / 0.1) : 0, k < 0 ? Math.sqrt(-k / 0.4) : 0, k > 0 ? 'X còn ' + vn(Math.sqrt(k / 0.1), 0) : k < 0 ? 'Y còn ' + vn(Math.sqrt(-k / 0.4), 0) : 'hòa', 'g']] }]; },
    say: function (p) { var k = N.t35.K(p); return near(k, 0, 1) ? 'Bằng nhau: hai bên cùng hết quân.' : (k > 0 ? 'X thắng.' : 'Y thắng.') + ' Số còn lại phải lấy căn, không trừ thẳng.'; },
    nv: [['Y có 500: tìm số quân X để hòa', function (p) { return p.y === 500 && p.x === 1000; }], ['Cho X thắng', function (p) { return N.t35.K(p) > 1; }]]
  };

  /* --- mạng nhện --- */
  N.t19 = {
    hoi: '$x_{n+1}=\\frac{x_n^2+2}{3}$ đứng yên ở 1 và 2. Thả điểm ở nhiều chỗ, xem nó chạy đâu.', thay: 'Chỗ đường cong thoải (dốc dưới 1) thì hút về. Chỗ dốc hơn 1 thì đẩy ra.',
    s: [['x', 'Thả ở', 0, 2.4, 0.1, 0.5, n1]],
    spec: function (p) { var f = function (x) { return (x * x + 2) / 3; }, w = HK.web(f, p.x, 14).filter(function (q) { return q[0] <= 3 && q[1] <= 3; }); return { k: 'plot', h: 290, x: [0, 3, 'x_n'], y: [0, 3, 'x_{n+1}'], xt: [0, 1, 2, 3], yt: [0, 1, 2, 3], e: [['f', 0, f, 'r', ''], ['f', 0, function (x) { return x; }, 'n', '', { dash: 1 }], ['s', 0, w, 'x', { line: 1, r: 0, lw: 3.5 }], ['p', 0, 1, 1, 'dốc 0,67', 'g'], ['p', 0, 2, 2, 'dốc 1,33', 'd'], ['p', 0, p.x, p.x, '', 'a']] }; },
    say: function (p) { return p.x < 2 ? 'Bậc thang chạy về $1$.' : p.x === 2 ? 'Đứng ngay điểm $2$ thì yên, lệch chút là đi.' : 'Lệch qua phải $2$: bay ra xa mãi.'; },
    nv: [['Thả ở 1,9. Nó có ở lại gần 2 không?', function (p) { return near(p.x, 1.9, 0.01); }], ['Thả cho nó bay ra xa', function (p) { return p.x > 2.05; }]]
  };
  N.t26 = {
    hoi: '$x_{n+1}=r\\,x_n(1-x_n)$. Chỉ kéo $r$ thôi, xem dân số các năm.', thay: '$r$ từ 1 tới 3: đứng yên. Vượt 3: nhảy hai nhịp cao thấp. Dốc tại đó là $2-r$.',
    s: [['r', 'r', 0.5, 3.4, 0.1, 2, n1]],
    spec: function (p) { var a = run(function (x) { return p.r * x * (1 - x); }, 0.3, 24); return { k: 'plot', h: 240, x: [0, 24.5, 'năm'], y: [0, 1, 'x_n'], xt: [0, 6, 12, 18, 24], yt: [0, 0.5, 1], e: [['s', 0, a, 'r', { line: 1 }]].concat(p.r > 1 ? [['h', 0, 1 - 1 / p.r, '1 − 1/r', 'x']] : []) }; },
    say: function (p) { var d = 2 - p.r; return p.r <= 1 ? '$r\\le1$: chết dần về $0$.' : 'Độ dốc $|2-r|=' + T(A(d)) + '$' + (A(d) < 1 ? ', dưới $1$ nên đứng yên.' : A(d) < 1.0001 ? ', đúng $1$: ranh giới.' : ', trên $1$ nên không đứng yên nổi.'); },
    nv: [['Tìm $r$ để dân số nhảy hai nhịp', function (p) { return p.r > 3.05; }], ['Tìm $r$ để tuyệt chủng', function (p) { return p.r <= 1; }]]
  };

  /* --- thuốc, nguội, bể, Euler, đường pha --- */
  N.t29 = {
    hoi: 'Mỗi 6 giờ uống một liều. Kéo liều và phần cơ thể thải.', thay: 'Đứng yên khi uống vào bằng thải ra. Mức đó là liều ÷ phần thải.',
    s: [['b', 'Mỗi liều (mg)', 40, 160, 10, 60, String], ['k', 'Thải mỗi 6 giờ', 0.2, 0.8, 0.1, 0.4, pt]],
    spec: function (p) { var s = p.b / p.k, a = [], v = p.b; for (var i = 1; i <= 12; i++) { a.push([i, v]); v = v * (1 - p.k) + p.b; } return { k: 'plot', h: 230, x: [0.3, 12.7, 'liều thứ'], y: [0, 420, 'mg trong máu'], xt: [1, 3, 6, 9, 12], yt: [0, 100, 200, 300, 400], e: [['bar', 0, a.map(function (q) { return [q[0], Math.min(420, q[1])]; }), 'b']].concat(s <= 420 ? [['h', 0, s, 'mức ' + vn(s, 0), 'x']] : []) }; },
    say: function (p) { return '$a^*=\\frac{' + p.b + '}{' + T(p.k) + '}=' + T(p.b / p.k) + '$ mg'; },
    nv: [['Thải 40%: tìm liều để giữ mức 200', function (p) { return near(p.k, 0.4, 0.001) && p.b === 80; }], ['Đưa mức ổn định lên trên 300', function (p) { return p.b / p.k > 300; }]]
  };
  N.t30 = {
    hoi: 'Ly cà phê để trong phòng. Kéo nhiệt độ phòng và lúc đầu.', thay: 'Thứ giảm đều là ĐỘ CHÊNH với phòng. Luôn trừ nhiệt độ phòng trước rồi mới nhân.',
    s: [['p', 'Phòng', 0, 40, 5, 20, function (v) { return v + '°'; }], ['t', 'Lúc đầu', 0, 100, 5, 90, function (v) { return v + '°'; }]],
    spec: function (p) { var q = 5 / 7, f = function (t) { return p.p + (p.t - p.p) * P(q, t / 10); }; return [{ k: 'plot', h: 210, x: [0, 62, 'phút'], y: [0, 108, '°C'], xt: [0, 10, 20, 30, 40, 50, 60], yt: [0, 50, 100], e: [['h', 0, p.p, 'phòng ' + p.p + '°', 'x'], ['f', 0, f, 'r', '', { w: 4 }], ['s', 0, [0, 10, 20, 30].map(function (t) { return [t, f(t)]; }), 'a', { r: 6 }]] }, { k: 'tbl', h: ['Phút', '0', '10', '20', '30'], r: [[0, 'Độ chênh'].concat([0, 10, 20, 30].map(function (t) { return n1(f(t) - p.p); })), [0, 'Nhiệt độ'].concat([0, 10, 20, 30].map(function (t) { return n1(f(t)); }))] }]; },
    say: function () { return 'Cứ $10$ phút, độ chênh nhân $\\frac{5}{7}$.'; },
    nv: [['Cho đồ uống lạnh hơn phòng: nó đi đâu?', function (p) { return p.t < p.p; }], ['Đặt phòng 0°: lúc này nhiệt độ cũng nhân đều', function (p) { return p.p === 0 && p.t > 0; }]]
  };
  N.t31 = {
    hoi: 'Nước muối chảy vào, khuấy đều, chảy ra. Kéo các vòi.', thay: 'Cả bể rồi sẽ đặc bằng nước đổ vào: $y^*=c\\cdot V$. Bể to thì đặc lại chậm.',
    s: [['c', 'Độ mặn vào (kg/L)', 0.1, 1, 0.1, 0.5, n1], ['V', 'Bể (L)', 50, 200, 50, 100, String], ['q', 'Vòi (L/phút)', 1, 8, 1, 2, String]],
    spec: function (p) { var s = p.c * p.V; return { k: 'plot', h: 230, x: [0, 200, 'phút'], y: [0, 215, 'kg muối'], xt: [0, 50, 100, 150, 200], yt: [0, 50, 100, 150, 200], e: [['h', 0, s, 'đích ' + vn(s, 0) + ' kg', 'x'], ['f', 0, function (t) { return s * (1 - E(-t * p.q / p.V)); }, 'r', '', { w: 4 }]] }; },
    say: function (p) { return 'Đích $' + T(p.c) + '\\cdot' + p.V + '=' + T(p.c * p.V) + '$ kg. Thời gian đặc trưng $\\tau=\\frac{' + p.V + '}{' + p.q + '}=' + T(p.V / p.q) + '$ phút.'; },
    nv: [['Đưa đích lên đúng 100 kg', function (p) { return near(p.c * p.V, 100, 0.01); }], ['Làm bể đặc nhanh hơn: $\\tau$ dưới 20 phút', function (p) { return p.V / p.q < 20; }]]
  };
  N.t32 = {
    hoi: '$y\'=-2y$, $y(0)=1$. Đường xám là thật, đường cam là đi từng bước. Kéo độ dài bước.', thay: 'Mỗi bước: mới = cũ + bước × dốc. Bước càng ngắn càng sát đường thật.',
    s: [['h', 'Bước h', 0.1, 1, 0.1, 0.5, n1]],
    y: function (p) { return run(function (y) { return y + p.h * (-2 * y); }, 1, Math.floor(2 / p.h + 1e-9)).map(function (q) { return [q[0] * p.h, q[1]]; }); },
    spec: function (p) { return { k: 'plot', h: 240, x: [0, 2.05, 't'], y: [-1.1, 1.15, 'y'], xt: [0.5, 1, 1.5, 2], yt: [-1, 0, 1], e: [['f', 0, function (t) { return E(-2 * t); }, 'n', '', { dash: 1 }], ['s', 0, N.t32.y(p), 'r', { line: 1, r: 6, lw: 3 }]] }; },
    say: function (p) { return 'Mỗi bước $y$ nhân $1-2\\cdot' + T(p.h) + '=' + T(1 - 2 * p.h) + '$'; },
    nv: [['Bước 0,1: gần sát đường thật', function (p) { return near(p.h, 0.1, 0.001); }], ['Bước bao nhiêu thì nhảy bậy sang số âm?', function (p) { return p.h > 0.55; }]]
  };
  N.t33 = {
    hoi: '$y\'=y(y-2)(4-y)$. Thả hòn bi ở nhiều chỗ, xem nó lăn đâu.', thay: 'Dương thì đi lên, âm thì đi xuống, dừng ở chỗ bằng 0 gần nhất. 0 và 4 hút, 2 đẩy.',
    s: [['y', 'Thả ở y', -1, 5, 0.5, 3, n1]],
    f: function (y) { return y * (y - 2) * (4 - y); },
    di: function (p) { return p.y < 2 ? 0 : p.y > 2 ? 4 : 2; },
    spec: function (p) { var d = N.t33.di(p); return [{ k: 'line', x: [-1.4, 5.4, 'y'], ar: A(p.y - d) > 0.3 ? [[p.y, d + (p.y > d ? 0.25 : -0.25), 0, 'r', 'lăn']] : [], p: [[0, '0', 's', 0], [2, '2', 'u', 0], [4, '4', 's', 0]].concat([0, 2, 4].indexOf(p.y) < 0 ? [[p.y, '', '.', 0, '', 'a']] : []) }, { k: 'plot', h: 200, x: [-1.4, 5.4, 'y'], y: [-16, 16, 'tốc độ y\''], xt: [0, 2, 4], yt: [0], e: [['f', 0, N.t33.f, 'n', ''], ['p', 0, p.y, N.t33.f(p.y), N.t33.f(p.y) > 0 ? 'dương: đi lên' : N.t33.f(p.y) < 0 ? 'âm: đi xuống' : 'bằng 0: đứng yên', N.t33.f(p.y) > 0 ? 'g' : 'd']] }]; },
    say: function (p) { return '$y\'(' + T(p.y) + ')=' + T(N.t33.f(p.y)) + '$, nên chạy về $' + N.t33.di(p) + '$.'; },
    nv: [['Thả cho nó về 0', function (p) { return p.y < 2 && p.y !== 0; }], ['Thả đúng chỗ đứng yên mà bấp bênh', function (p) { return p.y === 2; }]]
  };

  /* --- bơm --- */
  N.t24 = {
    hoi: 'Chuỗi $a^5b^5$, khúc $y$ (cam) nằm trong 5 ô đầu. Kéo số lần lặp $i$.', thay: 'Bơm lên hay bơm xuống đều làm số $a$ lệch số $b$. Chỉ $i=1$ là giữ nguyên, nên $a^nb^n$ không chính quy.',
    s: [['k', 'y dài', 1, 3, 1, 2, String], ['i', 'Lặp i lần', 0, 4, 1, 1, String]],
    spec: function (p) { var y = new Array(p.k * p.i + 1).join('a'), z = new Array(5 - p.k + 1).join('a'), c = [[z, 'a', 'x']]; if (y) c.push([y, 'r', 'y × ' + p.i]); c.push(['bbbbb', 'x', 'z']); return { k: 'str', r: [[0, '', c, (5 - p.k + p.k * p.i) + ' chữ a, 5 chữ b', p.i === 1 ? 'g' : 'd']] }; },
    say: function (p) { return 'Số $a$ là $5+(' + p.i + '-1)\\cdot' + p.k + '=' + (5 + (p.i - 1) * p.k) + '$. ' + (p.i === 1 ? 'Còn trong $L$.' : 'Văng khỏi $L$.'); },
    nv: [['Bơm xuống ($i=0$)', function (p) { return p.i === 0; }], ['Làm ra 9 chữ a', function (p) { return 5 + (p.i - 1) * p.k === 9; }]]
  };
  N.t38 = {
    hoi: 'Rổ $L$ có mọi chuỗi mà số $a$ bằng số $b$. Chọn một cái rây.', thay: 'Giao với $a^*b^*$ lọc ra đúng $a^nb^n$, thứ đã biết là không chính quy. Vậy $L$ cũng không.',
    b: [['Chưa rây', 'k', 0], ['Rây $a^*b^*$', 'k', 1], ['Rây $b^*a^*$', 'k', 2], ['Rây $(ab)^*$', 'k', 3]], d: { k: 0 },
    spec: function (p) { var L = ['ab', 'ba', 'aabb', 'abab', 'abba', 'baab', 'baba', 'bbaa'], re = [/.*/, /^a*b*$/, /^b*a*$/, /^(ab)*$/][p.k]; return { k: 'str', r: [0, 1].map(function (i) { return [0, '', L.slice(i * 4, i * 4 + 4).map(function (w) { return [[w], re.test(w) ? 'g' : 'l']; }), '']; }) }; },
    say: function (p) { return ['Đủ kiểu lộn xộn, khó chứng minh trực tiếp.', 'Chỉ còn $ab,\\ aabb,\\ \\dots$ tức là $a^nb^n$. Trúng!', 'Còn $b^na^n$. Cũng dùng được, cũng không chính quy.', 'Còn $(ab)^n$, cái này chính quy: không ra mâu thuẫn.'][p.k]; },
    nv: [['Tìm rây cho ra $a^nb^n$', function (p) { return p.k === 1; }], ['Tìm rây vô dụng (ra thứ chính quy)', function (p) { return p.k === 3; }]]
  };

  /* --- máy trạng thái: bấm chữ --- */
  function may(o) { return o; }
  var nut = 'Ô vàng: quân đang đứng. Ô viền đôi: ô nhận.';
  N.t20 = may({
    hoi: 'Máy có cổng miễn phí $\\varepsilon$. Bấm chữ, nhìn mấy ô vàng.', thay: 'Mỗi chữ: đi theo mũi tên rồi bung hết cổng $\\varepsilon$. Còn ít nhất một quân ở ô nhận là đậu.',
    may: { q: { q0: [12, 100], q1: [38, 100], q2: [66, 100], q3: [92, 100] }, h: 170, s: 'q0', f: ['q3'], e: [['q0', 'q1', 'ε'], ['q0', 'q0', 'a'], ['q1', 'q2', 'b'], ['q2', 'q1', 'ε'], ['q2', 'q3', 'ε'], ['q3', 'q3', 'a']], c: ['a', 'b'] },
    nv: [['Tìm một chuỗi được nhận', function (m) { return m.w.length > 0 && m.ok; }], ['Làm cho mọi quân chết hết', function (m) { return m.S.length === 0; }]]
  });
  N.t21 = may({
    hoi: 'Bấm chữ, gọi cả đám ô vàng là MỘT ô của máy mới.', thay: 'Mỗi đám khác nhau là một trạng thái DFA. Đám nào chứa ô nhận thì được nhận.',
    may: { q: { q0: [16, 100], q1: [52, 100], q2: [88, 100] }, h: 160, s: 'q0', f: ['q2'], e: [['q0', 'q0', '0, 1'], ['q0', 'q1', '0'], ['q1', 'q2', '0, 1']], c: ['0', '1'], dem: 1 },
    nv: [['Tìm đủ 4 đám khác nhau', function (m) { return m.seen.length >= 4; }]]
  });
  N.t22 = may({
    hoi: 'Máy này nhận chuỗi có $aa$. Bấm thử, để ý vòng lặp.', thay: 'Quay vòng ở $q_0$ là $(b+ab)^*$, nhảy qua là $aa$, sau đó tùy ý $(a+b)^*$.',
    may: { q: { q0: [16, 95], q1: [50, 95], q2: [84, 95] }, h: 150, s: 'q0', f: ['q2'], e: [['q0', 'q0', 'b'], ['q0', 'q1', 'a'], ['q1', 'q0', 'b'], ['q1', 'q2', 'a'], ['q2', 'q2', 'a, b']], c: ['a', 'b'] },
    nv: [['Đi lòng vòng qua $q_1$ rồi về $q_0$', function (m) { return /ab$/.test(m.w) && !m.ok; }], ['Vào được ô nhận', function (m) { return m.ok; }]]
  });
  N.t23 = may({
    hoi: 'Đọc $1$ rồi $0$, hoặc $0,\\ 1$ rồi $0$: để ý C, D, E phản ứng giống hệt nhau.', thay: 'C, D, E: đọc $0$ thì nhận, đọc $1$ thì hỏng. Giống nhau trước mọi chuỗi nên gộp thành một.',
    may: { q: { A: [14, 60], B: [14, 170, 'b'], C: [41, 60], D: [41, 170, 'b'], E: [64, 115], F: [94, 115] }, h: 230, s: 'A', f: ['C', 'D', 'E'], e: [['A', 'B', '0'], ['B', 'A', '0'], ['A', 'C', '1'], ['B', 'D', '1'], ['C', 'E', '0'], ['D', 'E', '0'], ['E', 'E', '0'], ['C', 'F', '1', 0, undefined, -34], ['D', 'F', '1', 0, undefined, 34], ['E', 'F', '1'], ['F', 'F', '0, 1']], c: ['0', '1'] },
    nv: [['Đi tới C, rồi đọc 0', function (m) { return m.w === '10' || /^(00)+10$/.test(m.w); }], ['Đi tới D, rồi đọc 0: có khác gì không?', function (m) { return /^0(00)*10$/.test(m.w); }]]
  });
  N.t25 = may({
    hoi: 'Lịch trực: $1$ là trực, $0$ là nghỉ. Cấm trực 3 ngày liền. Bấm lịch.', thay: 'Máy chỉ nhớ đang trực mấy ngày liền. Có thêm ô chết, vào rồi không ra được.',
    may: { q: { q0: [14, 105], q1: [40, 105], q2: [66, 105], d: [92, 105] }, h: 200, s: 'q0', f: ['q0', 'q1', 'q2'], lb: { d: 'chết' }, nfs: 13, e: [['q0', 'q0', '0'], ['q0', 'q1', '1'], ['q1', 'q0', '0'], ['q1', 'q2', '1'], ['q2', 'q0', '0', 0, undefined, -62], ['q2', 'd', '1'], ['d', 'd', '0, 1']], c: ['0', '1'] },
    nv: [['Xếp lịch 4 ngày hợp lệ có 3 ngày trực', function (m) { return m.w.length === 4 && m.ok && m.w.split('1').length === 4; }], ['Vào ô chết', function (m) { return m.S[0] === 'd'; }]]
  });
  N.t36 = may({
    hoi: 'Máy nhận chuỗi KẾT THÚC bằng $ab$. Bấm rồi xem nó nhớ gì.', thay: 'Mỗi ô là một mẩu trí nhớ: chưa khớp, vừa có $a$, vừa xong $ab$. Mẫu dài 2 thì cần 3 ô.',
    may: { q: { q0: [16, 105], q1: [50, 105], q2: [84, 105] }, h: 205, s: 'q0', f: ['q2'], e: [['q0', 'q0', 'b'], ['q0', 'q1', 'a'], ['q1', 'q1', 'a'], ['q1', 'q2', 'b'], ['q2', 'q1', 'a'], ['q2', 'q0', 'b', 0, undefined, -66]], c: ['a', 'b'] },
    nv: [['Tạo chuỗi 5 chữ được nhận', function (m) { return m.w.length === 5 && m.ok; }], ['Đang nhận, bấm thêm một chữ cho hỏng', function (m) { return /ab[ab]$/.test(m.w) && !m.ok; }]]
  });
  N.t37 = may({
    hoi: 'Mỗi mũi tên là một luật viết. Bấm chữ, đọc luật đang dùng.', thay: 'Ô đi, chữ, ô đến: $E\\to aO$. Ô nhận được phép dừng: $E\\to\\varepsilon$.',
    may: { q: { E: [28, 95], O: [72, 95] }, h: 150, s: 'E', f: ['E'], e: [['E', 'E', 'b'], ['E', 'O', 'a'], ['O', 'O', 'b'], ['O', 'E', 'a']], c: ['a', 'b'], luat: 1 },
    nv: [['Viết chuỗi 4 chữ dừng được ở E', function (m) { return m.w.length === 4 && m.ok; }], ['Viết chuỗi kẹt ở O', function (m) { return m.S[0] === 'O'; }]]
  });
  N.t39 = may({
    hoi: 'Máy bắt mẫu $101$. Mỗi chữ đọc vào là nhả ra một số. Bấm thử.', thay: 'Mealy nhả ngay trên mũi tên: đọc mấy chữ ra mấy số. Moore nhả ở ô nên dư một số đầu.',
    may: { q: { s0: [14, 105], s1: [50, 105], s2: [86, 105] }, h: 205, s: 's0', f: [], e: [['s0', 's0', '0/0'], ['s0', 's1', '1/0'], ['s1', 's1', '1/0'], ['s1', 's2', '0/0'], ['s2', 's1', '1/1'], ['s2', 's0', '0/0', 0, undefined, -66]], c: ['0', '1'], ra: 1 },
    nv: [['Làm máy nhả ra số 1', function (m) { return /1/.test(m.out); }], ['Đọc 5 chữ mà nhả được hai số 1', function (m) { return m.w.length === 5 && m.out.split('1').length === 3; }]]
  });

  /* --- cắt chuỗi thành viên --- */
  N.t40 = may({
    hoi: 'Hộp có ba viên: $ab$, $aa$, $b$. Bấm chữ để xếp. Đứng ở "vừa khít" là cắt hết thành viên.', thay: 'Đứng ở ô "dở dang" lúc hết chữ là còn thừa một chữ $a$: chuỗi không thuộc $L^*$. Chuỗi rỗng thì luôn vừa khít.',
    may: { q: { K: [26, 100], D: [76, 100] }, h: 165, r: 30, nfs: 12, s: 'K', f: ['K'], lb: { K: 'vừa khít', D: 'dở dang' }, e: [['K', 'K', 'b'], ['K', 'D', 'a'], ['D', 'K', 'a, b']], c: ['a', 'b'] },
    nv: [['Xếp $aba$ rồi coi nó kẹt ở đâu', function (m) { return m.w === 'aba'; }], ['Xếp một chuỗi 6 chữ vừa khít, có ít nhất ba chữ $a$', function (m) { return m.w.length === 6 && m.ok && m.w.split('a').length >= 4; }]]
  });
  N.t41 = {
    hoi: 'Hai khuôn: $E_1=(a+ba)^*$ và $E_2=(a^*ba)^*$. Chọn chuỗi thử, coi khuôn nào làm ra được.', thay: 'Chỉ cần MỘT chuỗi lệch là biết hai khuôn khác nhau, và bên làm được nó là bên rộng hơn.',
    d: { w: 0 }, b: ['', 'a', 'b', 'ba', 'aba', 'baa', 'bab'].map(function (w, i) { return [w ? '$' + w + '$' : '$\\varepsilon$', 'w', i]; }),
    W: ['', 'a', 'b', 'ba', 'aba', 'baa', 'bab'],
    r: function (p) { var w = N.t41.W[p.w]; return [/^(a|ba)*$/.test(w), /^(a*ba)*$/.test(w)]; },
    spec: function (p) { var r = N.t41.r(p), w = N.t41.W[p.w] || 'ε'; return { k: 'str', r: [[0, '$E_1=(a+ba)^*$', [[w, r[0] ? 'g' : 'd']], r[0] ? 'làm được' : 'không làm được', r[0] ? 'g' : 'd'], [0, '$E_2=(a^*ba)^*$', [[w, r[1] ? 'g' : 'd']], r[1] ? 'làm được' : 'không làm được', r[1] ? 'g' : 'd']] }; },
    say: function (p) { var r = N.t41.r(p); return r[0] === r[1] ? 'Hai bên giống nhau ở chuỗi này: chưa kết luận được gì.' : 'Lệch rồi! $E_1$ có mà $E_2$ không có, vậy $E_1$ rộng hơn.'; },
    nv: [['Tìm một chuỗi lệch', function (p) { var r = N.t41.r(p); return r[0] !== r[1]; }], ['Tìm chuỗi mà cả hai đều không làm được', function (p) { var r = N.t41.r(p); return !r[0] && !r[1]; }]]
  };
  /* --- Romeo và Juliet --- */
  function tinhYeu(p) {
    var tr = 2 * p.m, det = p.m * p.m - p.b * p.c;
    return { tr: tr, det: det, k: det < 0 ? 'yen' : det === 0 ? 'suy' : tr < 0 ? 've' : tr > 0 ? 'phinh' : 'xoay' };
  }
  N.t42 = {
    hoi: 'Hai người yêu ghét. Kéo xem chuyện tình đi về đâu. Phải là yêu, trái là ghét.', thay: 'Tự nguội (chéo chính âm) thì tắt. Hai phản ứng trái dấu thì xoay vòng. Hai phản ứng cùng âm thì kẻ yêu người ghét.',
    s: [['m', 'Tự mình (chéo chính)', -2, 1, 0.5, 0, n1], ['b', 'Romeo phản ứng với Juliet', -2, 2, 0.5, 1, n1], ['c', 'Juliet phản ứng với Romeo', -2, 2, 0.5, 1, n1]],
    di: function (p, x, y) { var P2 = [[x, y]], h = 0.02; for (var i = 0; i < 450; i++) { var a = p.m * x + p.b * y, b = p.c * x + p.m * y, u = x + h / 2 * a, v = y + h / 2 * b; x += h * (p.m * u + p.b * v); y += h * (p.c * u + p.m * v); if (A(x) > 3.2 || A(y) > 3.2) break; if (i % 4 === 0) P2.push([x, y]); } return P2; },
    spec: function (p) {
      var e = [['s', 0, [[0, -3.4], [0, 3.4]], 'm', { line: 1, r: 0, lw: 2 }], ['t', 0, 2.2, 2.95, 'cùng yêu', 'm'], ['t', 0, -2.2, -3.1, 'cùng ghét', 'm']]; [[1.6, 0.3], [-0.3, 1.5], [-1.5, -0.4], [0.4, -1.6]].forEach(function (s, i) { var L = N.t42.di(p, s[0], s[1]), c = 'rxgb'[i], n = L.length; e.push(['s', 0, L, c, { line: 1, r: 0, lw: 3 }], ['p', 0, s[0], s[1], '', c]); if (n > 6) e.push(['g', 0, L[n - 4][0], L[n - 4][1], L[n - 1][0], L[n - 1][1], '', c, { arrow: 1 }]); });
      return { k: 'plot', h: 260, x: [-3.4, 3.4, 'Romeo'], y: [-3.4, 3.4, 'Juliet'], xt: [], yt: [], e: e };
    },
    say: function (p) { var t = tinhYeu(p); return 'Vết ' + n1(t.tr) + ', định thức ' + vn(t.det, 2) + ': ' + { yen: 'yên ngựa, có người chạy ra vô cùng', suy: 'định thức bằng 0, nằm đúng ranh giới', ve: 'tắt dần, thờ ơ', phinh: 'phình ra mãi', xoay: 'xoay vòng yêu ghét mãi' }[t.k] + '.'; },
    nv: [['Làm cho họ xoay vòng mãi', function (p) { return tinhYeu(p).k === 'xoay'; }], ['Làm cho cả hai thành thờ ơ', function (p) { return tinhYeu(p).k === 've'; }], ['Làm cho kẻ yêu người ghét, càng lúc càng nặng', function (p) { return tinhYeu(p).k === 'yen' && p.b < 0 && p.c < 0; }]]
  };
  N.t43 = {
    hoi: 'Hồ có 900 con cá, chết theo $-k\\sqrt P$. Kéo $k$ và nhìn hai đường.', thay: 'Số cá đi đường cong, còn căn của số cá đi đường THẲNG. Nên cứ lấy căn rồi chia đều.',
    s: [['k', 'Hệ số k', 1, 6, 0.5, 2, n1]],
    spec: function (p) {
      var het = 60 / p.k, f = function (t) { return Math.max(0, 30 - p.k * t / 2); };
      return [{ k: 'plot', h: 180, x: [0, 62, 'tuần'], y: [0, 980, 'số cá P'], xt: [0, 6, 20, 40, 60], yt: [0, 441, 900], e: [['f', 0, function (t) { return f(t) * f(t); }, 'r', ''], ['p', 0, 6, P(f(6), 2), 'tuần 6: ' + vn(P(f(6), 2), 0), 'a']] },
        { k: 'plot', h: 160, x: [0, 62, 'tuần'], y: [0, 33, 'căn của P'], xt: [0, 6, 20, 40, 60], yt: [0, 21, 30], e: [['f', 0, f, 'g', ''], ['p', 0, het, 0, 'hết: tuần ' + n1(het), 'd']] }];
    },
    say: function (p) { return 'Mỗi tuần căn giảm $k/2=' + T(p.k / 2) + '$. Từ $30$ về $0$ mất $' + T(60 / p.k) + '$ tuần.'; },
    nv: [['Kéo cho tuần 6 còn đúng 441 con. Bao giờ hết cá?', function (p) { return p.k === 3; }], ['Kéo cho hết cá đúng tuần 12', function (p) { return p.k === 5; }]]
  };
  N.t44 = {
    hoi: 'Làng 500 người, 10 người bệnh. Kéo độ lây và tốc độ khỏi, coi số người đang bệnh mỗi tuần.', thay: 'Mới nhiều hơn khỏi thì cột cao lên, mới ít hơn khỏi thì cột thấp xuống. Đỉnh nằm ở lúc $S=\\gamma/\\beta$.',
    s: [['b', 'Độ lây β', 0.0005, 0.006, 0.0005, 0.003, function (v) { return vn(v * 100, 2) + '%'; }], ['g', 'Tốc độ khỏi γ', 0.1, 1, 0.1, 0.6, pt]],
    ds: function (p) { var S = 490, I = 10, L = [[0, 10]]; for (var i = 1; i <= 14; i++) { var m = Math.min(S, p.b * S * I), k = p.g * I; S -= m; I += m - k; L.push([i, I]); } return L; },
    spec: function (p) { return { k: 'plot', h: 220, x: [-0.6, 14.6, 'tuần'], y: [0, 400, 'đang bệnh'], xt: [0, 2, 4, 6, 8, 10, 12, 14], yt: [0, 100, 200, 300, 400], e: [['bar', 0, N.t44.ds(p).map(function (q) { return [q[0], Math.min(400, q[1])]; }), 'd']] }; },
    say: function (p) { var m = p.b * 490 * 10, k = p.g * 10; return 'Tuần đầu: mới nhiễm $' + T(m) + '$, khỏi $' + T(k) + '$. ' + (m > k ? 'Mới nhiều hơn khỏi: dịch lên.' : 'Khỏi nhiều hơn mới: dịch xuống.') + ' Đỉnh khoảng ' + vn(Math.max.apply(null, N.t44.ds(p).map(function (q) { return q[1]; })), 0) + ' người.'; },
    nv: [['Dập dịch: số bệnh giảm ngay từ tuần đầu', function (p) { return p.b * 490 < p.g; }], ['Để dịch bùng quá 200 người cùng lúc', function (p) { return N.t44.ds(p).some(function (q) { return q[1] > 200; }); }]]
  };

  /* --- hàm sản xuất --- */
  N.t45 = {
    hoi: 'Xưởng có $Q=A\\,K^{0{,}3}L^{0{,}7}$. Kéo phần trăm tăng của từng thứ, coi sản lượng tăng bao nhiêu.', thay: 'Phần trăm của $Q$ bằng tổng (số mũ nhân phần trăm). Quên thứ nào là hụt mất phần của thứ đó.',
    s: [['a', 'Công nghệ A tăng', 0, 6, 0.5, 1, function (v) { return n1(v) + '%'; }], ['k', 'Vốn K tăng', -10, 10, 1, 4, function (v) { return n1(v) + '%'; }], ['l', 'Lao động L tăng', -10, 10, 1, 2, function (v) { return n1(v) + '%'; }]],
    q: function (p) { return p.a + 0.3 * p.k + 0.7 * p.l; },
    spec: function (p) {
      var c = function (v) { return v < 0 ? 'd' : 'g'; }, h = function (v) { return n1(v) + '%'; };
      return [{ k: 'bar', max: 16, r: [[0, 'Phần của A', p.a, h(p.a), c(p.a)], [0, 'Phần của K: 0,3 × ' + h(p.k), 0.3 * p.k, h(0.3 * p.k), c(p.k)], [0, 'Phần của L: 0,7 × ' + h(p.l), 0.7 * p.l, h(0.7 * p.l), c(p.l)], [0, 'Q tăng', N.t45.q(p), h(N.t45.q(p)), N.t45.q(p) < 0 ? 'd' : 'x']] }];
    },
    say: function (p) { return '$' + T(p.a) + '+0{,}3\\cdot(' + T(p.k) + ')+0{,}7\\cdot(' + T(p.l) + ')=' + T(N.t45.q(p)) + '$, tức $Q$ ' + (N.t45.q(p) < -1e-9 ? 'giảm.' : N.t45.q(p) > 1e-9 ? 'tăng.' : 'đứng yên.'); },
    nv: [['Cho lao động giảm $5\\%$ mà $Q$ vẫn tăng', function (p) { return p.l === -5 && N.t45.q(p) > 1e-9; }], ['Kéo cho $Q$ tăng đúng $10\\%$', function (p) { return near(N.t45.q(p), 10, 0.001); }]]
  };

  /* ---------- chạy máy ---------- */
  function chayMay(M, w) {
    function hop(S) { var r = S.slice(); for (var i = 0; i < r.length; i++) M.e.forEach(function (e) { if (e[0] === r[i] && e[2] === 'ε' && r.indexOf(e[1]) < 0) r.push(e[1]); }); return r.sort(); }
    var S = hop([M.s]), go = [], out = '', seen = {}, dg = '';
    seen[S.join()] = 1;
    for (var i = 0; i < w.length; i++) {
      var T2 = []; go = [];
      M.e.forEach(function (e) {
        e[2].split(', ').forEach(function (l) {
          var pr = l.split('/');
          if (S.indexOf(e[0]) >= 0 && pr[0] === w[i]) { go.push(e[0] + '>' + e[1]); if (T2.indexOf(e[1]) < 0) T2.push(e[1]); if (pr[1]) out += pr[1]; dg = '$' + e[0] + '\\to ' + w[i] + e[1] + '$'; }
        });
      });
      S = hop(T2);
      seen[S.join()] = 1;
    }
    return { S: S, go: go, out: out, w: w, ok: S.some(function (q) { return M.f.indexOf(q) >= 0; }), luat: dg, seen: Object.keys(seen) };
  }

  /* ---------- dựng giao diện ---------- */
  window.NGHICH_MOUNT = function (box, tid, onDone) {
    var D = N[tid], p = Object.assign({}, D.d || {}), done = D.nv.map(function () { return false; }), w = '', seenAll = {}, viz = null, raf = 0, finished = false;
    var R = RENDER.rich;
    (D.s || []).forEach(function (s) { p[s[0]] = s[5]; });
    box.innerHTML = '<div class="ng"><p class="ng-hoi">' + R(D.hoi) + '</p><div class="ng-hinh"></div><p class="ng-say" aria-live="polite"></p><div class="ng-nut"></div>' +
      '<div class="ng-nv">' + D.nv.map(function (m, i) { return '<div class="nv" data-i="' + i + '"><i></i><span>' + R(m[0]) + '</span></div>'; }).join('') + '</div><div class="ng-thay" hidden></div></div>';
    var hinh = box.querySelector('.ng-hinh'), say = box.querySelector('.ng-say'), nut2 = box.querySelector('.ng-nut');

    if (D.may) {
      nut2.className = 'ng-nut is-may';
      nut2.innerHTML = D.may.c.map(function (c) { return '<button type="button" class="btn-chu" data-c="' + c + '">' + c + '</button>'; }).join('') + '<button type="button" class="btn btn-ghost" data-c="<">Xóa 1</button><button type="button" class="btn btn-ghost" data-c="x">Làm lại</button>';
      nut2.querySelectorAll('button').forEach(function (b) {
        b.onclick = function () { var c = b.getAttribute('data-c'); if (c === 'x') w = ''; else if (c === '<') w = w.slice(0, -1); else if (w.length < 9) w += c; ve(); };
      });
    } else {
      nut2.innerHTML = (D.s || []).map(function (s) { return '<label class="sl"><span>' + R(s[1]) + '</span><b data-v="' + s[0] + '"></b><input type="range" min="' + s[2] + '" max="' + s[3] + '" step="' + s[4] + '" value="' + s[5] + '" data-k="' + s[0] + '" aria-label="' + RENDER.esc(s[1]) + '"></label>'; }).join('') +
        (D.b ? '<div class="ng-chon">' + D.b.map(function (b, i) { return '<button type="button" class="chip-btn" data-i="' + i + '">' + R(b[0]) + '</button>'; }).join('') + '</div>' : '');
      nut2.querySelectorAll('input').forEach(function (inp) {
        inp.oninput = function () { p[inp.getAttribute('data-k')] = Math.round(+inp.value * 1000) / 1000; if (!raf) raf = requestAnimationFrame(function () { raf = 0; ve(); }); };
      });
      nut2.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { var d = D.b[+b.getAttribute('data-i')]; p[d[1]] = d[2]; ve(true); }; });
    }
    var cham = false; // chỉ tính nhiệm vụ sau khi người học đã đụng vào
    function ve(first) {
      var h = hinh.offsetHeight, m = p, spec, s;
      if (h) hinh.style.minHeight = h + 'px';
      if (D.may) {
        var M = D.may; m = chayMay(M, w);
        m.seen.forEach(function (k) { seenAll[k] = 1; }); m.seen = Object.keys(seenAll);
        spec = { k: 'auto', h: M.h, q: M.q, s: M.s, f: M.f, e: M.e, lb: M.lb, nfs: M.nfs, r: M.r, on: { 0: m.S }, go: { 0: m.go } };
        s = !w ? nut : (M.ra ? 'Đọc $' + w + '$, nhả $' + m.out + '$' : 'Đọc $' + w + '$: ' + (m.S.length ? 'đứng ở $\\{' + m.S.map(function (q) { return q.replace(/^([a-z])(\d)$/, '$1_$2'); }).join(',') + '\\}$. ' : 'không còn quân nào. ') + (m.ok ? '<b class="t-ok">NHẬN</b>' : '<b class="t-bad">LOẠI</b>')) + (M.luat ? ' Luật vừa dùng: ' + m.luat : '') + (M.dem ? ' Đã gặp ' + m.seen.length + ' đám.' : '');
      } else { spec = D.spec(p); s = D.say(p); }
      if (hinh.clientWidth > 600) [].concat(spec).forEach(function (q) { if (q.k === 'plot') q.h = Math.round((q.h || 230) * 1.45); }); // iPad còn chỗ thì vẽ to
      if (viz) viz.destroy();
      viz = VIZ.mount(hinh, spec);
      say.innerHTML = R(s);
      (D.s || []).forEach(function (q) { nut2.querySelector('[data-v="' + q[0] + '"]').textContent = q[6] ? q[6](p[q[0]]) : p[q[0]]; });
      if (D.b) nut2.querySelectorAll('[data-i]').forEach(function (b) { var d = D.b[+b.getAttribute('data-i')]; b.classList.toggle('is-on', p[d[1]] === d[2]); });
      if (cham) D.nv.forEach(function (v, i) { if (!done[i] && v[1](m)) { done[i] = true; box.querySelector('.nv[data-i="' + i + '"]').classList.add('is-xong'); } });
      cham = true;
      if (!finished && done.every(Boolean)) {
        finished = true;
        var t = box.querySelector('.ng-thay'); t.hidden = false; t.innerHTML = '<b>Rút ra:</b> ' + R(D.thay);
        if (onDone) onDone();
      }
    }
    ve(true);
    return { destroy: function () { cancelAnimationFrame(raf); if (viz) viz.destroy(); }, thay: function () { var t = box.querySelector('.ng-thay'); t.hidden = false; t.innerHTML = '<b>Rút ra:</b> ' + R(D.thay); } };
  };
})();
