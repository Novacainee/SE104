# Quản lý cửa hàng Vàng bạc Đá quý — Nhóm 17 (SE104)

Website giới thiệu hệ thống và bản chạy thử phần mềm quản lý cửa hàng vàng bạc đá quý.

## Chạy

Từ thư mục `website`:

```bash
python -m http.server 8017
```

Mở <http://localhost:8017>. Tài khoản dùng thử hiển thị trên màn hình đăng nhập (Quản lý / Nhân viên).
Dữ liệu lưu trong trình duyệt; khôi phục dữ liệu mẫu tại **Thiết lập quy định → Sao lưu & phục hồi**.
Font Be Vietnam Pro tải từ Google Fonts; khi không có Internet tự dùng Segoe UI.

## Cấu trúc mã

- `js/specs.js` — danh mục màn hình, thực đơn
- `js/screens.js` — các màn hình (giao diện)
- `js/data.js` — `Biz` (xử lý nghiệp vụ) và `DB` (dữ liệu + dữ liệu mẫu)
- `js/ui.js` — hộp thông báo, bảng, định dạng, in, xuất CSV
- `js/docs.js` — trang Giới thiệu hệ thống
- `css/style.css` — giao diện

Báo cáo phần thiết kế giao diện nằm riêng ở `../BaoCao/Nhom17_ThietKeGiaoDien.docx`.
