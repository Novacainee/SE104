'use strict';
/* ===== Trang giới thiệu hệ thống ===== */

const DOCS = {};

const PROCESSES = [
  ['Cập nhật danh mục', 'box', 'Chọn danh mục (sản phẩm, nhà cung cấp, dịch vụ) → Thêm mới hoặc chỉnh sửa → Hệ thống kiểm tra hợp lệ, trùng lặp → Lưu thông tin', ['san-pham', 'nha-cung-cap', 'dich-vu']],
  ['Mua hàng', 'inbox', 'Chọn nhà cung cấp → Nhập sản phẩm, số lượng, đơn giá → Hệ thống tính tổng tiền → Xác nhận → Lưu phiếu, tăng tồn kho', ['phieu-mua']],
  ['Bán hàng', 'cart', 'Nhập khách hàng → Chọn sản phẩm, số lượng → Kiểm tra tồn kho → Tính đơn giá bán, thành tiền → Thanh toán → Lưu phiếu, giảm tồn kho', ['phieu-ban']],
  ['Tiếp nhận dịch vụ', 'file', 'Nhập thông tin khách → Chọn dịch vụ, số lượng, chi phí riêng, ngày giao → Tính tổng tiền → Nhận tiền trả trước (đạt tỷ lệ tối thiểu) → Lưu phiếu', ['phieu-dich-vu']],
  ['Theo dõi và giao dịch vụ', 'checksq', 'Tra cứu phiếu → Cập nhật tình trạng từng dịch vụ → Khi khách nhận: thu phần tiền còn lại → Tất cả đã giao: phiếu hoàn thành', ['tinh-trang-dv', 'tc-phieu-dv']],
  ['Kiểm kê kho', 'clipboard', 'Tạo phiếu kiểm kê → Nhập số lượng thực tế → Hệ thống tính chênh lệch → Ghi lý do nếu có chênh lệch', ['kiem-ke']],
  ['Báo cáo', 'bar', 'Chọn loại báo cáo và kỳ → Hệ thống tổng hợp số liệu giao dịch → Xem, in hoặc xuất file', ['bc-ton-kho', 'bc-doanh-thu']],
  ['Thiết lập quy định', 'sliders', 'Chọn quy định (loại sản phẩm, đơn vị tính, tỷ lệ lợi nhuận, đơn giá dịch vụ, tỷ lệ trả trước) → Nhập giá trị mới → Xác nhận → Áp dụng cho giao dịch phát sinh sau', ['quy-dinh']],
];

const REQS = [
  ['Quản lý danh sách sản phẩm', 'Mã sản phẩm là duy nhất; sản phẩm đã có giao dịch không được xóa, chỉ chuyển sang "Ngừng kinh doanh".', 'san-pham'],
  ['Quản lý nhà cung cấp', 'Mã nhà cung cấp là duy nhất; nhà cung cấp đã có phiếu mua chỉ chuyển sang "Ngừng hợp tác".', 'nha-cung-cap'],
  ['Quản lý danh sách dịch vụ', 'Mã dịch vụ là duy nhất; đơn giá mới chỉ áp dụng cho phiếu lập sau thời điểm cập nhật.', 'dich-vu'],
  ['Lập phiếu mua hàng', 'Thành tiền = Số lượng × Đơn giá mua; phiếu hợp lệ được cộng vào tồn kho.', 'phieu-mua'],
  ['Lập phiếu bán hàng', 'Đơn giá bán = Đơn giá mua × (1 + % lợi nhuận của loại sản phẩm); khách thanh toán đủ bằng tiền mặt hoặc chuyển khoản, hệ thống tính tiền thừa.', 'phieu-ban'],
  ['Lập phiếu dịch vụ', 'Đơn giá được tính = Đơn giá dịch vụ + chi phí riêng; tiền trả trước mỗi dịch vụ tối thiểu 50% thành tiền.', 'phieu-dich-vu'],
  ['Tra cứu sản phẩm tồn kho', 'Số lượng tồn là số lượng hiện có tại thời điểm tra cứu.', 'tc-ton-kho'],
  ['Tra cứu phiếu mua hàng', 'Tìm theo số phiếu, ngày lập, nhà cung cấp, tổng tiền.', 'tc-phieu-mua'],
  ['Tra cứu phiếu bán hàng', 'Tìm theo số phiếu, ngày lập, khách hàng, phương thức thanh toán, tổng tiền.', 'tc-phieu-ban'],
  ['Tra cứu phiếu dịch vụ', 'Phiếu "Hoàn thành" khi tất cả dịch vụ trong phiếu đã giao.', 'tc-phieu-dv'],
  ['Quản lý tình trạng phiếu dịch vụ', 'Chuyển "Chưa giao" → "Đã giao" khi bàn giao; chuyển ngược cần quyền và lý do.', 'tinh-trang-dv'],
  ['Lập phiếu kiểm kê kho', 'Chênh lệch = Tồn thực tế − Tồn hệ thống; khác 0 phải ghi lý do; không làm thay đổi tồn kho.', 'kiem-ke'],
  ['Lập báo cáo tồn kho', 'Tồn cuối = Tồn đầu + Mua vào − Bán ra; tồn cuối kỳ trước là tồn đầu kỳ sau.', 'bc-ton-kho'],
  ['Lập báo cáo doanh thu', 'Theo tháng, gồm doanh thu bán hàng và dịch vụ theo từng ngày cùng tỷ lệ.', 'bc-doanh-thu'],
  ['Thay đổi quy định', 'Thay đổi đơn vị tính, loại sản phẩm, tỷ lệ lợi nhuận, đơn giá dịch vụ, tỷ lệ trả trước mà không sửa mã nguồn.', 'quy-dinh'],
];

const QUALITY = [
  ['checkc', 'Tính đúng đắn', 'Kết quả phù hợp với yêu cầu nghiệp vụ và quy định đã xác định.'],
  ['trend', 'Tính hiệu quả', 'Lập phiếu, tra cứu phản hồi trong khoảng 2 giây; báo cáo tháng trong khoảng 5 giây.'],
  ['users', 'Tính tiện dụng', 'Giao diện tiếng Việt, bố cục thống nhất; thông báo lỗi dễ hiểu, chỉ rõ nguyên nhân.'],
  ['layout', 'Tính tiến hóa', 'Tách biệt giao diện, xử lý nghiệp vụ và dữ liệu để dễ bảo trì, mở rộng.'],
  ['sliders', 'Tính tùy biến', 'Các quy định thường thay đổi được lưu dạng cấu hình, đổi được mà không sửa mã nguồn.'],
];
const SYSREQ = [
  ['Mô hình triển khai', 'Một máy tính hoặc mạng LAN của cửa hàng; nghiệp vụ chính không phụ thuộc Internet.'],
  ['Máy trạm', 'Windows 10/11 hoặc tương đương; tối thiểu 4 GB RAM; màn hình từ 1366×768.'],
  ['Cơ sở dữ liệu', 'Hệ quản trị CSDL quan hệ; dữ liệu tiếng Việt lưu bằng Unicode.'],
  ['Thiết bị ngoại vi', 'Máy in để in phiếu và báo cáo.'],
  ['Phân quyền', 'Hai nhóm quyền: Nhân viên và Quản lý.'],
  ['Định dạng dữ liệu', 'Ngày tháng, tiền tệ, số lượng được chuẩn hóa khi nhập, hiển thị, lưu và in.'],
  ['Sao lưu và phục hồi', 'Sao lưu định kỳ; người có quyền phục hồi khi có sự cố.'],
  ['Nhật ký thao tác', 'Lưu người thực hiện và thời điểm các thao tác cần kiểm soát.'],
];
const TABLES = [
  ['DONVITINH', 'Đơn vị tính của sản phẩm (chỉ, lượng, chiếc, carat…)'],
  ['LOAISANPHAM', 'Loại sản phẩm, đơn vị tính và tỷ lệ lợi nhuận theo loại'],
  ['SANPHAM', 'Sản phẩm, đơn giá mua, số lượng tồn, trạng thái kinh doanh'],
  ['NHACUNGCAP', 'Thông tin và trạng thái hợp tác của nhà cung cấp'],
  ['DICHVU', 'Dịch vụ, đơn giá cơ bản và trạng thái hoạt động'],
  ['NGUOIDUNG', 'Tài khoản nhân viên, vai trò và quyền thao tác'],
  ['PHIEUMUAHANG · CT_PHIEUMUAHANG', 'Phiếu mua và các dòng hàng nhập'],
  ['PHIEUBANHANG · CT_PHIEUBANHANG', 'Phiếu bán và các dòng hàng bán (giá bán được chốt)'],
  ['PHIEUDICHVU · CT_PHIEUDICHVU', 'Phiếu dịch vụ và các hạng mục dịch vụ'],
  ['THUTIENDICHVU', 'Các lần thu tiền dịch vụ'],
  ['LICHSUTINHTRANG', 'Lịch sử thay đổi tình trạng dịch vụ'],
  ['PHIEUKIEMKE · CT_PHIEUKIEMKE', 'Phiếu kiểm kê và chênh lệch từng sản phẩm'],
  ['THAMSO', 'Tham số hệ thống: tỷ lệ trả trước tối thiểu'],
  ['KYKETOAN · BAOCAOTONKHO_THANG · BAOCAODOANHTHU_NGAY', 'Kỳ báo cáo và số liệu tồn kho, doanh thu đã chốt'],
  ['NHATKYTHAYDOIQUYDINH', 'Nhật ký thay đổi quy định'],
];
const MEMBERS = [['24520035', 'Lê Văn Viễn'], ['24520153', 'Hoàng Đức Bảo'], ['24520159', 'Lê Hoàng Gia Bảo'], ['24520235', 'Bùi Quốc Cường'], ['24521802', 'Dương Thùy Trâm']];

const secTitle = (eyebrow, t, id) => `<h2 class="sec" id="${id}"><small>${eyebrow}</small>${t}</h2>`;
const routeLink = (r) => { const s = ROUTE[r]; return s ? (Auth.user ? `<a href="#/${r}">${esc(s.name)}</a>` : esc(s.name)) : ''; };

DOCS['gioi-thieu'] = (v) => {
  const chips = ['blue', 'teal', 'gold', 'blue', 'teal', 'gold', 'blue', 'teal'];
  v.innerHTML = `<div class="doc-page">
    <div class="hero">
      <div class="eyebrow">Giới thiệu hệ thống</div>
      <h1>Phần mềm quản lý cửa hàng kinh doanh <span class="gold">vàng bạc đá quý</span></h1>
      <p>Hỗ trợ các nghiệp vụ chính của cửa hàng: mua hàng từ nhà cung cấp, bán hàng, tiếp nhận và theo dõi dịch vụ, quản lý danh mục, tồn kho và báo cáo. Dữ liệu được lưu tập trung, tính toán theo quy định nghiệp vụ, hạn chế sai sót và giúp người quản lý kiểm soát hoạt động cửa hàng.</p>
      <div class="meta"><span>Đồ án Nhập môn Công nghệ phần mềm · Nhóm 17</span><span>GVHD: TS. Đỗ Thị Thanh Tuyền</span><span>Trường ĐH Công nghệ Thông tin – ĐHQG TP.HCM</span></div>
    </div>
    <nav class="toc" aria-label="Mục lục">
      <a href="#/gioi-thieu" data-to="gt-1">Phạm vi</a><a href="#/gioi-thieu" data-to="gt-2">Quy trình</a><a href="#/gioi-thieu" data-to="gt-3">Chức năng</a>
      <a href="#/gioi-thieu" data-to="gt-4">Chất lượng & hệ thống</a><a href="#/gioi-thieu" data-to="gt-5">Kiến trúc</a><a href="#/gioi-thieu" data-to="gt-6">Dữ liệu</a><a href="#/gioi-thieu" data-to="gt-7">Nhóm thực hiện</a>
    </nav>

    ${secTitle('Phạm vi', 'Hệ thống quản lý những gì?', 'gt-1')}
    <p class="lead">Người dùng gồm nhân viên bán hàng, nhân viên mua hàng/kho, nhân viên tiếp nhận dịch vụ và người quản lý. Tùy quyền được cấp, mỗi người có thể lập phiếu, cập nhật dữ liệu, kiểm kê, xem báo cáo hoặc thay đổi quy định.</p>
    <div class="cards">
      ${[['cart', 'Bán hàng', 'Lập phiếu bán, tự tính thành tiền và trừ tồn kho.'], ['inbox', 'Mua hàng', 'Lập phiếu mua từ nhà cung cấp, cộng tồn kho.'], ['tool', 'Dịch vụ', 'Theo dõi tiền trả trước, còn lại, ngày giao và tình trạng.'], ['box', 'Danh mục', 'Sản phẩm, nhà cung cấp, dịch vụ dùng chung.'], ['clipboard', 'Tồn kho', 'Kiểm kê, đối chiếu số lượng thực tế với hệ thống.'], ['bar', 'Báo cáo', 'Báo cáo tồn kho và doanh thu theo tháng.']]
        .map(([ic, t, d], i) => `<div class="card"><span class="chip ${chips[i]}">${icon(ic, 20)}</span><h4>${t}</h4><p>${d}</p></div>`).join('')}
    </div>

    ${secTitle('Quy trình', 'Các công việc chính', 'gt-2')}
    <div class="timeline">${PROCESSES.map(([t, ic, s, routes]) => `<div class="process"><h4>${icon(ic, 18)}${esc(t)} <span class="hint" style="font-weight:400">· ${routes.map(routeLink).join(' · ')}</span></h4><div class="steps">${s.split(' → ').map((x, i) => `${i ? '<b>→</b>' : ''}<span>${esc(x)}</span>`).join('')}</div></div>`).join('')}</div>

    ${secTitle('Chức năng', 'Danh sách yêu cầu nghiệp vụ', 'gt-3')}
    <div class="table-wrap" style="max-height:none">${dataTable({ cols: [
      { h: '#', cls: 'ctr', v: (r, i) => i + 1 }, { h: 'Chức năng', f: (r) => `<b>${esc(r[0])}</b>` },
      { h: 'Quy định chính', v: (r) => r[1] }, { h: 'Màn hình', cls: 'nowrap', f: (r) => routeLink(r[2]) },
    ], rows: REQS })}</div>

    ${secTitle('Phi chức năng', 'Yêu cầu chất lượng và hệ thống', 'gt-4')}
    <div class="cards">${QUALITY.map(([ic, t, d], i) => `<div class="card"><span class="chip ${chips[i]}">${icon(ic, 20)}</span><h4>${t}</h4><p>${d}</p></div>`).join('')}</div>
    <div class="table-wrap" style="max-height:none;margin-top:14px">${dataTable({ cols: [{ h: 'Hạng mục', f: (r) => `<b>${r[0]}</b>` }, { h: 'Yêu cầu hệ thống', v: (r) => r[1] }], rows: SYSREQ })}</div>

    ${secTitle('Kiến trúc', 'Kiến trúc 3 lớp', 'gt-5')}
    <p class="lead">Trình duyệt đảm nhiệm giao diện; IIS kết hợp ASP.NET MVC xử lý nghiệp vụ; SQL Server quản lý dữ liệu tập trung. Lớp giao diện chỉ giao tiếp với lớp nghiệp vụ, lớp nghiệp vụ đọc/ghi dữ liệu rồi trả kết quả về giao diện. Có thể cài trên một máy hoặc dùng trong mạng LAN.</p>
    <div class="arch-wrap">
      <div class="layer"><h4>${icon('layout')}Giao diện</h4><small>Trình duyệt Chrome / Edge</small><ul><li>Lập phiếu mua, bán, dịch vụ</li><li>Cập nhật danh mục, kiểm kê</li><li>Tra cứu, báo cáo</li></ul></div>
      <div class="link">⇄</div>
      <div class="layer"><h4>${icon('sliders')}Xử lý nghiệp vụ</h4><small>IIS + ASP.NET MVC</small><ul><li>Kiểm tra dữ liệu và quy định</li><li>Giá bán, tồn kho, dịch vụ</li><li>Phân quyền, báo cáo</li></ul></div>
      <div class="link">⇄</div>
      <div class="layer"><h4>${icon('db')}Dữ liệu</h4><small>SQL Server / SQL Server Express</small><ul><li>Danh mục, chứng từ</li><li>Người dùng, quy định</li><li>Nhật ký thao tác</li></ul></div>
    </div>

    ${secTitle('Dữ liệu', 'Các bảng dữ liệu chính', 'gt-6')}
    <div class="table-wrap" style="max-height:none">${dataTable({ cols: [{ h: 'Bảng', f: (r) => `<code>${esc(r[0])}</code>` }, { h: 'Nội dung lưu trữ', v: (r) => r[1] }], rows: TABLES })}</div>

    ${secTitle('Nhóm thực hiện', 'Thành viên nhóm 17', 'gt-7')}
    <div class="cards">${MEMBERS.map(([id, n]) => `<div class="card" style="display:flex;gap:12px;align-items:center"><span class="avatar">${esc(initials(n))}</span><span><b>${esc(n)}</b><br><small class="hint">MSSV ${id}</small></span></div>`).join('')}</div>
    <p style="margin-top:28px"><a class="btn btn-primary" href="#/${Auth.user ? 'trang-chu' : 'dang-nhap'}">${icon(Auth.user ? 'home' : 'login', 16)}${Auth.user ? 'Về trang tổng quan' : 'Đăng nhập để dùng thử'}</a></p>
  </div>`;
  $$('.toc a[data-to]', v).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); document.getElementById(a.dataset.to)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
};
