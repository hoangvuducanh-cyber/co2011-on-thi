/* "Gốc": 12 mẩu kiến thức nền, mỗi mẩu 1 hình + 2 câu + 1 câu thử. Mở bằng RENDER.goc(id). */
(function () {
  var E = Math.exp;
  window.GOC = {
    pt: {
      ten: 'Phần trăm thành số nhân', hinh: { k: 'seg', full: 1.12, r: [[0, 'Gốc', [[1, '100%', 'a']]], [0, 'Tăng 7%', [[1, '100%', 'a'], [0.07, '', 'g']], '$\\times1{,}07$'], [0, 'Giảm 12%', [[0.88, '88%', 'g'], [0.12, '', 'd']], '$\\times0{,}88$']] },
      y: ['Tăng $p\\%$ thì nhân $1+\\frac{p}{100}$. Giảm thì nhân $1-\\frac{p}{100}$.', 'Lãi 12% một năm gộp hàng tháng: chia 12 trước, mỗi tháng nhân $1{,}01$.'],
      hoi: 'Tăng 30% là nhân mấy?', op: ['$1{,}3$', '$0{,}3$', '$30$'], bam: ''
    },
    mu: {
      ten: 'Mũ và căn', hinh: { k: 'chain', n: [[0, '5', '', 'a'], [0, '10', '', 'n'], [0, '20', '', 'n'], [0, '40', '$5\\cdot2^3$', 'g']], op: ['×2', '×2', '×2'] },
      y: ['$r^n$ là nhân $r$ đủ $n$ lần.', 'Đi ngược lại: $r^{20}=2$ thì $r=2^{1/20}$.', '$r^{-n}=\\frac{1}{r^n}$, mũ âm là chia.'],
      hoi: '$x^5=32$ thì $x$ là?', op: ['$32^{1/5}=2$', '$\\frac{32}{5}=6{,}4$', '$32-5=27$'], bam: 'Mũ: phím $x^{\\square}$. Ví dụ 2 $x^{\\square}$ (1 ÷ 20) ='
    },
    ln: {
      ten: 'ln để kéo ẩn từ trên mũ xuống', hinh: { k: 'plot', h: 190, x: [0, 4, 't'], y: [0, 14, '2^t'], xt: [0, 1, 2, 3, 4], yt: [0, 5, 10], e: [['f', 0, function (t) { return Math.pow(2, t); }, 'r', ''], ['h', 0, 10, 'cần 10', 'g'], ['v', 0, 3.3219, 't = 3,32', 'g', undefined, 10], ['p', 0, 3.3219, 10, '', 'g']] },
      y: ['Ẩn nằm trên mũ thì lấy $\\ln$ hai vế.', '$a^t=b\\ \\Rightarrow\\ t=\\frac{\\ln b}{\\ln a}$', '$\\ln e=1$ nên $e^{kt}=b$ cho $t=\\frac{\\ln b}{k}$.'],
      hoi: '$3^t=20$ thì $t$ là?', op: ['$\\frac{\\ln20}{\\ln3}$', '$\\frac{20}{3}$', '$\\ln\\frac{20}{3}$'], bam: 'Phím ln, nhớ đóng ngoặc: ln(20) ÷ ln(3) ='
    },
    e: {
      ten: 'Mũ âm: càng lâu càng về 0', hinh: { k: 'plot', h: 190, x: [0, 5, 't'], y: [0, 1.15, 'e^{−t}'], xt: [0, 1, 2, 3, 4, 5], yt: [0, 0.5, 1], e: [['f', 0, function (t) { return E(-t); }, 'r', ''], ['s', 0, [0, 1, 2, 3, 4, 5].map(function (t) { return [t, E(-t)]; }), 'a', {}]] },
      y: ['$e\\approx2{,}718$ là một con số.', '$e^{-kt}$ bắt đầu ở $1$ rồi tan về $0$ (khi $k>0$).', 'Nên $5+3e^{-2t}$ cuối cùng chỉ còn $5$.'],
      hoi: '$150-130e^{-0{,}1t}$ khi $t$ rất lớn?', op: ['$150$', '$20$', '$0$'], bam: '$e^{\\square}$: SHIFT ln'
    },
    dh: {
      ten: 'Đạo hàm là tốc độ', hinh: { k: 'plot', h: 200, x: [0, 5, 't'], y: [0, 7, 'P(t)'], xt: [], yt: [], e: [['f', 0, function (t) { return 0.35 + t * t * 0.9 - t * t * t * 0.12; }, 'r', ''], ['g', 0, 1.6, 1.5, 3, 5, 'dốc = P′', 'x', { arrow: 1 }], ['p', 0, 5, 7.0, '', 'g']] },
      y: ['$\\frac{dP}{dt}$ là mỗi giây $P$ đổi bao nhiêu: dương là tăng, âm là giảm, $0$ là đứng yên.', 'Bấm tay: $(x^n)\'=n\\,x^{n-1}$, $(5x)\'=5$, số đứng một mình thì mất.'],
      hoi: 'Đạo hàm của $x^2+3x+7$?', op: ['$2x+3$', '$2x+10$', '$x+3$'], bam: ''
    },
    tp: {
      ten: 'Tích phân là cộng dồn', hinh: { k: 'plot', h: 200, x: [0, 5, 'giờ'], y: [0, 7, 'lít mỗi giờ'], xt: [1, 2, 3, 4], yt: [0, 2, 4, 6], e: [['f', 0, function (t) { return 1 + t; }, 'r', ''], ['area', 0, function (t) { return 1 + t; }, 1, 4, '10,5 lít', 'b']] },
      y: ['Diện tích dưới đường tốc độ là tổng lượng đã chảy.', '$\\int t^p\\,dt=\\frac{t^{p+1}}{p+1}$, rồi lấy đầu cuối trừ đầu đầu.', '$\\sqrt t=t^{1/2}$.'],
      hoi: '$\\int 6t\\,dt$ là?', op: ['$3t^2$', '$6t^2$', '$6$'], bam: 'Phím ∫ rồi nhập hàm theo X, cận dưới, cận trên.'
    },
    sp: {
      ten: 'Sai phân: số sau tính từ số trước', hinh: { k: 'chain', cap: '$a_{n+1}=0{,}5a_n+4$, bắt đầu từ 2', n: [[0, '2', '$a_0$', 'a'], [0, '5', '$a_1$', 'n'], [0, '6,5', '$a_2$', 'n'], [0, '7,25', '$a_3$', 'g']], op: ['', '', ''] },
      y: ['$a_n$ là số hiện tại, $a_{n+1}$ là số kế tiếp.', 'Cứ thay số vừa ra vào lại công thức.'],
      hoi: '$a_{n+1}=2a_n+1$, $a_0=3$. $a_2$ là?', op: ['$15$', '$7$', '$13$'], bam: 'Gõ số đầu rồi =. Gõ 0,5 × Ans + 4 rồi cứ bấm = = ='
    },
    cb: {
      ten: 'Điểm đứng yên', hinh: { k: 'plot', h: 190, x: [0, 7, 'n'], y: [0, 14, 'x_n'], xt: [0, 2, 4, 6], yt: [0, 8], e: [['s', 0, HK.run(function (x) { return 0.5 * x + 4; }, 1, 7), 'r', { line: 1 }], ['s', 0, HK.run(function (x) { return 0.5 * x + 4; }, 13, 7), 'b', { line: 1 }], ['h', 0, 8, 'x^* = 8', 'x']] },
      y: ['Đứng yên nghĩa là số sau bằng số trước. Thay cả hai bằng $x^*$ rồi giải.', 'Với $x_{n+1}=rx_n+b$: $x^*=\\frac{b}{1-r}$. Với $\\frac{dy}{dt}=f(y)$: giải $f(y)=0$.'],
      hoi: '$x_{n+1}=0{,}2x_n+8$ đứng yên ở?', op: ['$\\frac{8}{0{,}8}=10$', '$\\frac{8}{0{,}2}=40$', '$8$'], bam: ''
    },
    abs: {
      ten: 'Trị tuyệt đối: bỏ dấu', hinh: { k: 'line', x: [-3.5, 3.5, ''], ar: [[0, -2.8, 0, 'r', 'dài 3'], [0, 1.8, 0, 'x', 'dài 2']], p: [[-3, '−3', '.', 0, '', 'r'], [0, '0', '.', 0, '', 'n'], [2, '2', '.', 0, '', 'x']] },
      y: ['$|-3|=3$: chỉ hỏi xa số $0$ bao nhiêu.', '$|2-r|<1$ nghĩa là $r$ cách $2$ chưa tới $1$: $1<r<3$.'],
      hoi: 'Trong $-3$; $2$; $1$, số nào có độ lớn to nhất?', op: ['$-3$', '$2$', '$1$'], bam: ''
    },
    mt: {
      ten: 'Nhân ma trận: hàng nhân cột', hinh: { k: 'tbl', cap: '$\\begin{pmatrix}2&3\\\\1&0\\end{pmatrix}\\begin{pmatrix}3\\\\1\\end{pmatrix}=\\begin{pmatrix}9\\\\3\\end{pmatrix}$', h: ['Hàng', 'nhân với cột rồi cộng', 'ra'], r: [[0, '2; 3', '$2\\cdot3+3\\cdot1$', '*9'], [0, '1; 0', '$1\\cdot3+0\\cdot1$', '*3']] },
      y: ['Lấy từng hàng bên trái, nhân với cột bên phải, cộng lại.', 'Định thức $\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}$ là $ad-bc$.'],
      hoi: 'Định thức của $\\begin{pmatrix}2&3\\\\1&0\\end{pmatrix}$?', op: ['$2\\cdot0-3\\cdot1=-3$', '$2\\cdot0+3\\cdot1=3$', '$2+0=2$'], bam: ''
    },
    tr: {
      ten: 'Trị riêng λ', hinh: { k: 'plot', h: 210, x: [0, 10, 'x'], y: [0, 4, 'y'], xt: [0, 3, 6, 9], yt: [0, 1, 2, 3], e: [['g', 0, 0, 0, 9, 3, '', 'r', { arrow: 1 }], ['g', 0, 0, 0, 3, 1, '', 'x', { arrow: 1, w: 5 }], ['t', 0, 3, 1.9, '(3; 1)', 'x'], ['t', 0, 8, 3.7, '(9; 3): dài gấp 3', 'r']] },
      y: ['Có hướng mà ma trận không bẻ lái, chỉ kéo dài $\\lambda$ lần.', 'Tìm bằng $\\lambda^2-(\\text{tổng chéo})\\lambda+(\\text{định thức})=0$.', 'Về lâu dài $\\lambda$ có độ lớn to nhất quyết định hết.'],
      hoi: 'Nghiệm $\\lambda=3$ và $-1$. Mỗi kỳ cả đàn nhân gần?', op: ['$3$', '$2$', '$-1$'], bam: 'MENU 9 → 2 → 2, nhập 1; −tổng chéo; định thức.'
    },
    may: {
      ten: 'Đọc hình máy trạng thái', hinh: { k: 'auto', h: 140, q: { q0: [22, 90], q1: [72, 90] }, s: 'q0', f: ['q1'], e: [['q0', 'q0', 'b'], ['q0', 'q1', 'a'], ['q1', 'q1', 'a, b']], on: { 0: ['q0'] } },
      y: ['Mũi tên cụt bên trái là chỗ bắt đầu. Đọc chữ nào đi mũi tên chữ đó.', 'Viền đôi là ô nhận: đọc hết chuỗi mà đứng ở đó là đậu.', 'NFA: một chữ có thể nhiều mũi tên, đi hết cùng lúc. $\\varepsilon$ là đi miễn phí.'],
      hoi: 'Máy trên có nhận chuỗi $bba$ không?', op: ['Có, dừng ở $q_1$', 'Không, kẹt ở $q_0$', 'Không, vì có $b$'], bam: ''
    },
    kh: {
      ten: 'Ký hiệu chuỗi', hinh: { k: 'tbl', h: ['Viết', 'Nghĩa', 'Ví dụ'], r: [[0, '$\\varepsilon$', 'chuỗi rỗng', 'không chữ nào'], [0, '$a^*$', 'lặp từ 0 lần', '$\\varepsilon,\\ a,\\ aa,\\dots$'], [0, '$a^n$', 'đúng n chữ a', '$a^3=aaa$'], [0, '$a+b$', 'a hoặc b', '$a$, $b$'], [0, '$\\emptyset$', 'không có gì', 'rổ trống'], [0, '$|w|$', 'số chữ', '$|aab|=3$']] },
      y: ['$(ab)^*$ lặp cả cụm: $ab,\\ abab,\\dots$ Còn $a^*b^*$ là hết $a$ rồi mới tới $b$.'],
      hoi: '$a^*b^*$ có sinh ra $aba$ không?', op: ['Không, sau $b$ không quay lại $a$ được', 'Có', 'Chỉ khi $n=3$'], bam: ''
    },
    tap: {
      ten: 'Giao, hợp, bù', hinh: { k: 'str', r: [[0, '$A=\\{1,2,3\\}$, $B=\\{2,3,4\\}$', [[['1'], 'a', 'chỉ A'], [['2', '3'], 'g', 'cả hai'], [['4'], 'x', 'chỉ B']], '']] },
      y: ['$A\\cap B=\\{2,3\\}$: VÀ. $A\\cup B=\\{1,2,3,4\\}$: HOẶC.', '$A\\setminus B=\\{1\\}$: có ở A mà không ở B. $\\overline A$: mọi thứ ngoài A.'],
      hoi: '$B\\setminus A$ là?', op: ['$\\{4\\}$', '$\\{1\\}$', '$\\{2,3\\}$'], bam: ''
    }
  };
  var M = 't01:pt,sp,cb t02:pt,sp t03:e,mu,abs t04:pt,mu,cb t05:pt,cb t06:tp t07:dh,e,ln t08:mu,ln,e t09:dh,cb t10:pt t11:sp,cb,mu t12:pt,mu t13:mu t14:mu,abs t15:mt,tr t16:dh,e t17:dh,cb t18:dh,ln t19:cb,dh,abs t20:may,kh t21:may,tap t22:kh,may t23:may t24:kh t25:may,tap t26:cb,dh,abs t27:mu t28:mt,tr t29:pt,cb t30:e,ln t31:dh,e t32:dh t33:dh,cb t34:dh,cb t35:dh,mu t36:may t37:may,kh t38:tap,kh t39:may t40:kh,tap t41:kh t42:mt,tr t43:dh t44:pt t45:dh';
  window.GOC_CUA = {};
  M.split(' ').forEach(function (s) { var p = s.split(':'); GOC_CUA[p[0]] = p[1].split(','); });
})();
