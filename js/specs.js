'use strict';
/* ===== Danh mục màn hình: thực đơn, tiêu đề, mô tả ngắn =====
   (Mã màn hình chỉ dùng nội bộ, không hiển thị. Đặc tả chi tiết nằm trong báo cáo Chương 7.) */

const SCREENS = [
  { code: 'MH01', route: 'dang-nhap', name: 'Đăng nhập', menu: 'Đăng nhập', icon: 'login', group: 'Hệ thống' },
  { code: 'MH02', route: 'trang-chu', name: 'Tổng quan', menu: 'Tổng quan', icon: 'home', group: 'Hệ thống', key: 'Alt+H', desc: 'Tình hình hoạt động của cửa hàng.' },
  { code: 'MH03', route: 'san-pham', name: 'Sản phẩm', menu: 'Sản phẩm', icon: 'box', group: 'Danh mục', desc: 'Quản lý thông tin, giá mua và tình trạng kinh doanh của sản phẩm.' },
  { code: 'MH04', route: 'nha-cung-cap', name: 'Nhà cung cấp', menu: 'Nhà cung cấp', icon: 'truck', group: 'Danh mục', desc: 'Quản lý thông tin liên hệ và tình trạng hợp tác của nhà cung cấp.' },
  { code: 'MH05', route: 'dich-vu', name: 'Dịch vụ', menu: 'Dịch vụ', icon: 'tool', group: 'Danh mục', desc: 'Quản lý danh mục dịch vụ và đơn giá cơ bản.' },
  { code: 'MH06', route: 'phieu-mua', name: 'Lập phiếu mua hàng', menu: 'Mua hàng', icon: 'inbox', group: 'Nghiệp vụ', key: 'Alt+M', desc: 'Nhập hàng từ nhà cung cấp và cập nhật tồn kho.' },
  { code: 'MH07', route: 'phieu-ban', name: 'Lập phiếu bán hàng', menu: 'Bán hàng', icon: 'cart', group: 'Nghiệp vụ', key: 'Alt+B', desc: 'Bán hàng cho khách, tính tiền và trừ tồn kho.' },
  { code: 'MH08', route: 'phieu-dich-vu', name: 'Lập phiếu dịch vụ', menu: 'Tiếp nhận dịch vụ', icon: 'file', group: 'Nghiệp vụ', key: 'Alt+D', desc: 'Tiếp nhận yêu cầu dịch vụ và tiền khách trả trước.' },
  { code: 'MH13', route: 'tinh-trang-dv', name: 'Tình trạng dịch vụ', menu: 'Giao dịch vụ', icon: 'checksq', group: 'Nghiệp vụ', key: 'Alt+G', desc: 'Theo dõi, bàn giao dịch vụ cho khách và thu phần tiền còn lại.' },
  { code: 'MH14', route: 'kiem-ke', name: 'Kiểm kê kho', menu: 'Kiểm kê kho', icon: 'clipboard', group: 'Nghiệp vụ', key: 'Alt+K', desc: 'Đối chiếu số lượng thực tế với tồn kho trên hệ thống.' },
  { code: 'MH09', route: 'tc-ton-kho', name: 'Tra cứu tồn kho', menu: 'Tồn kho', icon: 'search', group: 'Tra cứu', key: 'Alt+T', desc: 'Tra cứu sản phẩm và số lượng tồn hiện tại.' },
  { code: 'MH10', route: 'tc-phieu-mua', name: 'Tra cứu phiếu mua hàng', menu: 'Phiếu mua hàng', icon: 'search', group: 'Tra cứu', desc: 'Tìm phiếu mua theo ngày, nhà cung cấp hoặc số tiền.' },
  { code: 'MH11', route: 'tc-phieu-ban', name: 'Tra cứu phiếu bán hàng', menu: 'Phiếu bán hàng', icon: 'search', group: 'Tra cứu', desc: 'Tìm phiếu bán theo ngày, khách hàng hoặc phương thức thanh toán.' },
  { code: 'MH12', route: 'tc-phieu-dv', name: 'Tra cứu phiếu dịch vụ', menu: 'Phiếu dịch vụ', icon: 'search', group: 'Tra cứu', desc: 'Tìm phiếu dịch vụ và xem tình trạng hoàn thành.' },
  { code: 'MH15', route: 'bc-ton-kho', name: 'Báo cáo tồn kho', menu: 'Báo cáo tồn kho', icon: 'bar', group: 'Báo cáo', desc: 'Tồn đầu, nhập, xuất và tồn cuối của từng sản phẩm theo tháng.' },
  { code: 'MH16', route: 'bc-doanh-thu', name: 'Báo cáo doanh thu', menu: 'Báo cáo doanh thu', icon: 'trend', group: 'Báo cáo', key: 'Alt+R', desc: 'Doanh thu bán hàng và dịch vụ theo ngày trong tháng.' },
  { code: 'MH17', route: 'quy-dinh', name: 'Thiết lập quy định', menu: 'Thiết lập quy định', icon: 'sliders', group: 'Hệ thống', manager: true, desc: 'Đơn vị tính, loại sản phẩm, đơn giá dịch vụ, tỷ lệ trả trước và sao lưu dữ liệu.' },
];
const SPEC = Object.fromEntries(SCREENS.map((s) => [s.code, s]));
const ROUTE = Object.fromEntries(SCREENS.map((s) => [s.route, s]));

const DOC_PAGES = {
  'gioi-thieu': { name: 'Giới thiệu hệ thống', menu: 'Giới thiệu hệ thống', icon: 'info', group: 'Hệ thống' },
};

/* Thực đơn — phân nhóm theo chức năng */
const MENU = [
  { g: 'Tổng quan', items: ['trang-chu'] },
  { g: 'Nghiệp vụ', items: ['phieu-ban', 'phieu-mua', 'phieu-dich-vu', 'tinh-trang-dv', 'kiem-ke'] },
  { g: 'Tra cứu', items: ['tc-ton-kho', 'tc-phieu-ban', 'tc-phieu-mua', 'tc-phieu-dv'] },
  { g: 'Báo cáo', items: ['bc-doanh-thu', 'bc-ton-kho'] },
  { g: 'Danh mục', items: ['san-pham', 'nha-cung-cap', 'dich-vu'] },
  { g: 'Hệ thống', items: ['quy-dinh', 'gioi-thieu'] },
];
