'use strict';
/* ===== Lớp dữ liệu (mô phỏng CSDL quan hệ trên trình duyệt) + xử lý nghiệp vụ ===== */

const STORE_KEY = 'qlvbdq_nhom17_v1';

function buildSeed() {
  const d = {
    dvt: [
      { MaDVT: 'DVT01', TenDVT: 'Chỉ' },
      { MaDVT: 'DVT02', TenDVT: 'Chiếc' },
      { MaDVT: 'DVT03', TenDVT: 'Carat' },
      { MaDVT: 'DVT04', TenDVT: 'Lượng' },
    ],
    loaisp: [
      { MaLoaiSP: 'LSP01', TenLoaiSP: 'Vàng 24K', MaDVT: 'DVT01', PhanTramLoiNhuan: 0.02 },
      { MaLoaiSP: 'LSP02', TenLoaiSP: 'Vàng 18K', MaDVT: 'DVT02', PhanTramLoiNhuan: 0.05 },
      { MaLoaiSP: 'LSP03', TenLoaiSP: 'Bạc 925', MaDVT: 'DVT02', PhanTramLoiNhuan: 0.1 },
      { MaLoaiSP: 'LSP04', TenLoaiSP: 'Kim cương', MaDVT: 'DVT03', PhanTramLoiNhuan: 0.08 },
      { MaLoaiSP: 'LSP05', TenLoaiSP: 'Đá quý', MaDVT: 'DVT03', PhanTramLoiNhuan: 0.07 },
      { MaLoaiSP: 'LSP06', TenLoaiSP: 'Vàng miếng', MaDVT: 'DVT04', PhanTramLoiNhuan: 0.01 },
    ],
    sanpham: [
      ['SP001', 'Nhẫn trơn vàng 24K', 'LSP01', 7800000],
      ['SP002', 'Dây chuyền vàng 24K', 'LSP01', 7850000],
      ['SP003', 'Nhẫn nữ vàng 18K đính đá', 'LSP02', 6200000],
      ['SP004', 'Bông tai vàng 18K', 'LSP02', 3400000],
      ['SP005', 'Lắc tay bạc 925', 'LSP03', 450000],
      ['SP006', 'Dây chuyền bạc 925', 'LSP03', 380000],
      ['SP007', 'Kim cương tấm 5.4 ly', 'LSP04', 52000000],
      ['SP008', 'Ruby thiên nhiên', 'LSP05', 9500000],
      ['SP009', 'Vàng miếng 9999', 'LSP06', 84000000],
      ['SP010', 'Nhẫn bạc nam khắc tên', 'LSP03', 520000, 'Ngừng kinh doanh'],
      ['SP011', 'Lắc chân vàng 18K', 'LSP02', 2900000],
    ].map(([MaSP, TenSP, MaLoaiSP, DonGiaMua, TinhTrang]) => ({ MaSP, TenSP, MaLoaiSP, DonGiaMua, SoLuongTon: 0, TinhTrang: TinhTrang || 'Đang kinh doanh' })),
    ncc: [
      { MaNCC: 'NCC01', TenNCC: 'Công ty Vàng bạc Sài Gòn Kim', DiaChi: '12 Lê Lợi, Q.1, TP.HCM', SoDienThoai: '02838221234', TinhTrang: 'Đang hợp tác' },
      { MaNCC: 'NCC02', TenNCC: 'Công ty TNHH Trang sức Ánh Kim', DiaChi: '45 Trần Hưng Đạo, Q.5, TP.HCM', SoDienThoai: '02839235678', TinhTrang: 'Đang hợp tác' },
      { MaNCC: 'NCC03', TenNCC: 'DNTN Đá quý Phương Nam', DiaChi: '88 Nguyễn Trãi, TP. Thủ Đức', SoDienThoai: '0908112233', TinhTrang: 'Đang hợp tác' },
      { MaNCC: 'NCC04', TenNCC: 'Xưởng bạc Hưng Thịnh', DiaChi: '7 Lũy Bán Bích, Q. Tân Phú', SoDienThoai: '0913445566', TinhTrang: 'Ngừng hợp tác' },
    ],
    dichvu: [
      { MaDichVu: 'DV01', TenDichVu: 'Cân thử vàng', DonGiaCoBan: 50000, TinhTrang: 'Đang hoạt động' },
      { MaDichVu: 'DV02', TenDichVu: 'Gia công nữ trang', DonGiaCoBan: 300000, TinhTrang: 'Đang hoạt động' },
      { MaDichVu: 'DV03', TenDichVu: 'Làm sạch, đánh bóng', DonGiaCoBan: 100000, TinhTrang: 'Đang hoạt động' },
      { MaDichVu: 'DV04', TenDichVu: 'Khắc chữ laser', DonGiaCoBan: 150000, TinhTrang: 'Đang hoạt động' },
      { MaDichVu: 'DV05', TenDichVu: 'Sửa, hàn nữ trang', DonGiaCoBan: 200000, TinhTrang: 'Đang hoạt động' },
      { MaDichVu: 'DV06', TenDichVu: 'Gắn đá', DonGiaCoBan: 250000, TinhTrang: 'Đang hoạt động' },
      { MaDichVu: 'DV07', TenDichVu: 'Xi mạ vàng trắng', DonGiaCoBan: 180000, TinhTrang: 'Ngừng hoạt động' },
    ],
    nguoidung: [
      { MaNV: 'NV01', TenNV: 'Nguyễn Minh Quân', VaiTro: 'Quản lý', TenDangNhap: 'quanly', MatKhau: '123456', CoQuyenChuyenNguoc: true, TinhTrang: 'Hoạt động' },
      { MaNV: 'NV02', TenNV: 'Trần Thu Hà', VaiTro: 'Nhân viên', TenDangNhap: 'nhanvien', MatKhau: '123456', CoQuyenChuyenNguoc: false, TinhTrang: 'Hoạt động' },
    ],
    thamso: { MaThamSo: 1, TiLeTraTruoc: 0.5 },
    pmh: [], pbh: [], pdv: [], thutien: [], lichsu: [], pkk: [], nhatky: [],
  };

  const sp = (id) => d.sanpham.find((x) => x.MaSP === id);
  const ln = (id) => d.loaisp.find((l) => l.MaLoaiSP === sp(id).MaLoaiSP).PhanTramLoiNhuan;
  const giaBan = (id) => Math.round(sp(id).DonGiaMua * (1 + ln(id)));

  [
    ['PM0001', '2026-10-02', 'NCC01', 'NV01', [['SP001', 30, 7700000], ['SP002', 20, 7800000], ['SP009', 10, 83000000]]],
    ['PM0002', '2026-10-05', 'NCC02', 'NV02', [['SP003', 15, 6100000], ['SP004', 25, 3350000]]],
    ['PM0003', '2026-10-08', 'NCC03', 'NV01', [['SP007', 6, 51000000], ['SP008', 8, 9300000]]],
    ['PM0004', '2026-10-10', 'NCC04', 'NV02', [['SP005', 40, 430000], ['SP006', 40, 360000]]],
    ['PM0005', '2026-11-03', 'NCC01', 'NV01', [['SP001', 20, 7800000], ['SP009', 5, 84000000]]],
    ['PM0006', '2026-11-12', 'NCC02', 'NV02', [['SP003', 10, 6200000]]],
  ].forEach(([SoPhieuMua, NgayLap, MaNCC, MaNV_Lap, lines]) => {
    d.pmh.push({ SoPhieuMua, NgayLap, MaNCC, MaNV_Lap, ct: lines.map(([MaSP, SoLuong, DonGiaMua], i) => ({ SoDong: i + 1, MaSP, SoLuong, DonGiaMua })) });
    lines.forEach(([id, q]) => (sp(id).SoLuongTon += q));
  });

  [
    ['PB0001', '2026-10-06', 'Lê Thị Mai', 'Tiền mặt', [['SP001', 2]]],
    ['PB0002', '2026-10-06', 'Phạm Văn Long', 'Chuyển khoản', [['SP004', 1], ['SP005', 2]]],
    ['PB0003', '2026-10-12', 'Khách lẻ', 'Tiền mặt', [['SP006', 3]]],
    ['PB0004', '2026-10-15', 'Võ Thanh Tùng', 'Chuyển khoản', [['SP009', 2]]],
    ['PB0005', '2026-10-21', 'Đặng Ngọc Lan', 'Chuyển khoản', [['SP007', 1]]],
    ['PB0006', '2026-10-28', 'Khách lẻ', 'Tiền mặt', [['SP002', 1]]],
    ['PB0007', '2026-11-02', 'Ngô Bảo Châu', 'Chuyển khoản', [['SP003', 2]]],
    ['PB0008', '2026-11-05', 'Khách lẻ', 'Tiền mặt', [['SP001', 3], ['SP005', 1]]],
    ['PB0009', '2026-11-05', 'Hồ Minh Khang', 'Chuyển khoản', [['SP009', 1]]],
    ['PB0010', '2026-11-10', 'Trịnh Mỹ Duyên', 'Tiền mặt', [['SP008', 1]]],
    ['PB0011', '2026-11-14', 'Khách lẻ', 'Tiền mặt', [['SP006', 2], ['SP005', 1]]],
    ['PB0012', '2026-11-18', 'Lý Gia Hân', 'Chuyển khoản', [['SP004', 2]]],
    ['PB0013', '2026-11-19', 'Khách lẻ', 'Tiền mặt', [['SP007', 2]]],
  ].forEach(([SoPhieuBan, NgayLap, TenKhachHang, PhuongThucThanhToan, lines], k) => {
    const ct = lines.map(([MaSP, SoLuong], i) => ({ SoDong: i + 1, MaSP, SoLuong, DonGiaBan: giaBan(MaSP) }));
    const TongTien = ct.reduce((s, x) => s + x.SoLuong * x.DonGiaBan, 0);
    const SoTienNhan = PhuongThucThanhToan === 'Tiền mặt' ? Math.ceil(TongTien / 500000) * 500000 : TongTien;
    d.pbh.push({ SoPhieuBan, NgayLap, TenKhachHang, MaNV_Lap: k % 2 ? 'NV01' : 'NV02', PhuongThucThanhToan, TongTien, SoTienNhan, ct });
    lines.forEach(([id, q]) => (sp(id).SoLuongTon -= q));
  });

  const dvGia = (id) => d.dichvu.find((x) => x.MaDichVu === id).DonGiaCoBan;
  const L = (SoDong, MaDichVu, SoLuong, ChiPhiRieng, TraTruoc, NgayGiaoDuKien, TinhTrang, GhiChu = '') =>
    ({ SoDong, MaDichVu, DonGiaDichVu: dvGia(MaDichVu), ChiPhiRieng, SoLuong, TraTruoc, NgayGiaoDuKien, TinhTrang, GhiChu });
  d.pdv.push(
    { SoPhieuDV: 'DV0001', NgayLap: '2026-10-09', TenKhachHang: 'Trần Thị Bích', SoDienThoai: '0909123456', MaNV_Lap: 'NV02', TiLeTraTruocApDung: 0.5,
      ct: [L(1, 'DV02', 1, 500000, 400000, '2026-10-16', 'Đã giao', 'Nhẫn cưới đôi'), L(2, 'DV04', 1, 0, 150000, '2026-10-16', 'Đã giao')] },
    { SoPhieuDV: 'DV0002', NgayLap: '2026-11-04', TenKhachHang: 'Nguyễn Hoàng Nam', SoDienThoai: '0912345678', MaNV_Lap: 'NV01', TiLeTraTruocApDung: 0.5,
      ct: [L(1, 'DV01', 3, 0, 150000, '2026-11-04', 'Đã giao'), L(2, 'DV05', 1, 100000, 150000, '2026-11-11', 'Chưa giao', 'Hàn lại khóa dây chuyền')] },
    { SoPhieuDV: 'DV0003', NgayLap: '2026-11-15', TenKhachHang: 'Phan Thùy Linh', SoDienThoai: '0987654321', MaNV_Lap: 'NV02', TiLeTraTruocApDung: 0.5,
      ct: [L(1, 'DV06', 2, 50000, 300000, '2026-11-25', 'Chưa giao'), L(2, 'DV03', 1, 0, 50000, '2026-11-22', 'Chưa giao')] },
    { SoPhieuDV: 'DV0004', NgayLap: '2026-11-19', TenKhachHang: 'Khách lẻ', SoDienThoai: '0901112233', MaNV_Lap: 'NV02', TiLeTraTruocApDung: 0.5,
      ct: [L(1, 'DV03', 2, 0, 200000, '2026-11-21', 'Chưa giao')] },
  );
  const T = (SoPhieuDV, NgayThu, SoTienThu, LoaiThu, HinhThucThanhToan, MaNV_Thu, SoDong = null) =>
    d.thutien.push({ MaPhieuThuDV: 'TT' + String(d.thutien.length + 1).padStart(4, '0'), SoPhieuDV, NgayThu, SoTienThu, LoaiThu, HinhThucThanhToan, MaNV_Thu, SoDong, GhiChu: '' });
  T('DV0001', '2026-10-09', 550000, 'Trả trước', 'Tiền mặt', 'NV02');
  T('DV0001', '2026-10-16', 400000, 'Thu còn lại', 'Tiền mặt', 'NV02', 1);
  T('DV0002', '2026-11-04', 300000, 'Trả trước', 'Chuyển khoản', 'NV01');
  T('DV0003', '2026-11-15', 350000, 'Trả trước', 'Tiền mặt', 'NV02');
  T('DV0004', '2026-11-19', 200000, 'Trả trước', 'Tiền mặt', 'NV02');
  const H = (SoPhieuDV, SoDong, MaNV, ThoiDiemCapNhat, TinhTrangCu, TinhTrangMoi, LyDo = '') =>
    d.lichsu.push({ MaLichSu: d.lichsu.length + 1, SoPhieuDV, SoDong, MaNV, ThoiDiemCapNhat, TinhTrangCu, TinhTrangMoi, LyDo });
  H('DV0001', 1, 'NV02', '2026-10-16T10:20:00', 'Chưa giao', 'Đã giao');
  H('DV0001', 2, 'NV02', '2026-10-16T10:21:00', 'Chưa giao', 'Đã giao');
  H('DV0002', 1, 'NV01', '2026-11-04T15:05:00', 'Chưa giao', 'Đã giao');

  d.pkk.push({
    SoPhieuKK: 'KK0001', NgayKiemKe: '2026-10-31', MaNV_KiemKe: 'NV02', TrangThaiXacNhan: 'Đã xác nhận', MaNV_XacNhan: 'NV01', NgayXacNhan: '2026-10-31T18:00:00', GhiChu: 'Kiểm kê cuối tháng 10',
    ct: [
      { MaSP: 'SP001', TonHeThong: 28, TonThucTe: 28, LyDoChenhLech: '' },
      { MaSP: 'SP005', TonHeThong: 38, TonThucTe: 37, LyDoChenhLech: 'Hao hụt khi trưng bày, đã lập biên bản' },
      { MaSP: 'SP006', TonHeThong: 37, TonThucTe: 37, LyDoChenhLech: '' },
    ],
  });
  d.nhatky.push({ MaNhatKy: 1, LoaiQuyDinh: 'Tỷ lệ trả trước', MaDoiTuong: 'THAMSO:1', GiaTriCu: '', GiaTriMoi: '50%', ThoiDiemCapNhat: '2026-10-01T08:00:00', MaNV_CapNhat: 'NV01', GhiChu: 'Thiết lập ban đầu' });
  return d;
}

const DB = {
  d: null,
  load() {
    let raw = null;
    try { raw = localStorage.getItem(STORE_KEY); } catch { /* bộ nhớ trình duyệt bị chặn */ }
    try { this.d = raw ? JSON.parse(raw) : buildSeed(); } catch { this.d = buildSeed(); }
    if (!raw) this.save();
  },
  save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(this.d)); } catch { /* bỏ qua */ } },
  reset() { this.d = buildSeed(); this.save(); },
};

/* ===== Xử lý nghiệp vụ (Business layer) ===== */
const Biz = {
  loai: (id) => DB.d.loaisp.find((x) => x.MaLoaiSP === id),
  dvtName: (id) => DB.d.dvt.find((x) => x.MaDVT === id)?.TenDVT || '',
  sp: (id) => DB.d.sanpham.find((x) => x.MaSP === id),
  ncc: (id) => DB.d.ncc.find((x) => x.MaNCC === id),
  dv: (id) => DB.d.dichvu.find((x) => x.MaDichVu === id),
  nv: (id) => DB.d.nguoidung.find((x) => x.MaNV === id),
  nvName: (id) => Biz.nv(id)?.TenNV || id || '',
  spInfo(sp) {
    const l = sp && Biz.loai(sp.MaLoaiSP);
    return { loai: l?.TenLoaiSP || '', dvt: Biz.dvtName(l?.MaDVT), ln: l?.PhanTramLoiNhuan || 0 };
  },
  /** QĐ5: Đơn giá bán = Đơn giá mua + Đơn giá mua × % lợi nhuận */
  giaBan(sp) { return Math.round(sp.DonGiaMua * (1 + Biz.spInfo(sp).ln)); },
  pmhTong: (p) => sum(p.ct, (x) => x.SoLuong * x.DonGiaMua),
  /** QĐ6, QĐ10 */
  pdvLine(c) { const dg = c.DonGiaDichVu + (c.ChiPhiRieng || 0); const tt = dg * c.SoLuong; return { donGiaTinh: dg, thanhTien: tt, conLai: tt - c.TraTruoc }; },
  pdvCalc(p) {
    const lines = p.ct.map((c) => ({ ...c, ...Biz.pdvLine(c) }));
    const tong = sum(lines, (x) => x.thanhTien);
    const traTruoc = sum(lines, (x) => x.TraTruoc);
    const daThu = sum(DB.d.thutien.filter((t) => t.SoPhieuDV === p.SoPhieuDV), (t) => t.SoTienThu);
    const done = p.ct.length > 0 && p.ct.every((c) => c.TinhTrang === 'Đã giao');
    return { lines, tong, traTruoc, conLai: tong - traTruoc, daThu, chuaThu: tong - daThu, tinhTrang: done ? 'Hoàn thành' : 'Chưa hoàn thành' };
  },
  /** Số tiền còn phải thu của một dòng dịch vụ khi giao cho khách */
  lineDue(p, c) {
    const paidLater = sum(DB.d.thutien.filter((t) => t.SoPhieuDV === p.SoPhieuDV && t.SoDong === c.SoDong), (t) => t.SoTienThu);
    return Math.max(0, Biz.pdvLine(c).conLai - paidLater);
  },
  spUsed: (id) => DB.d.pmh.some((p) => p.ct.some((c) => c.MaSP === id)) || DB.d.pbh.some((p) => p.ct.some((c) => c.MaSP === id)) || DB.d.pkk.some((p) => p.ct.some((c) => c.MaSP === id)),
  nccUsed: (id) => DB.d.pmh.some((p) => p.MaNCC === id),
  dvUsed: (id) => DB.d.pdv.some((p) => p.ct.some((c) => c.MaDichVu === id)),
  dvtUsed: (id) => DB.d.loaisp.some((l) => l.MaDVT === id),
  loaiUsed: (id) => DB.d.sanpham.some((s) => s.MaLoaiSP === id),
  canReverse: (u) => !!u && (u.VaiTro === 'Quản lý' || u.CoQuyenChuyenNguoc),
  nextCode(prefix, list, key, width = 4) {
    const max = list.reduce((m, x) => { const n = parseInt(String(x[key]).replace(prefix, ''), 10); return isNaN(n) ? m : Math.max(m, n); }, 0);
    return prefix + String(max + 1).padStart(width, '0');
  },
  log(LoaiQuyDinh, MaDoiTuong, GiaTriCu, GiaTriMoi, GhiChu = '') {
    const nk = DB.d.nhatky;
    nk.push({ MaNhatKy: (nk.reduce((m, x) => Math.max(m, x.MaNhatKy), 0) + 1), LoaiQuyDinh, MaDoiTuong, GiaTriCu: String(GiaTriCu ?? ''), GiaTriMoi: String(GiaTriMoi), ThoiDiemCapNhat: nowISO(), MaNV_CapNhat: Auth.user?.MaNV || '', GhiChu });
  },
  /** QĐ13: tồn đầu/mua/bán/tồn cuối theo tháng */
  tonKhoThang(m, y) {
    const start = `${y}-${String(m).padStart(2, '0')}-01`;
    const end = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, '0')}-01`;
    const rows = DB.d.sanpham.map((s) => {
      let truoc = 0, mua = 0, ban = 0;
      DB.d.pmh.forEach((p) => p.ct.forEach((c) => { if (c.MaSP !== s.MaSP) return; if (p.NgayLap < start) truoc += c.SoLuong; else if (p.NgayLap < end) mua += c.SoLuong; }));
      DB.d.pbh.forEach((p) => p.ct.forEach((c) => { if (c.MaSP !== s.MaSP) return; if (p.NgayLap < start) truoc -= c.SoLuong; else if (p.NgayLap < end) ban += c.SoLuong; }));
      return { sp: s, tonDau: truoc, mua, ban, tonCuoi: truoc + mua - ban, dvt: Biz.spInfo(s).dvt };
    });
    return rows.filter((r) => r.tonDau || r.mua || r.ban || r.tonCuoi);
  },
  /** QĐ14: doanh thu bán hàng & dịch vụ theo ngày */
  doanhThuThang(m, y) {
    const pre = `${y}-${String(m).padStart(2, '0')}`;
    const group = (items, dateKey, amt) => {
      const map = {};
      items.filter((x) => x[dateKey].startsWith(pre)).forEach((x) => { const k = x[dateKey].slice(0, 10); (map[k] ||= { ngay: k, soGD: 0, doanhThu: 0 }); map[k].soGD++; map[k].doanhThu += amt(x); });
      const rows = Object.values(map).sort((a, b) => a.ngay.localeCompare(b.ngay));
      const tong = sum(rows, (r) => r.doanhThu);
      rows.forEach((r) => (r.tiLe = tong ? r.doanhThu / tong : 0));
      return { rows, tong };
    };
    const ban = group(DB.d.pbh, 'NgayLap', (p) => p.TongTien);
    const dv = group(DB.d.thutien, 'NgayThu', (t) => t.SoTienThu);
    return { ban, dv, tong: ban.tong + dv.tong };
  },
};

/* ===== Phiên đăng nhập ===== */
const Auth = {
  get user() { let id = null; try { id = sessionStorage.getItem('qlvbdq_user'); } catch { /* */ } return id ? Biz.nv(id) || null : null; },
  login(u) { try { sessionStorage.setItem('qlvbdq_user', u.MaNV); } catch { /* */ } },
  logout() { try { sessionStorage.removeItem('qlvbdq_user'); } catch { /* */ } },
  isManager() { return this.user?.VaiTro === 'Quản lý'; },
};
