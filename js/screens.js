'use strict';
/* ===== Các màn hình của phần mềm (Presentation layer) =====
   Bố cục mỗi màn hình: vùng nhập liệu → các nút xử lý → thông tin kết quả. */

const R = {};

/* ---------- Khung màn hình dùng chung ---------- */
function head(code, actions = '') {
  const s = SPEC[code];
  return `<div class="page-head"><div><h1>${esc(s.name)}</h1>${s.desc ? `<p>${esc(s.desc)}</p>` : ''}</div>${actions ? `<div class="head-actions">${actions}</div>` : ''}</div>`;
}
const ptitle = (n, t, right = '') => `<h2 class="panel-title">${t}${right ? `<span class="right">${right}</span>` : ''}</h2>`;
const btn = (id, label, ic, cls = '') => `<button type="button" class="btn ${cls}" id="${id}">${ic ? icon(ic, 16) : ''}${label}</button>`;
const actionsBar = (html) => `<div class="actions">${html}</div>`;
const out = (id, cls = '') => `<div class="out ${cls}" id="${id}">—</div>`;
function onRow(container, fn) {
  container.addEventListener('click', (e) => {
    if (e.target.closest('button,input,select,a,textarea,label')) return;
    const tr = e.target.closest('tr[data-k]');
    if (tr) fn(tr.dataset.k, tr);
  });
  container.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('tr[data-k]')) { e.preventDefault(); fn(e.target.dataset.k, e.target); }
  });
}
const rowAttr = (key, selected) => (r) => `class="clickable ${selected && selected(r) ? 'selected' : ''}" data-k="${esc(r[key])}" tabindex="0"`;
function yearOptions() {
  const ys = new Set([new Date().getFullYear()]);
  [...DB.d.pmh, ...DB.d.pbh].forEach((p) => ys.add(+p.NgayLap.slice(0, 4)));
  DB.d.thutien.forEach((t) => ys.add(+t.NgayThu.slice(0, 4)));
  return [...ys].sort().map((y) => [y, y]);
}
const monthOptions = () => Array.from({ length: 12 }, (_, i) => [i + 1, `Tháng ${i + 1}`]);
function dueBadge(iso, done) {
  if (done) return '';
  const diff = Math.round((new Date(iso) - new Date(todayISO())) / 86400000);
  if (diff < 0) return badge(`Quá hạn ${-diff} ngày`, 'danger');
  if (diff === 0) return badge('Hôm nay', 'warn');
  if (diff <= 2) return badge(`Còn ${diff} ngày`, 'gold');
  return '';
}

/* =========================================================
   Đăng nhập
   ========================================================= */
R['dang-nhap'] = (v) => {
  v.innerHTML = `<div class="login-wrap">
    <section class="login-art">
      <div class="brand"><span class="logo">${icon('gem', 24)}</span><span><b>Vàng Bạc Đá Quý</b><small>Hệ thống quản lý cửa hàng</small></span></div>
      <div>
        <h2>Quản lý cửa hàng <span>vàng bạc đá quý</span> gọn gàng và chính xác</h2>
        <p>Bán hàng, nhập hàng, dịch vụ gia công, tồn kho và báo cáo doanh thu — tất cả trên một hệ thống.</p>
        <ul>
          <li>${icon('check', 18)}Tự tính giá bán theo tỷ lệ lợi nhuận từng loại</li>
          <li>${icon('check', 18)}Theo dõi dịch vụ, tiền trả trước và ngày giao</li>
          <li>${icon('check', 18)}Báo cáo tồn kho, doanh thu theo tháng</li>
        </ul>
      </div>
      <div class="foot">Đồ án SE104 · Nhóm 17 · Trường ĐH Công nghệ Thông tin – ĐHQG TP.HCM</div>
    </section>
    <section class="login-form"><div class="login-card">
      <h1>Đăng nhập</h1>
      <p class="lead">Chào mừng trở lại. Vui lòng nhập tài khoản để tiếp tục.</p>
      <form id="frmLogin" novalidate>
        ${field({ id: 'txtTenDangNhap', label: 'Tên đăng nhập', html: '<input id="txtTenDangNhap" autocomplete="username">' })}
        ${field({ id: 'txtMatKhau', label: 'Mật khẩu', html: '<input id="txtMatKhau" type="password" autocomplete="current-password">' })}
        <div class="login-err" id="lblThongBao" role="alert"></div>
        <button class="btn btn-primary btn-block" id="btnDangNhap" type="submit">Đăng nhập</button>
      </form>
      <div class="demo-acc">Tài khoản dùng thử: <code>quanly</code> (Quản lý) hoặc <code>nhanvien</code> (Nhân viên), mật khẩu <code>123456</code></div>
      <div class="login-links" id="lnkGioiThieu"><a href="#/gioi-thieu">Tìm hiểu về hệ thống</a></div>
    </div></section>
  </div>`;
  $('#txtTenDangNhap').focus();
  $('#frmLogin').addEventListener('submit', (e) => {
    e.preventDefault(); clearErrs(v);
    const u = val('txtTenDangNhap'), p = $('#txtMatKhau').value;
    const msg = $('#lblThongBao');
    if (!u || !p) {
      if (!u) setErr('txtTenDangNhap', 'Chưa nhập tên đăng nhập.');
      if (!p) setErr('txtMatKhau', 'Chưa nhập mật khẩu.');
      msg.textContent = ''; (u ? $('#txtMatKhau') : $('#txtTenDangNhap')).focus(); return;
    }
    const acc = DB.d.nguoidung.find((x) => x.TenDangNhap === u && x.MatKhau === p);
    if (!acc) { msg.textContent = 'Tên đăng nhập hoặc mật khẩu không đúng.'; $('#txtMatKhau').select(); return; }
    if (acc.TinhTrang !== 'Hoạt động') { msg.textContent = 'Tài khoản đã bị khóa. Vui lòng liên hệ quản lý.'; return; }
    Auth.login(acc);
    UI.toast(`Xin chào ${acc.TenNV}`, 'info');
    location.hash = '#/trang-chu';
  });
};

/* =========================================================
   Tổng quan (màn hình chính)
   ========================================================= */
R['trang-chu'] = (v) => {
  const u = Auth.user, t = todayISO(), mo = t.slice(0, 7);
  const dt = (pred) => sum(DB.d.pbh.filter((p) => pred(p.NgayLap)), (p) => p.TongTien) + sum(DB.d.thutien.filter((x) => pred(x.NgayThu)), (x) => x.SoTienThu);
  const pdvOpen = DB.d.pdv.filter((p) => Biz.pdvCalc(p).tinhTrang !== 'Hoàn thành');
  const low = DB.d.sanpham.filter((s) => s.TinhTrang === 'Đang kinh doanh' && s.SoLuongTon <= 3);
  const due = DB.d.pdv.flatMap((p) => p.ct.filter((c) => c.TinhTrang === 'Chưa giao').map((c) => ({ p, c, k: p.SoPhieuDV })))
    .sort((a, b) => a.c.NgayGiaoDuKien.localeCompare(b.c.NgayGiaoDuKien)).slice(0, 6);
  const recent = [
    ...DB.d.pbh.map((p) => ({ kind: 'pbh', loai: 'Bán hàng', so: p.SoPhieuBan, ngay: p.NgayLap, doiTac: p.TenKhachHang, gt: p.TongTien })),
    ...DB.d.pmh.map((p) => ({ kind: 'pmh', loai: 'Mua hàng', so: p.SoPhieuMua, ngay: p.NgayLap, doiTac: Biz.ncc(p.MaNCC)?.TenNCC, gt: Biz.pmhTong(p) })),
    ...DB.d.pdv.map((p) => ({ kind: 'pdv', loai: 'Dịch vụ', so: p.SoPhieuDV, ngay: p.NgayLap, doiTac: p.TenKhachHang, gt: Biz.pdvCalc(p).tong })),
  ].sort((a, b) => b.ngay.localeCompare(a.ngay) || b.so.localeCompare(a.so)).slice(0, 6);
  const hour = new Date().getHours();
  const greet = hour < 11 ? 'Chào buổi sáng' : hour < 14 ? 'Chào buổi trưa' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  const kpi = (href, chip, ic, k, id, v, s, attn = false) => `<a class="kpi ${attn ? 'attn' : ''}" href="${href}"><span class="chip ${chip}">${icon(ic, 20)}</span><span><div class="k">${k}</div><div class="v" id="${id}">${v}</div><div class="s">${s}</div></span></a>`;

  v.innerHTML = `<div class="screen">
    <section class="welcome">
      <h1>${greet}, ${esc(u.TenNV.split(' ').slice(-1)[0])}!</h1>
      <p>Hôm nay là ${fmt.date(t)}. Bạn muốn bắt đầu với công việc nào?</p>
      <div class="quick" id="tileChucNang">
        <a class="gold" href="#/phieu-ban">${icon('cart', 17)}Bán hàng</a>
        <a href="#/phieu-mua">${icon('inbox', 17)}Mua hàng</a>
        <a href="#/phieu-dich-vu">${icon('file', 17)}Tiếp nhận dịch vụ</a>
        <a href="#/tc-ton-kho">${icon('search', 17)}Tra cứu tồn kho</a>
      </div>
    </section>
    <div class="kpis">
      ${kpi('#/bc-doanh-thu', 'blue', 'trend', 'Doanh thu hôm nay', 'lblDoanhThuHomNay', fmt.money(dt((d) => d === t)), 'Bán hàng và dịch vụ')}
      ${kpi('#/bc-doanh-thu', 'teal', 'calendar', `Doanh thu tháng ${+t.slice(5, 7)}`, 'lblDoanhThuThang', fmt.money(dt((d) => d.startsWith(mo))), 'Tính đến hôm nay')}
      ${kpi('#/tinh-trang-dv', 'gold', 'tool', 'Dịch vụ đang xử lý', 'lblPhieuDVChuaHT', `${pdvOpen.length} phiếu`, `${sum(pdvOpen, (p) => p.ct.filter((c) => c.TinhTrang === 'Chưa giao').length)} hạng mục chưa giao`)}
      ${kpi('#/tc-ton-kho', 'warn', 'alert', 'Sắp hết hàng', 'lblSapHetHang', `${low.length} sản phẩm`, low.length ? esc(low.map((s) => s.TenSP).slice(0, 2).join(', ')) : 'Tồn kho ổn định', low.length > 0)}
    </div>
    <div class="grid-2">
      <section class="panel">${ptitle(0, 'Dịch vụ cần giao', `<a href="#/tinh-trang-dv">Xem tất cả</a>`)}
        <div class="table-wrap flat" id="dgvDichVuCanGiao">${dataTable({
          cols: [
            { h: 'Khách hàng', f: (r) => `<b>${esc(r.p.TenKhachHang)}</b><br><small class="hint">${esc(r.p.SoPhieuDV)}</small>` },
            { h: 'Dịch vụ', v: (r) => Biz.dv(r.c.MaDichVu)?.TenDichVu },
            { h: 'Ngày giao', f: (r) => `<span class="nowrap">${fmt.date(r.c.NgayGiaoDuKien)}</span><br>${dueBadge(r.c.NgayGiaoDuKien)}` },
          ], rows: due, empty: 'Không có dịch vụ nào đang chờ giao.', rowAttr: rowAttr('k'),
        })}</div></section>
      <section class="panel">${ptitle(0, 'Giao dịch gần đây', `<a href="#/tc-phieu-ban">Xem tất cả</a>`)}
        <div class="table-wrap flat" id="dgvGanDay">${dataTable({
          cols: [
            { h: 'Giao dịch', f: (r) => `<b>${esc(r.doiTac)}</b><br><small class="hint">${esc(r.so)} · ${fmt.date(r.ngay)}</small>` },
            { h: 'Loại', f: (r) => badge(r.loai, r.kind === 'pmh' ? 'off' : r.kind === 'pbh' ? 'info' : 'ok') },
            { h: 'Giá trị', cls: 'num', v: (r) => fmt.money(r.gt) },
          ], rows: recent, rowAttr: (r) => `class="clickable" data-k="${r.kind}|${r.so}" tabindex="0"`,
        })}</div></section>
    </div></div>`;
  onRow($('#dgvDichVuCanGiao'), (k) => (location.hash = '#/tinh-trang-dv/' + k));
  onRow($('#dgvGanDay'), (k) => { const [kind, so] = k.split('|'); showPhieu(kind, so); });
};

/* =========================================================
   Màn hình cập nhật danh sách dùng chung (MH03, MH04, MH05)
   ========================================================= */
function crudScreen(v, cfg) {
  let cur = null;
  const isUsed = (r) => !!r && cfg.isUsed(r);
  const fieldHtml = (f) => {
    let html;
    if (f.type === 'select') html = `<select id="${f.id}">${options(f.options())}</select>`;
    else if (f.type === 'money') html = `<input id="${f.id}" class="money" inputmode="numeric" autocomplete="off">`;
    else if (f.type === 'label') html = out(f.id, `${f.accent ? 'accent' : ''} ${f.numeric ? 'num' : ''}`);
    else html = `<input id="${f.id}" ${f.readonly ? 'readonly tabindex="-1"' : ''} ${f.max ? `maxlength="${f.max}"` : ''} ${f.digits ? 'class="digits" inputmode="numeric"' : ''} autocomplete="off">`;
    return field({ id: f.id, label: f.label, req: f.req, hint: f.hint, html, cls: f.cls });
  };
  v.innerHTML = `<div class="screen">${head(cfg.code)}
    <section class="panel">${ptitle(1, 'Thông tin chi tiết', '<span id="lblCheDo"></span>')}
      <form class="form-grid" id="frm" novalidate>${cfg.fields.map(fieldHtml).join('')}</form>
      <p class="note" id="lblGhiChuXoa"></p>
      ${cfg.note ? `<p class="note">${icon('info', 16)}${cfg.note}</p>` : ''}
    </section>
    ${actionsBar(btn('btnThemMoi', 'Thêm mới', 'plus') + btn('btnLuu', 'Lưu', 'save', 'btn-primary') + btn('btnXoa', 'Xóa', 'trash', 'btn-danger') + btn('btnLamMoi', 'Làm mới', 'refresh') + '')}
    <section class="panel">${ptitle(3, 'Danh sách', '<span id="lblSoDong"></span>')}
      <div class="toolbar">
        <input type="search" id="txtTimKiem" placeholder="Tìm theo mã hoặc tên…" aria-label="Tìm kiếm">
        <select id="cboLocTinhTrang" aria-label="Lọc tình trạng">${options([['', 'Tất cả tình trạng'], ...cfg.statuses.map((s) => [s, s])])}</select>
      </div>
      <div class="table-wrap" id="${cfg.grid}"></div>
    </section></div>`;
  const grid = $('#' + cfg.grid);

  const read = () => {
    const o = {};
    cfg.fields.forEach((f) => { if (f.key) o[f.key] = f.type === 'money' ? getMoney(f.id) : val(f.id); });
    return o;
  };
  const derive = () => { const o = read(); cfg.fields.filter((f) => f.type === 'label').forEach((f) => ($('#' + f.id).innerHTML = f.compute(o))); };
  const renderList = () => {
    const q = val('txtTimKiem').toLowerCase(), st = val('cboLocTinhTrang');
    const all = cfg.list();
    const rows = all.filter((r) => (!st || r.TinhTrang === st) && (!q || cfg.searchText(r).toLowerCase().includes(q)));
    grid.innerHTML = dataTable({ cols: cfg.cols, rows, empty: 'Không có dữ liệu phù hợp.', rowAttr: rowAttr(cfg.key, (r) => cur && r[cfg.key] === cur[cfg.key]) });
    $('#lblSoDong').textContent = `${rows.length} / ${all.length} dòng`;
  };
  const fill = (row, focus = true) => {
    cur = row; clearErrs(v);
    cfg.fields.forEach((f) => {
      if (f.type === 'label' || !f.key) return;
      const value = row ? row[f.key] : (typeof f.def === 'function' ? f.def() : f.def ?? '');
      if (f.type === 'money') setMoney(f.id, value); else $('#' + f.id).value = value ?? '';
    });
    if (!row) $('#' + cfg.fields[0].id).value = cfg.newId();
    derive();
    const used = isUsed(row);
    $('#btnXoa').disabled = !row || used;
    $('#btnXoa').title = used ? 'Đã phát sinh giao dịch — không thể xóa' : '';
    $('#lblCheDo').innerHTML = row ? badge('Đang sửa: ' + row[cfg.key], 'info') : badge('Thêm mới', 'gold');
    $('#lblGhiChuXoa').innerHTML = used ? `${icon('info', 16)}<span>${cfg.usedMsg}</span>` : '';
    $('#lblGhiChuXoa').className = used ? 'note warn' : 'note';
    renderList();
    if (focus) $('#' + cfg.fields.find((f) => !f.readonly && f.type !== 'label').id).focus();
  };
  const save = async () => {
    clearErrs(v);
    const o = read(), isNew = !cur, errs = [];
    cfg.fields.forEach((f) => {
      if (!f.key || f.readonly) return;
      const x = o[f.key];
      const empty = x === '' || x == null || (typeof x === 'number' && isNaN(x));
      if (f.req && empty) errs.push({ id: f.id, msg: `${f.label.replace(/ \(.*\)$/, '')} không được để trống.` });
      else if (f.type === 'money' && !empty && f.min != null && x < f.min) errs.push({ id: f.id, msg: `${f.label.replace(/ \(.*\)$/, '')} phải lớn hơn 0.` });
      if (typeof x === 'string') o[f.key] = x.replace(/\s+/g, ' ');
    });
    if (!errs.length && cfg.validate) errs.push(...cfg.validate(o, cur));
    if (await reportErrors(errs)) return;
    if (isNew) {
      const obj = { ...(cfg.defaults || {}), ...o };
      cfg.list().push(obj); cfg.afterSave?.(obj, null);
      DB.save(); UI.toast(`Đã thêm ${cfg.entity} ${obj[cfg.key]}.`); fill(obj, false);
    } else {
      const old = { ...cur }; Object.assign(cur, o); cfg.afterSave?.(cur, old);
      DB.save(); UI.toast(`Đã lưu thay đổi ${cfg.entity} ${cur[cfg.key]}.`); fill(cur, false);
    }
  };
  const del = async () => {
    if (!cur) return;
    if (isUsed(cur)) { UI.alert({ type: 'error', title: 'Không thể xóa', message: cfg.usedMsg }); return; }
    const ok = await UI.confirm({ type: 'warning', title: `Xóa ${cfg.entity}?`, message: `Bạn có chắc muốn xóa <b>${esc(cur[cfg.key])} – ${esc(cfg.label(cur))}</b>?<br>Thao tác này không thể hoàn tác.`, ok: 'Xóa', danger: true });
    if (!ok) return;
    const list = cfg.list(); list.splice(list.indexOf(cur), 1);
    DB.save(); UI.toast(`Đã xóa ${cfg.entity} ${cur[cfg.key]}.`); fill(null);
  };

  $('#frm').addEventListener('input', derive);
  $('#frm').addEventListener('change', derive);
  $('#frm').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); $('#btnLuu').click(); } });
  $('#btnThemMoi').onclick = () => fill(null);
  $('#btnLuu').onclick = guard(save);
  $('#btnXoa').onclick = guard(del);
  $('#btnLamMoi').onclick = () => { $('#txtTimKiem').value = ''; $('#cboLocTinhTrang').value = ''; fill(null); };
  $('#txtTimKiem').addEventListener('input', renderList);
  $('#cboLocTinhTrang').addEventListener('change', renderList);
  onRow(grid, (k) => fill(cfg.list().find((r) => String(r[cfg.key]) === k)));
  fill(null);
}

/* ---------- MH03 — Danh sách sản phẩm (BM1 – QĐ1) ---------- */
R['san-pham'] = (v) => crudScreen(v, {
  code: 'MH03', entity: 'sản phẩm', key: 'MaSP', grid: 'dgvSanPham',
  list: () => DB.d.sanpham, newId: () => Biz.nextCode('SP', DB.d.sanpham, 'MaSP', 3),
  statuses: ['Đang kinh doanh', 'Ngừng kinh doanh'], defaults: { SoLuongTon: 0 },
  isUsed: (r) => Biz.spUsed(r.MaSP),
  usedMsg: 'Sản phẩm đã phát sinh trong phiếu mua / bán / kiểm kê nên không được xóa. Chỉ có thể chuyển tình trạng sang "Ngừng kinh doanh" để bảo toàn dữ liệu lịch sử.',
  label: (r) => r.TenSP, searchText: (r) => `${r.MaSP} ${r.TenSP}`,
  fields: [
    { id: 'txtMaSP', label: 'Mã sản phẩm', key: 'MaSP', readonly: true, hint: 'Tự phát sinh' },
    { id: 'txtTenSP', label: 'Tên sản phẩm', key: 'TenSP', req: true, max: 150, cls: 'span-2' },
    { id: 'cboLoaiSP', label: 'Loại sản phẩm', key: 'MaLoaiSP', type: 'select', req: true, options: () => [['', '— Chọn loại sản phẩm —'], ...DB.d.loaisp.map((l) => [l.MaLoaiSP, l.TenLoaiSP])] },
    { id: 'lblDonViTinh', label: 'Đơn vị tính', type: 'label', compute: (o) => esc(Biz.dvtName(Biz.loai(o.MaLoaiSP)?.MaDVT)) || '—' },
    { id: 'lblPhanTramLN', label: '% lợi nhuận', type: 'label', compute: (o) => { const l = Biz.loai(o.MaLoaiSP); return l ? fmt.pct(l.PhanTramLoiNhuan) : '—'; } },
    { id: 'txtDonGiaMua', label: 'Đơn giá mua (₫)', key: 'DonGiaMua', type: 'money', req: true, min: 1 },
    { id: 'lblGiaBanDuKien', label: 'Đơn giá bán dự kiến', type: 'label', accent: true, numeric: true, compute: (o) => { const l = Biz.loai(o.MaLoaiSP); return l && !isNaN(o.DonGiaMua) ? fmt.money(o.DonGiaMua * (1 + l.PhanTramLoiNhuan)) : '—'; } },
    { id: 'lblSoLuongTon', label: 'Số lượng tồn', type: 'label', numeric: true, compute: (o) => fmt.num(Biz.sp(o.MaSP)?.SoLuongTon || 0) },
    { id: 'cboTinhTrang', label: 'Tình trạng', key: 'TinhTrang', type: 'select', options: () => [['Đang kinh doanh'], ['Ngừng kinh doanh']], def: 'Đang kinh doanh' },
  ],
  validate: (o, cur) => {
    const e = [];
    if (DB.d.sanpham.some((s) => s !== cur && s.MaSP === o.MaSP)) e.push({ id: 'txtMaSP', msg: `Mã sản phẩm ${o.MaSP} đã tồn tại.` });
    if (DB.d.sanpham.some((s) => s !== cur && s.TenSP.toLowerCase() === o.TenSP.toLowerCase() && s.MaLoaiSP === o.MaLoaiSP)) e.push({ id: 'txtTenSP', msg: 'Đã có sản phẩm cùng tên trong loại này (trùng lặp).' });
    return e;
  },
  cols: [
    { h: 'STT', cls: 'ctr', v: (r, i) => i + 1 },
    { h: 'Mã SP', v: (r) => r.MaSP },
    { h: 'Tên sản phẩm', v: (r) => r.TenSP },
    { h: 'Loại sản phẩm', v: (r) => Biz.spInfo(r).loai },
    { h: 'ĐVT', v: (r) => Biz.spInfo(r).dvt },
    { h: 'Đơn giá mua', cls: 'num', v: (r) => fmt.money(r.DonGiaMua) },
    { h: '% LN', cls: 'num', v: (r) => fmt.pct(Biz.spInfo(r).ln) },
    { h: 'Tồn', cls: 'num', v: (r) => fmt.num(r.SoLuongTon) },
    { h: 'Tình trạng', v: (r) => r.TinhTrang, f: (r) => statusBadge(r.TinhTrang) },
  ],
});

/* ---------- MH04 — Danh sách nhà cung cấp (BM2 – QĐ2) ---------- */
R['nha-cung-cap'] = (v) => crudScreen(v, {
  code: 'MH04', entity: 'nhà cung cấp', key: 'MaNCC', grid: 'dgvNhaCungCap',
  list: () => DB.d.ncc, newId: () => Biz.nextCode('NCC', DB.d.ncc, 'MaNCC', 2),
  statuses: ['Đang hợp tác', 'Ngừng hợp tác'],
  isUsed: (r) => Biz.nccUsed(r.MaNCC),
  usedMsg: 'Nhà cung cấp đã xuất hiện trong phiếu mua hàng nên không được xóa vật lý. Chỉ có thể chuyển sang "Ngừng hợp tác".',
  label: (r) => r.TenNCC, searchText: (r) => `${r.MaNCC} ${r.TenNCC} ${r.SoDienThoai} ${r.DiaChi}`,
  fields: [
    { id: 'txtMaNCC', label: 'Mã nhà cung cấp', key: 'MaNCC', readonly: true, hint: 'Tự phát sinh' },
    { id: 'txtTenNCC', label: 'Tên nhà cung cấp', key: 'TenNCC', req: true, max: 150, cls: 'span-2' },
    { id: 'txtSoDienThoai', label: 'Số điện thoại', key: 'SoDienThoai', req: true, digits: true, max: 11, hint: 'Chỉ nhập ký số 0-9' },
    { id: 'txtDiaChi', label: 'Địa chỉ', key: 'DiaChi', req: true, max: 255, cls: 'span-2' },
    { id: 'cboTinhTrang', label: 'Tình trạng', key: 'TinhTrang', type: 'select', options: () => [['Đang hợp tác'], ['Ngừng hợp tác']], def: 'Đang hợp tác' },
  ],
  validate: (o, cur) => {
    const e = [];
    if (!/^0\d{9,10}$/.test(o.SoDienThoai)) e.push({ id: 'txtSoDienThoai', msg: 'Số điện thoại phải gồm 10–11 chữ số và bắt đầu bằng 0.' });
    if (DB.d.ncc.some((n) => n !== cur && n.TenNCC.toLowerCase() === o.TenNCC.toLowerCase())) e.push({ id: 'txtTenNCC', msg: 'Tên nhà cung cấp đã tồn tại (trùng lặp).' });
    return e;
  },
  cols: [
    { h: 'STT', cls: 'ctr', v: (r, i) => i + 1 },
    { h: 'Mã NCC', v: (r) => r.MaNCC },
    { h: 'Tên nhà cung cấp', v: (r) => r.TenNCC },
    { h: 'Địa chỉ', v: (r) => r.DiaChi },
    { h: 'Số điện thoại', cls: 'nowrap', v: (r) => r.SoDienThoai },
    { h: 'Tình trạng', v: (r) => r.TinhTrang, f: (r) => statusBadge(r.TinhTrang) },
  ],
});

/* ---------- MH05 — Danh sách dịch vụ (BM3 – QĐ3) ---------- */
R['dich-vu'] = (v) => crudScreen(v, {
  code: 'MH05', entity: 'dịch vụ', key: 'MaDichVu', grid: 'dgvDichVu',
  list: () => DB.d.dichvu, newId: () => Biz.nextCode('DV', DB.d.dichvu, 'MaDichVu', 2),
  statuses: ['Đang hoạt động', 'Ngừng hoạt động'],
  isUsed: (r) => Biz.dvUsed(r.MaDichVu),
  usedMsg: 'Dịch vụ đã phát sinh trong phiếu dịch vụ nên không được xóa vật lý. Chỉ có thể chuyển sang "Ngừng hoạt động".',
  note: 'Đơn giá mới chỉ áp dụng cho các phiếu dịch vụ lập sau thời điểm cập nhật; phiếu đã lập giữ nguyên đơn giá cũ.',
  label: (r) => r.TenDichVu, searchText: (r) => `${r.MaDichVu} ${r.TenDichVu}`,
  fields: [
    { id: 'txtMaDV', label: 'Mã dịch vụ', key: 'MaDichVu', readonly: true, hint: 'Tự phát sinh' },
    { id: 'txtTenDV', label: 'Tên dịch vụ', key: 'TenDichVu', req: true, max: 150, cls: 'span-2' },
    { id: 'txtDonGiaCoBan', label: 'Đơn giá cơ bản (₫)', key: 'DonGiaCoBan', type: 'money', req: true, min: 1 },
    { id: 'cboTinhTrang', label: 'Tình trạng', key: 'TinhTrang', type: 'select', options: () => [['Đang hoạt động'], ['Ngừng hoạt động']], def: 'Đang hoạt động' },
  ],
  validate: (o, cur) => DB.d.dichvu.some((d) => d !== cur && d.TenDichVu.toLowerCase() === o.TenDichVu.toLowerCase()) ? [{ id: 'txtTenDV', msg: 'Tên dịch vụ đã tồn tại (trùng lặp).' }] : [],
  afterSave: (o, old) => {
    if (!old) Biz.log('Dịch vụ', o.MaDichVu, '', `${o.TenDichVu} – ${fmt.money(o.DonGiaCoBan)}`, 'Thêm mới dịch vụ');
    else if (old.DonGiaCoBan !== o.DonGiaCoBan) Biz.log('Đơn giá dịch vụ', o.MaDichVu, fmt.money(old.DonGiaCoBan), fmt.money(o.DonGiaCoBan), 'Cập nhật danh mục dịch vụ');
  },
  cols: [
    { h: 'STT', cls: 'ctr', v: (r, i) => i + 1 },
    { h: 'Mã DV', v: (r) => r.MaDichVu },
    { h: 'Tên dịch vụ', v: (r) => r.TenDichVu },
    { h: 'Đơn giá cơ bản', cls: 'num', v: (r) => fmt.money(r.DonGiaCoBan) },
    { h: 'Số lần sử dụng', cls: 'num', v: (r) => sum(DB.d.pdv, (p) => p.ct.filter((c) => c.MaDichVu === r.MaDichVu).length) },
    { h: 'Tình trạng', v: (r) => r.TinhTrang, f: (r) => statusBadge(r.TinhTrang) },
  ],
});

/* =========================================================
   MH06 — Lập phiếu mua hàng (BM4 – QĐ4)
   ========================================================= */
R['phieu-mua'] = (v) => {
  let lines = [];
  const nccs = () => DB.d.ncc.filter((n) => n.TinhTrang === 'Đang hợp tác');
  const sps = () => DB.d.sanpham.filter((s) => s.TinhTrang === 'Đang kinh doanh');
  v.innerHTML = `<div class="screen">${head('MH06')}
    <section class="panel">${ptitle(1, 'Thông tin phiếu')}
      <div class="form-grid">
        ${field({ id: 'txtSoPhieu', label: 'Số phiếu', hint: 'Tự phát sinh', html: '<input id="txtSoPhieu" readonly tabindex="-1">' })}
        ${field({ id: 'dtpNgayLap', label: 'Ngày lập', req: true, html: `<input type="date" id="dtpNgayLap" max="${todayISO()}">` })}
        ${field({ id: 'cboNhaCungCap', label: 'Nhà cung cấp', req: true, cls: 'span-2', html: '<select id="cboNhaCungCap"></select>' })}
        ${field({ id: 'lblDiaChi', label: 'Địa chỉ', cls: 'span-2', html: out('lblDiaChi') })}
        ${field({ id: 'lblSoDienThoai', label: 'Số điện thoại', html: out('lblSoDienThoai') })}
      </div>
      <h3>Thêm sản phẩm vào phiếu</h3>
      <div class="entry-row" id="entry">
        ${field({ id: 'cboSanPham', label: 'Sản phẩm', cls: 'wide', html: '<select id="cboSanPham"></select>' })}
        ${field({ id: 'lblLoaiSP', label: 'Loại SP / Đơn vị tính', html: out('lblLoaiSP') })}
        ${field({ id: 'txtSoLuong', label: 'Số lượng', html: '<input id="txtSoLuong" type="number" class="num" min="0" step="any" inputmode="decimal">' })}
        ${field({ id: 'txtDonGia', label: 'Đơn giá mua (₫)', html: '<input id="txtDonGia" class="money" inputmode="numeric" autocomplete="off">' })}
        <div class="field">${btn('btnThemDong', 'Thêm dòng', 'plus', 'btn-teal')}</div>
      </div>
    </section>
    ${actionsBar(btn('btnLuuPhieu', 'Lưu phiếu', 'save', 'btn-primary') + btn('btnLamMoi', 'Làm mới', 'refresh') + btn('btnInPhieu', 'In phiếu', 'printer') + '<span class="spacer"></span>' + `<a class="btn" id="btnQuanLyNCC" href="#/nha-cung-cap">${icon('truck', 16)}Quản lý nhà cung cấp</a>`)}
    <section class="panel">${ptitle(3, 'Chi tiết phiếu mua', '<span id="lblSoDong"></span>')}
      <div class="table-wrap" id="dgvChiTiet"></div>
      <div class="totals"><div class="total-item main"><div class="k">Tổng tiền</div><div class="v" id="lblTongTien">0 ₫</div></div></div>
    </section></div>`;

  const showNcc = () => { const n = Biz.ncc(val('cboNhaCungCap')); $('#lblDiaChi').textContent = n?.DiaChi || '—'; $('#lblSoDienThoai').textContent = n?.SoDienThoai || '—'; };
  const showSp = () => {
    const s = Biz.sp(val('cboSanPham'));
    $('#lblLoaiSP').textContent = s ? `${Biz.spInfo(s).loai} / ${Biz.spInfo(s).dvt}` : '—';
    setMoney('txtDonGia', s ? s.DonGiaMua : '');
  };
  const tong = () => sum(lines, (x) => x.SoLuong * x.DonGiaMua);
  const renderLines = () => {
    $('#dgvChiTiet').innerHTML = dataTable({
      cols: [
        { h: 'STT', cls: 'ctr', v: (r, i) => i + 1 },
        { h: 'Sản phẩm', v: (r) => `${r.MaSP} – ${Biz.sp(r.MaSP).TenSP}` },
        { h: 'Loại sản phẩm', v: (r) => Biz.spInfo(Biz.sp(r.MaSP)).loai },
        { h: 'Số lượng', cls: 'num', v: (r) => fmt.num(r.SoLuong) },
        { h: 'Đơn vị tính', v: (r) => Biz.spInfo(Biz.sp(r.MaSP)).dvt },
        { h: 'Đơn giá', cls: 'num', v: (r) => fmt.money(r.DonGiaMua) },
        { h: 'Thành tiền', cls: 'num', v: (r) => fmt.money(r.SoLuong * r.DonGiaMua) },
        { h: '', cls: 'ctr', f: (r, i) => `<button class="btn btn-xs btn-danger" data-del="${i}" title="Xóa dòng" aria-label="Xóa dòng ${i + 1}">${icon('x', 14)}</button>` },
      ], rows: lines, empty: 'Chưa có dòng hàng. Chọn sản phẩm, nhập số lượng, đơn giá rồi chọn "Thêm dòng".',
    });
    $('#lblTongTien').textContent = fmt.money(tong());
    $('#lblSoDong').textContent = `${lines.length} dòng`;
  };
  const reset = () => {
    lines = [];
    $('#cboNhaCungCap').innerHTML = options(nccs().map((n) => [n.MaNCC, `${n.MaNCC} – ${n.TenNCC}`]), '', '— Chọn nhà cung cấp —');
    $('#cboSanPham').innerHTML = options(sps().map((s) => [s.MaSP, `${s.MaSP} – ${s.TenSP}`]), '', '— Chọn sản phẩm —');
    $('#txtSoPhieu').value = Biz.nextCode('PM', DB.d.pmh, 'SoPhieuMua');
    $('#dtpNgayLap').value = todayISO();
    $('#txtSoLuong').value = '';
    showNcc(); showSp(); clearErrs(v); renderLines();
  };
  const addLine = () => {
    ['cboSanPham', 'txtSoLuong', 'txtDonGia'].forEach((id) => setErr(id, ''));
    const ma = val('cboSanPham'), q = getNum('txtSoLuong'), g = getMoney('txtDonGia');
    let bad = false;
    if (!ma) { setErr('cboSanPham', 'Chưa chọn sản phẩm.'); bad = true; }
    if (!(q > 0)) { setErr('txtSoLuong', 'Số lượng phải lớn hơn 0.'); bad = true; }
    if (!(g > 0)) { setErr('txtDonGia', 'Đơn giá phải lớn hơn 0.'); bad = true; }
    if (bad) { $('#entry .invalid')?.focus(); return; }
    const same = lines.find((x) => x.MaSP === ma && x.DonGiaMua === g);
    if (same) same.SoLuong = +(same.SoLuong + q).toFixed(3); else lines.push({ MaSP: ma, SoLuong: q, DonGiaMua: g });
    renderLines();
    $('#cboSanPham').value = ''; $('#txtSoLuong').value = ''; showSp(); $('#cboSanPham').focus();
  };
  const draft = () => ({ SoPhieuMua: val('txtSoPhieu'), NgayLap: val('dtpNgayLap'), MaNCC: val('cboNhaCungCap'), MaNV_Lap: Auth.user.MaNV, ct: lines.map((l, i) => ({ SoDong: i + 1, ...l })) });
  const save = async () => {
    clearErrs(v);
    const errs = [];
    if (!val('cboNhaCungCap')) errs.push({ id: 'cboNhaCungCap', msg: 'Chưa chọn nhà cung cấp.' });
    const d = val('dtpNgayLap');
    if (!d) errs.push({ id: 'dtpNgayLap', msg: 'Ngày lập không được để trống.' });
    else if (d > todayISO()) errs.push({ id: 'dtpNgayLap', msg: 'Ngày lập không được sau ngày hiện tại.' });
    if (!lines.length) errs.push({ id: 'cboSanPham', msg: 'Phiếu mua phải có ít nhất một dòng sản phẩm.' });
    if (await reportErrors(errs, 'Không thể lưu phiếu mua')) return;
    const p = draft();
    const ok = await UI.confirm({ title: 'Xác nhận lưu phiếu mua', message: `Lưu phiếu <b>${p.SoPhieuMua}</b> của <b>${esc(Biz.ncc(p.MaNCC).TenNCC)}</b> gồm ${lines.length} dòng, tổng tiền <b>${fmt.money(tong())}</b>?<br>Sau khi lưu, số lượng mua sẽ được cộng vào tồn kho.`, ok: 'Lưu phiếu', okIcon: 'save' });
    if (!ok) return;
    DB.d.pmh.push(p);
    p.ct.forEach((c) => { const s = Biz.sp(c.MaSP); s.SoLuongTon = +(s.SoLuongTon + c.SoLuong).toFixed(3); });
    DB.save();
    const r = await UI.dialog({ type: 'success', title: 'Lưu phiếu mua thành công', message: `Đã lưu phiếu <b>${p.SoPhieuMua}</b> — tổng tiền ${fmt.money(Biz.pmhTong(p))}. Tồn kho đã được cập nhật.`, buttons: [{ label: 'Lập phiếu mới', value: 'new', primary: true, cancel: true }, { label: 'In phiếu', value: 'print', icon: 'printer' }] });
    if (r === 'print') printDoc(phieuHtml('pmh', p));
    reset();
  };

  $('#cboNhaCungCap').onchange = showNcc;
  $('#cboSanPham').onchange = () => { showSp(); $('#txtSoLuong').focus(); };
  $('#btnThemDong').onclick = addLine;
  $('#entry').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); addLine(); } });
  $('#dgvChiTiet').addEventListener('click', (e) => { const b = e.target.closest('[data-del]'); if (b) { lines.splice(+b.dataset.del, 1); renderLines(); } });
  $('#btnLuuPhieu').onclick = guard(save);
  $('#btnLamMoi').onclick = async () => { if (!lines.length || await UI.confirm({ type: 'warning', title: 'Làm mới phiếu?', message: 'Các dòng đang nhập sẽ bị hủy.', ok: 'Làm mới' })) reset(); };
  $('#btnInPhieu').onclick = () => (lines.length ? printDoc(phieuHtml('pmh', draft(), true)) : UI.alert({ type: 'warning', title: 'Chưa có dữ liệu để in', message: 'Phiếu chưa có dòng sản phẩm nào.' }));
  reset();
  $('#cboNhaCungCap').focus();
};

/* =========================================================
   MH07 — Lập phiếu bán hàng (BM5 – QĐ5)
   ========================================================= */
R['phieu-ban'] = (v) => {
  let lines = [];
  const sps = () => DB.d.sanpham.filter((s) => s.TinhTrang === 'Đang kinh doanh' && s.SoLuongTon > 0);
  const inLines = (ma) => sum(lines.filter((x) => x.MaSP === ma), (x) => x.SoLuong);
  v.innerHTML = `<div class="screen">${head('MH07')}
    <section class="panel">${ptitle(1, 'Thông tin phiếu')}
      <div class="form-grid">
        ${field({ id: 'txtSoPhieu', label: 'Số phiếu', hint: 'Tự phát sinh', html: '<input id="txtSoPhieu" readonly tabindex="-1">' })}
        ${field({ id: 'dtpNgayLap', label: 'Ngày lập', req: true, html: `<input type="date" id="dtpNgayLap" max="${todayISO()}">` })}
        ${field({ id: 'txtKhachHang', label: 'Khách hàng', cls: 'span-2', hint: 'Để trống nếu là khách lẻ', html: '<input id="txtKhachHang" maxlength="150" placeholder="Khách lẻ" autocomplete="off">' })}
      </div>
      <h3>Thêm sản phẩm vào phiếu</h3>
      <div class="entry-row" id="entry">
        ${field({ id: 'cboSanPham', label: 'Sản phẩm (tồn hiện có)', cls: 'wide', html: '<select id="cboSanPham"></select>' })}
        ${field({ id: 'lblDonGiaBan', label: 'Đơn giá bán', html: out('lblDonGiaBan', 'num teal') })}
        ${field({ id: 'lblTon', label: 'Tồn còn lại / ĐVT', html: out('lblTon') })}
        ${field({ id: 'txtSoLuong', label: 'Số lượng', html: '<input id="txtSoLuong" type="number" class="num" min="0" step="any" inputmode="decimal">' })}
        <div class="field">${btn('btnThemDong', 'Thêm dòng', 'plus', 'btn-teal')}</div>
      </div>
      <h3>Thanh toán</h3>
      <div class="form-grid">
        ${field({ id: 'rdoTienMat', label: 'Phương thức thanh toán', html: `<div class="radio-row"><label><input type="radio" name="pttt" id="rdoTienMat" value="Tiền mặt" checked>Tiền mặt</label><label><input type="radio" name="pttt" id="rdoChuyenKhoan" value="Chuyển khoản">Chuyển khoản</label></div>` })}
        ${field({ id: 'txtSoTienNhan', label: 'Số tiền nhận (₫)', req: true, html: '<input id="txtSoTienNhan" class="money" inputmode="numeric" autocomplete="off">' })}
        ${field({ id: 'lblTienThua', label: 'Tiền thừa trả khách', html: out('lblTienThua', 'num accent') })}
      </div>
    </section>
    ${actionsBar(btn('btnLuuPhieu', 'Lưu phiếu', 'save', 'btn-primary') + btn('btnLamMoi', 'Làm mới', 'refresh') + btn('btnInPhieu', 'In phiếu', 'printer') + '')}
    <section class="panel">${ptitle(3, 'Chi tiết phiếu bán', '<span id="lblSoDong"></span>')}
      <div class="table-wrap" id="dgvChiTiet"></div>
      <div class="totals"><div class="total-item main"><div class="k">Tổng tiền</div><div class="v" id="lblTongTien">0 ₫</div></div></div>
    </section></div>`;

  const tong = () => sum(lines, (x) => x.SoLuong * x.DonGiaBan);
  const pttt = () => ($('#rdoChuyenKhoan').checked ? 'Chuyển khoản' : 'Tiền mặt');
  const showSp = () => {
    const s = Biz.sp(val('cboSanPham'));
    $('#lblDonGiaBan').textContent = s ? fmt.money(Biz.giaBan(s)) : '—';
    $('#lblTon').textContent = s ? `${fmt.num(s.SoLuongTon - inLines(s.MaSP))} ${Biz.spInfo(s).dvt}` : '—';
  };
  const updatePay = () => {
    const t = tong(), ck = pttt() === 'Chuyển khoản', el = $('#txtSoTienNhan');
    el.readOnly = ck;
    if (ck) setMoney('txtSoTienNhan', t);
    const n = getMoney('txtSoTienNhan'), o = $('#lblTienThua');
    if (isNaN(n) || !t) { o.textContent = '—'; o.style.color = ''; return; }
    if (n < t) { o.textContent = `Thiếu ${fmt.money(t - n)}`; o.style.color = 'var(--danger)'; } else { o.textContent = fmt.money(n - t); o.style.color = ''; }
  };
  const renderLines = () => {
    $('#dgvChiTiet').innerHTML = dataTable({
      cols: [
        { h: 'STT', cls: 'ctr', v: (r, i) => i + 1 },
        { h: 'Sản phẩm', v: (r) => `${r.MaSP} – ${Biz.sp(r.MaSP).TenSP}` },
        { h: 'Loại sản phẩm', v: (r) => Biz.spInfo(Biz.sp(r.MaSP)).loai },
        { h: 'Số lượng', cls: 'num', v: (r) => fmt.num(r.SoLuong) },
        { h: 'Đơn vị tính', v: (r) => Biz.spInfo(Biz.sp(r.MaSP)).dvt },
        { h: 'Đơn giá', cls: 'num', v: (r) => fmt.money(r.DonGiaBan) },
        { h: 'Thành tiền', cls: 'num', v: (r) => fmt.money(r.SoLuong * r.DonGiaBan) },
        { h: '', cls: 'ctr', f: (r, i) => `<button class="btn btn-xs btn-danger" data-del="${i}" title="Xóa dòng" aria-label="Xóa dòng ${i + 1}">${icon('x', 14)}</button>` },
      ], rows: lines, empty: 'Chưa có dòng hàng. Chọn sản phẩm, nhập số lượng rồi chọn "Thêm dòng".',
    });
    $('#lblTongTien').textContent = fmt.money(tong());
    $('#lblSoDong').textContent = `${lines.length} dòng`;
    showSp(); updatePay();
  };
  const reset = () => {
    lines = [];
    $('#cboSanPham').innerHTML = options(sps().map((s) => [s.MaSP, `${s.MaSP} – ${s.TenSP} (tồn ${fmt.num(s.SoLuongTon)})`]), '', '— Chọn sản phẩm —');
    $('#txtSoPhieu').value = Biz.nextCode('PB', DB.d.pbh, 'SoPhieuBan');
    $('#dtpNgayLap').value = todayISO();
    $('#txtKhachHang').value = ''; $('#txtSoLuong').value = '';
    $('#rdoTienMat').checked = true; setMoney('txtSoTienNhan', '');
    clearErrs(v); renderLines();
  };
  const addLine = () => {
    ['cboSanPham', 'txtSoLuong'].forEach((id) => setErr(id, ''));
    const s = Biz.sp(val('cboSanPham')), q = getNum('txtSoLuong');
    if (!s) { setErr('cboSanPham', 'Chưa chọn sản phẩm.'); $('#cboSanPham').focus(); return; }
    if (!(q > 0)) { setErr('txtSoLuong', 'Số lượng phải lớn hơn 0.'); $('#txtSoLuong').focus(); return; }
    const remain = s.SoLuongTon - inLines(s.MaSP);
    if (q > remain) { setErr('txtSoLuong', `Vượt tồn kho: chỉ còn ${fmt.num(remain)} ${Biz.spInfo(s).dvt}.`); $('#txtSoLuong').focus(); return; }
    const same = lines.find((x) => x.MaSP === s.MaSP);
    if (same) same.SoLuong = +(same.SoLuong + q).toFixed(3); else lines.push({ MaSP: s.MaSP, SoLuong: q, DonGiaBan: Biz.giaBan(s) });
    $('#cboSanPham').value = ''; $('#txtSoLuong').value = '';
    renderLines(); $('#cboSanPham').focus();
  };
  const draft = () => ({ SoPhieuBan: val('txtSoPhieu'), NgayLap: val('dtpNgayLap'), TenKhachHang: val('txtKhachHang') || 'Khách lẻ', MaNV_Lap: Auth.user.MaNV, PhuongThucThanhToan: pttt(), TongTien: tong(), SoTienNhan: getMoney('txtSoTienNhan') || 0, ct: lines.map((l, i) => ({ SoDong: i + 1, ...l })) });
  const save = async () => {
    clearErrs(v);
    const errs = [], t = tong(), n = getMoney('txtSoTienNhan'), d = val('dtpNgayLap');
    if (!d) errs.push({ id: 'dtpNgayLap', msg: 'Ngày lập không được để trống.' });
    else if (d > todayISO()) errs.push({ id: 'dtpNgayLap', msg: 'Ngày lập không được sau ngày hiện tại.' });
    if (!lines.length) errs.push({ id: 'cboSanPham', msg: 'Phiếu bán phải có ít nhất một dòng sản phẩm.' });
    else if (isNaN(n)) errs.push({ id: 'txtSoTienNhan', msg: 'Chưa nhập số tiền nhận.' });
    else if (n < t) errs.push({ id: 'txtSoTienNhan', msg: `Số tiền nhận (${fmt.money(n)}) nhỏ hơn tổng tiền (${fmt.money(t)}). Khách phải thanh toán toàn bộ.` });
    lines.forEach((l) => { const s = Biz.sp(l.MaSP); if (inLines(l.MaSP) > s.SoLuongTon) errs.push({ msg: `${s.TenSP}: số lượng bán vượt tồn kho (${fmt.num(s.SoLuongTon)}).` }); });
    if (await reportErrors(errs, 'Không thể lưu phiếu bán')) return;
    const p = draft();
    const ok = await UI.confirm({ title: 'Xác nhận lưu phiếu bán', message: `Lưu phiếu <b>${p.SoPhieuBan}</b> — khách <b>${esc(p.TenKhachHang)}</b>, tổng tiền <b>${fmt.money(t)}</b> (${p.PhuongThucThanhToan})${p.PhuongThucThanhToan === 'Tiền mặt' && n > t ? `, tiền thừa trả khách <b>${fmt.money(n - t)}</b>` : ''}?`, ok: 'Lưu phiếu', okIcon: 'save' });
    if (!ok) return;
    DB.d.pbh.push(p);
    p.ct.forEach((c) => { const s = Biz.sp(c.MaSP); s.SoLuongTon = +(s.SoLuongTon - c.SoLuong).toFixed(3); });
    DB.save();
    const r = await UI.dialog({ type: 'success', title: 'Lưu phiếu bán thành công', message: `Đã lưu phiếu <b>${p.SoPhieuBan}</b> và cập nhật giảm tồn kho.`, buttons: [{ label: 'Lập phiếu mới', value: 'new', primary: true, cancel: true }, { label: 'In phiếu', value: 'print', icon: 'printer' }] });
    if (r === 'print') printDoc(phieuHtml('pbh', p));
    reset();
  };

  $('#cboSanPham').onchange = () => { showSp(); $('#txtSoLuong').focus(); };
  $('#btnThemDong').onclick = addLine;
  $('#entry').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); addLine(); } });
  $('#dgvChiTiet').addEventListener('click', (e) => { const b = e.target.closest('[data-del]'); if (b) { lines.splice(+b.dataset.del, 1); renderLines(); } });
  $$('input[name=pttt]').forEach((r) => (r.onchange = () => { if (!$('#rdoChuyenKhoan').checked) setMoney('txtSoTienNhan', ''); updatePay(); if (!$('#rdoChuyenKhoan').checked) $('#txtSoTienNhan').focus(); }));
  $('#txtSoTienNhan').addEventListener('input', updatePay);
  $('#btnLuuPhieu').onclick = guard(save);
  $('#btnLamMoi').onclick = async () => { if (!lines.length || await UI.confirm({ type: 'warning', title: 'Làm mới phiếu?', message: 'Các dòng đang nhập sẽ bị hủy.', ok: 'Làm mới' })) reset(); };
  $('#btnInPhieu').onclick = () => (lines.length ? printDoc(phieuHtml('pbh', draft(), true)) : UI.alert({ type: 'warning', title: 'Chưa có dữ liệu để in', message: 'Phiếu chưa có dòng sản phẩm nào.' }));
  reset();
  $('#cboSanPham').focus();
};

/* =========================================================
   MH08 — Lập phiếu dịch vụ (BM6 – QĐ6)
   ========================================================= */
R['phieu-dich-vu'] = (v) => {
  let lines = [], traTouched = false;
  const tile = () => DB.d.thamso.TiLeTraTruoc;
  const dvs = () => DB.d.dichvu.filter((d) => d.TinhTrang === 'Đang hoạt động');
  v.innerHTML = `<div class="screen">${head('MH08')}
    <section class="panel">${ptitle(1, 'Thông tin phiếu')}
      <div class="form-grid">
        ${field({ id: 'txtSoPhieu', label: 'Số phiếu', hint: 'Tự phát sinh', html: '<input id="txtSoPhieu" readonly tabindex="-1">' })}
        ${field({ id: 'dtpNgayLap', label: 'Ngày lập', req: true, html: `<input type="date" id="dtpNgayLap" max="${todayISO()}">` })}
        ${field({ id: 'txtKhachHang', label: 'Khách hàng', req: true, html: '<input id="txtKhachHang" maxlength="150" autocomplete="off">' })}
        ${field({ id: 'txtSoDienThoai', label: 'Số điện thoại', req: true, hint: 'Chỉ nhập ký số 0-9', html: '<input id="txtSoDienThoai" class="digits" inputmode="numeric" maxlength="11" autocomplete="off">' })}
        ${field({ id: 'lblTiLeTraTruoc', label: 'Tỷ lệ trả trước tối thiểu', html: out('lblTiLeTraTruoc', 'teal') })}
        ${field({ id: 'rdoHinhThuc', label: 'Hình thức trả trước', html: `<div class="radio-row"><label><input type="radio" name="htt" id="rdoHinhThuc" value="Tiền mặt" checked>Tiền mặt</label><label><input type="radio" name="htt" value="Chuyển khoản">Chuyển khoản</label></div>` })}
      </div>
      <h3>Thêm dịch vụ vào phiếu</h3>
      <div class="entry-row" id="entry">
        ${field({ id: 'cboDichVu', label: 'Loại dịch vụ', cls: 'wide', html: '<select id="cboDichVu"></select>' })}
        ${field({ id: 'lblDonGiaDV', label: 'Đơn giá dịch vụ', html: out('lblDonGiaDV', 'num') })}
        ${field({ id: 'txtChiPhiRieng', label: 'Chi phí riêng (₫)', html: '<input id="txtChiPhiRieng" class="money" inputmode="numeric" autocomplete="off">' })}
        ${field({ id: 'lblDonGiaTinh', label: 'Đơn giá được tính', html: out('lblDonGiaTinh', 'num') })}
        ${field({ id: 'txtSoLuong', label: 'Số lượng', html: '<input id="txtSoLuong" type="number" class="num" min="1" step="1" inputmode="numeric">' })}
        ${field({ id: 'lblThanhTien', label: 'Thành tiền', html: out('lblThanhTien', 'num teal') })}
        ${field({ id: 'txtTraTruoc', label: 'Trả trước (₫)', html: '<input id="txtTraTruoc" class="money" inputmode="numeric" autocomplete="off">' })}
        ${field({ id: 'lblTraTruocToiThieu', label: 'Trả trước tối thiểu', html: out('lblTraTruocToiThieu', 'num') })}
        ${field({ id: 'dtpNgayGiao', label: 'Ngày giao dự kiến', html: '<input type="date" id="dtpNgayGiao">' })}
        <div class="field">${btn('btnThemDong', 'Thêm dòng', 'plus', 'btn-teal')}</div>
      </div>
    </section>
    ${actionsBar(btn('btnLuuPhieu', 'Lưu phiếu', 'save', 'btn-primary') + btn('btnLamMoi', 'Làm mới', 'refresh') + btn('btnInPhieu', 'In phiếu', 'printer') + '<span class="spacer"></span>' + `<a class="btn" id="btnTheoDoi" href="#/tinh-trang-dv">${icon('checksq', 16)}Theo dõi tình trạng</a>`)}
    <section class="panel">${ptitle(3, 'Chi tiết phiếu dịch vụ', '<span id="lblSoDong"></span>')}
      <div class="table-wrap" id="dgvChiTiet"></div>
      <div class="totals">
        <div class="total-item"><div class="k">Tổng tiền trả trước</div><div class="v" id="lblTongTraTruoc">0 ₫</div></div>
        <div class="total-item"><div class="k">Tổng tiền còn lại</div><div class="v" id="lblTongConLai">0 ₫</div></div>
        <div class="total-item main"><div class="k">Tổng tiền</div><div class="v" id="lblTongTien">0 ₫</div></div>
      </div>
    </section></div>`;

  const calc = () => {
    const d = Biz.dv(val('cboDichVu'));
    const cp = getMoney('txtChiPhiRieng') || 0, q = getNum('txtSoLuong');
    const dg = d ? d.DonGiaCoBan : 0, dgt = dg + cp, tt = q > 0 ? dgt * q : 0, min = Math.ceil(tile() * tt);
    $('#lblDonGiaDV').textContent = d ? fmt.money(dg) : '—';
    $('#lblDonGiaTinh').textContent = d ? fmt.money(dgt) : '—';
    $('#lblThanhTien').textContent = d && tt ? fmt.money(tt) : '—';
    $('#lblTraTruocToiThieu').textContent = d && tt ? fmt.money(min) : '—';
    if (!traTouched) setMoney('txtTraTruoc', d && tt ? min : '');
    return { d, cp, q, dgt, tt, min };
  };
  const totals = () => { const ls = lines.map((c) => ({ ...c, ...Biz.pdvLine(c) })); return { ls, tong: sum(ls, (x) => x.thanhTien), tra: sum(ls, (x) => x.TraTruoc) }; };
  const renderLines = () => {
    const { ls, tong, tra } = totals();
    $('#dgvChiTiet').innerHTML = dataTable({
      cols: [
        { h: 'STT', cls: 'ctr', v: (r, i) => i + 1 },
        { h: 'Loại dịch vụ', v: (r) => Biz.dv(r.MaDichVu).TenDichVu },
        { h: 'Đơn giá DV', cls: 'num', v: (r) => fmt.money(r.DonGiaDichVu) },
        { h: 'Đơn giá được tính', cls: 'num', v: (r) => fmt.money(r.donGiaTinh) },
        { h: 'Số lượng', cls: 'num', v: (r) => r.SoLuong },
        { h: 'Thành tiền', cls: 'num', v: (r) => fmt.money(r.thanhTien) },
        { h: 'Trả trước', cls: 'num', v: (r) => fmt.money(r.TraTruoc) },
        { h: 'Còn lại', cls: 'num', v: (r) => fmt.money(r.conLai) },
        { h: 'Ngày giao', cls: 'nowrap', v: (r) => fmt.date(r.NgayGiaoDuKien) },
        { h: 'Tình trạng', f: (r) => statusBadge(r.TinhTrang) },
        { h: '', cls: 'ctr', f: (r, i) => `<button class="btn btn-xs btn-danger" data-del="${i}" title="Xóa dòng" aria-label="Xóa dòng ${i + 1}">${icon('x', 14)}</button>` },
      ], rows: ls, empty: 'Chưa có dịch vụ. Chọn loại dịch vụ, số lượng, tiền trả trước rồi chọn "Thêm dòng".',
    });
    $('#lblTongTien').textContent = fmt.money(tong);
    $('#lblTongTraTruoc').textContent = fmt.money(tra);
    $('#lblTongConLai').textContent = fmt.money(tong - tra);
    $('#lblSoDong').textContent = `${lines.length} dòng`;
  };
  const resetEntry = () => { $('#cboDichVu').value = ''; setMoney('txtChiPhiRieng', 0); $('#txtSoLuong').value = 1; traTouched = false; $('#dtpNgayGiao').value = addDays(val('dtpNgayLap') || todayISO(), 7); calc(); };
  const reset = () => {
    lines = [];
    $('#cboDichVu').innerHTML = options(dvs().map((d) => [d.MaDichVu, `${d.TenDichVu} — ${fmt.money(d.DonGiaCoBan)}`]), '', '— Chọn dịch vụ —');
    $('#txtSoPhieu').value = Biz.nextCode('DV', DB.d.pdv, 'SoPhieuDV');
    $('#dtpNgayLap').value = todayISO();
    $('#txtKhachHang').value = ''; $('#txtSoDienThoai').value = ''; $('#rdoHinhThuc').checked = true;
    $('#lblTiLeTraTruoc').textContent = fmt.pct(tile()) + ' thành tiền';
    clearErrs(v); resetEntry(); renderLines();
  };
  const addLine = () => {
    ['cboDichVu', 'txtSoLuong', 'txtTraTruoc', 'dtpNgayGiao'].forEach((id) => setErr(id, ''));
    const { d, cp, q, tt, min } = calc();
    const tra = getMoney('txtTraTruoc'), ng = val('dtpNgayGiao');
    let bad = false;
    if (!d) { setErr('cboDichVu', 'Chưa chọn dịch vụ.'); bad = true; }
    if (!(q > 0) || !Number.isInteger(q)) { setErr('txtSoLuong', 'Số lượng phải là số nguyên lớn hơn 0.'); bad = true; }
    if (!bad && (isNaN(tra) || tra < min)) { setErr('txtTraTruoc', `Trả trước tối thiểu ${fmt.money(min)} (${fmt.pct(tile())} thành tiền).`); bad = true; }
    if (!bad && tra > tt) { setErr('txtTraTruoc', 'Trả trước không được lớn hơn thành tiền.'); bad = true; }
    if (!ng) { setErr('dtpNgayGiao', 'Chưa chọn ngày giao.'); bad = true; }
    else if (ng < (val('dtpNgayLap') || todayISO())) { setErr('dtpNgayGiao', 'Ngày giao không được trước ngày lập.'); bad = true; }
    if (bad) { $('#entry .invalid')?.focus(); return; }
    lines.push({ SoDong: lines.length + 1, MaDichVu: d.MaDichVu, DonGiaDichVu: d.DonGiaCoBan, ChiPhiRieng: cp, SoLuong: q, TraTruoc: tra, NgayGiaoDuKien: ng, TinhTrang: 'Chưa giao', GhiChu: '' });
    renderLines(); resetEntry(); $('#cboDichVu').focus();
  };
  const htt = () => $('input[name=htt]:checked').value;
  const draft = () => ({ SoPhieuDV: val('txtSoPhieu'), NgayLap: val('dtpNgayLap'), TenKhachHang: val('txtKhachHang'), SoDienThoai: val('txtSoDienThoai'), MaNV_Lap: Auth.user.MaNV, TiLeTraTruocApDung: tile(), ct: lines.map((l, i) => ({ ...l, SoDong: i + 1 })) });
  const save = async () => {
    clearErrs(v);
    const errs = [], d = val('dtpNgayLap');
    if (!d) errs.push({ id: 'dtpNgayLap', msg: 'Ngày lập không được để trống.' });
    else if (d > todayISO()) errs.push({ id: 'dtpNgayLap', msg: 'Ngày lập không được sau ngày hiện tại.' });
    if (!val('txtKhachHang')) errs.push({ id: 'txtKhachHang', msg: 'Tên khách hàng không được để trống.' });
    if (!/^0\d{9,10}$/.test(val('txtSoDienThoai'))) errs.push({ id: 'txtSoDienThoai', msg: 'Số điện thoại phải gồm 10–11 chữ số và bắt đầu bằng 0.' });
    if (!lines.length) errs.push({ id: 'cboDichVu', msg: 'Phiếu dịch vụ phải có ít nhất một dòng dịch vụ.' });
    lines.forEach((l, i) => { if (l.NgayGiaoDuKien < d) errs.push({ msg: `Dòng ${i + 1}: ngày giao trước ngày lập.` }); });
    if (await reportErrors(errs, 'Không thể lưu phiếu dịch vụ')) return;
    const p = draft(), { tong, tra } = totals();
    const ok = await UI.confirm({ title: 'Xác nhận lưu phiếu dịch vụ', message: `Lưu phiếu <b>${p.SoPhieuDV}</b> — khách <b>${esc(p.TenKhachHang)}</b>, ${lines.length} dịch vụ.<br>Tổng tiền <b>${fmt.money(tong)}</b> · khách trả trước <b>${fmt.money(tra)}</b> (${htt()}) · còn lại <b>${fmt.money(tong - tra)}</b>.`, ok: 'Lưu phiếu', okIcon: 'save' });
    if (!ok) return;
    DB.d.pdv.push(p);
    if (tra > 0) DB.d.thutien.push({ MaPhieuThuDV: Biz.nextCode('TT', DB.d.thutien, 'MaPhieuThuDV'), SoPhieuDV: p.SoPhieuDV, NgayThu: p.NgayLap, SoTienThu: tra, LoaiThu: 'Trả trước', HinhThucThanhToan: htt(), MaNV_Thu: Auth.user.MaNV, SoDong: null, GhiChu: '' });
    DB.save();
    const r = await UI.dialog({ type: 'success', title: 'Lưu phiếu dịch vụ thành công', message: `Đã lưu phiếu <b>${p.SoPhieuDV}</b>. Các dịch vụ ở tình trạng "Chưa giao".`, buttons: [{ label: 'Lập phiếu mới', value: 'new', primary: true, cancel: true }, { label: 'Theo dõi tình trạng', value: 'track', icon: 'checksq' }, { label: 'In phiếu', value: 'print', icon: 'printer' }] });
    if (r === 'print') printDoc(phieuHtml('pdv', p));
    if (r === 'track') { location.hash = '#/tinh-trang-dv/' + p.SoPhieuDV; return; }
    reset();
  };

  $('#entry').addEventListener('input', (e) => { if (e.target.id === 'txtTraTruoc') traTouched = true; else calc(); });
  $('#cboDichVu').onchange = () => { traTouched = false; calc(); $('#txtSoLuong').focus(); $('#txtSoLuong').select(); };
  $('#dtpNgayLap').onchange = () => { $('#dtpNgayGiao').min = val('dtpNgayLap'); };
  $('#btnThemDong').onclick = addLine;
  $('#entry').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); addLine(); } });
  $('#dgvChiTiet').addEventListener('click', (e) => { const b = e.target.closest('[data-del]'); if (b) { lines.splice(+b.dataset.del, 1); renderLines(); } });
  $('#btnLuuPhieu').onclick = guard(save);
  $('#btnLamMoi').onclick = async () => { if (!lines.length || await UI.confirm({ type: 'warning', title: 'Làm mới phiếu?', message: 'Các dòng đang nhập sẽ bị hủy.', ok: 'Làm mới' })) reset(); };
  $('#btnInPhieu').onclick = () => (lines.length ? printDoc(phieuHtml('pdv', draft(), true)) : UI.alert({ type: 'warning', title: 'Chưa có dữ liệu để in', message: 'Phiếu chưa có dòng dịch vụ nào.' }));
  reset();
  $('#txtKhachHang').focus();
};

/* =========================================================
   Màn hình tra cứu dùng chung (MH09 – MH12)
   ========================================================= */
function lookupScreen(v, cfg) {
  let rows = [];
  v.innerHTML = `<div class="screen">${head(cfg.code)}
    <section class="panel">${ptitle(1, 'Điều kiện tìm kiếm')}<form class="form-grid" id="frmTC" novalidate>${cfg.criteria}</form></section>
    ${actionsBar(btn('btnTim', 'Tìm', 'search', 'btn-primary') + btn('btnLamMoi', 'Làm mới', 'refresh') + '<span class="spacer"></span>' + btn('btnIn', 'In', 'printer') + btn('btnXuatFile', 'Xuất file', 'download'))}
    <section class="panel">${ptitle(3, 'Kết quả tìm kiếm', '<span id="lblSoKetQua"></span>')}
      <div class="table-wrap tall" id="dgvKetQua"></div>
      <div class="result-meta"><span>${cfg.hint || 'Chọn một dòng để xem chi tiết.'}</span><span id="lblTongKQ"></span></div>
    </section></div>`;
  const printable = () => cfg.cols.filter((c) => !c.noPrint);
  const run = async (byUser) => {
    clearErrs(v);
    const errs = cfg.validate ? cfg.validate() : [];
    if (await reportErrors(errs, 'Tiêu chuẩn tra cứu không hợp lệ')) return;
    rows = cfg.filter();
    $('#dgvKetQua').innerHTML = dataTable({ cols: cfg.cols, rows, empty: 'Không tìm thấy kết quả phù hợp với tiêu chuẩn tra cứu.', rowAttr: (r) => `class="clickable ${cfg.rowCls ? cfg.rowCls(r) : ''}" data-k="${esc(r[cfg.key])}" tabindex="0"`, foot: rows.length && cfg.footer ? cfg.footer(rows, cfg.cols.length) : '' });
    $('#lblSoKetQua').textContent = `${rows.length} kết quả`;
    $('#lblTongKQ').innerHTML = cfg.summary ? cfg.summary(rows) : '';
    if (byUser && !rows.length) UI.alert({ type: 'info', title: 'Không tìm thấy kết quả', message: 'Không có dữ liệu thỏa tiêu chuẩn tra cứu. Hãy thử nới rộng điều kiện (khoảng ngày, tên gần đúng…).' });
  };
  $('#btnTim').onclick = () => run(true);
  $('#frmTC').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); run(true); } });
  $('#frmTC').addEventListener('change', (e) => { if (e.target.tagName === 'SELECT' || e.target.type === 'checkbox') run(false); });
  $('#btnLamMoi').onclick = () => { $('#frmTC').reset(); run(false); $('#frmTC input, #frmTC select')?.focus(); };
  $('#btnIn').onclick = () => {
    if (!rows.length) return UI.alert({ type: 'warning', title: 'Không có dữ liệu để in', message: 'Danh sách kết quả đang trống.' });
    printDoc(`<div class="report"><div class="report-title"><h2>${esc(cfg.title.toUpperCase())}</h2><p>Ngày in: ${fmt.date(todayISO())} · Người in: ${esc(Auth.user.TenNV)}</p></div>${dataTable({ cols: printable(), rows, foot: cfg.footer ? cfg.footer(rows, printable().length) : '' })}</div>`);
  };
  $('#btnXuatFile').onclick = () => (rows.length ? exportCSV(`${cfg.file}_${todayISO()}.csv`, printable(), rows, cfg.title) : UI.alert({ type: 'warning', title: 'Không có dữ liệu để xuất', message: 'Danh sách kết quả đang trống.' }));
  onRow($('#dgvKetQua'), (k) => cfg.onRow(k));
  run(false);
  $('#frmTC input')?.focus();
}
const dateRangeCrit = () => field({ id: 'dtpTuNgay', label: 'Từ ngày', html: '<input type="date" id="dtpTuNgay">' }) + field({ id: 'dtpDenNgay', label: 'Đến ngày', html: '<input type="date" id="dtpDenNgay">' });
const moneyRangeCrit = () => field({ id: 'txtTongTu', label: 'Tổng tiền từ (₫)', html: '<input id="txtTongTu" class="money" inputmode="numeric" autocomplete="off">' }) + field({ id: 'txtTongDen', label: 'Tổng tiền đến (₫)', html: '<input id="txtTongDen" class="money" inputmode="numeric" autocomplete="off">' });
function validateRanges() {
  const e = [];
  const a = val('dtpTuNgay'), b = val('dtpDenNgay');
  if (a && b && a > b) e.push({ id: 'dtpDenNgay', msg: '"Đến ngày" phải sau hoặc bằng "Từ ngày".' });
  if ($('#txtTongTu')) { const x = getMoney('txtTongTu'), y = getMoney('txtTongDen'); if (!isNaN(x) && !isNaN(y) && x > y) e.push({ id: 'txtTongDen', msg: '"Tổng tiền đến" phải lớn hơn hoặc bằng "Tổng tiền từ".' }); }
  return e;
}
const inRange = (d) => (!val('dtpTuNgay') || d >= val('dtpTuNgay')) && (!val('dtpDenNgay') || d <= val('dtpDenNgay'));
const inMoney = (n) => { const x = getMoney('txtTongTu'), y = getMoney('txtTongDen'); return (isNaN(x) || n >= x) && (isNaN(y) || n <= y); };
const has = (text, q) => !q || String(text || '').toLowerCase().includes(q.toLowerCase());

/* ---------- MH09 — Tra cứu sản phẩm tồn kho (BM7 – QĐ7) ---------- */
R['tc-ton-kho'] = (v) => lookupScreen(v, {
  code: 'MH09', key: 'MaSP', title: 'Danh sách sản phẩm tồn kho', file: 'ton-kho',
  hint: 'Số lượng tồn tính tại thời điểm tra cứu. Chọn một dòng để xem quá trình nhập – xuất – kiểm kê.',
  criteria: field({ id: 'txtMaSP', label: 'Mã sản phẩm', hint: 'Có thể quét mã vạch', html: '<input id="txtMaSP" autocomplete="off">' })
    + field({ id: 'txtTenSP', label: 'Tên sản phẩm', html: '<input id="txtTenSP" autocomplete="off">' })
    + field({ id: 'cboLoaiSP', label: 'Loại sản phẩm', html: `<select id="cboLoaiSP">${options(DB.d.loaisp.map((l) => [l.MaLoaiSP, l.TenLoaiSP]), '', 'Tất cả')}</select>` })
    + field({ id: 'cboTinhTrang', label: 'Tình trạng', html: `<select id="cboTinhTrang">${options([['Đang kinh doanh'], ['Ngừng kinh doanh']], '', 'Tất cả')}</select>` })
    + field({ id: 'chkSapHet', label: 'Điều kiện thêm', html: '<div class="check-row"><label><input type="checkbox" id="chkSapHet">Chỉ sản phẩm sắp hết (tồn ≤ 3)</label></div>' }),
  filter: () => DB.d.sanpham.filter((s) => has(s.MaSP, val('txtMaSP')) && has(s.TenSP, val('txtTenSP')) && (!val('cboLoaiSP') || s.MaLoaiSP === val('cboLoaiSP')) && (!val('cboTinhTrang') || s.TinhTrang === val('cboTinhTrang')) && (!$('#chkSapHet').checked || s.SoLuongTon <= 3)),
  rowCls: (s) => (s.TinhTrang === 'Đang kinh doanh' && s.SoLuongTon <= 3 ? 'row-warn' : ''),
  cols: [
    { h: 'STT', cls: 'ctr', v: (r, i) => i + 1 },
    { h: 'Mã SP', v: (r) => r.MaSP },
    { h: 'Tên sản phẩm', v: (r) => r.TenSP },
    { h: 'Loại sản phẩm', v: (r) => Biz.spInfo(r).loai },
    { h: 'Đơn vị tính', v: (r) => Biz.spInfo(r).dvt },
    { h: 'Đơn giá mua', cls: 'num', v: (r) => fmt.money(r.DonGiaMua) },
    { h: '% lợi nhuận', cls: 'num', v: (r) => fmt.pct(Biz.spInfo(r).ln) },
    { h: 'Số lượng tồn', cls: 'num', v: (r) => fmt.num(r.SoLuongTon), f: (r) => (r.TinhTrang === 'Đang kinh doanh' && r.SoLuongTon <= 3 ? badge(r.SoLuongTon ? `${fmt.num(r.SoLuongTon)} · sắp hết` : 'Hết hàng', r.SoLuongTon ? 'warn' : 'danger') : fmt.num(r.SoLuongTon)) },
    { h: 'Tình trạng', v: (r) => r.TinhTrang, f: (r) => statusBadge(r.TinhTrang) },
  ],
  summary: (rows) => `Giá trị tồn (theo giá mua): <b>${fmt.money(sum(rows, (s) => s.SoLuongTon * s.DonGiaMua))}</b>`,
  onRow: (k) => showSpHistory(k),
});

/* ---------- MH10 — Tra cứu phiếu mua hàng (BM8) ---------- */
R['tc-phieu-mua'] = (v) => lookupScreen(v, {
  code: 'MH10', key: 'SoPhieuMua', title: 'Danh sách phiếu mua hàng', file: 'phieu-mua',
  criteria: field({ id: 'txtSoPhieu', label: 'Số phiếu', html: '<input id="txtSoPhieu" autocomplete="off">' }) + dateRangeCrit()
    + field({ id: 'cboNhaCungCap', label: 'Nhà cung cấp', cls: 'span-2', html: `<select id="cboNhaCungCap">${options(DB.d.ncc.map((n) => [n.MaNCC, `${n.MaNCC} – ${n.TenNCC}`]), '', 'Tất cả')}</select>` }) + moneyRangeCrit(),
  validate: validateRanges,
  filter: () => DB.d.pmh.map((p) => ({ ...p, _tong: Biz.pmhTong(p) })).filter((p) => has(p.SoPhieuMua, val('txtSoPhieu')) && inRange(p.NgayLap) && (!val('cboNhaCungCap') || p.MaNCC === val('cboNhaCungCap')) && inMoney(p._tong)).sort((a, b) => b.NgayLap.localeCompare(a.NgayLap) || b.SoPhieuMua.localeCompare(a.SoPhieuMua)),
  cols: [
    { h: 'STT', cls: 'ctr', v: (r, i) => i + 1 },
    { h: 'Số phiếu', v: (r) => r.SoPhieuMua },
    { h: 'Ngày lập', cls: 'nowrap', v: (r) => fmt.date(r.NgayLap) },
    { h: 'Mã NCC', v: (r) => r.MaNCC },
    { h: 'Nhà cung cấp', v: (r) => Biz.ncc(r.MaNCC)?.TenNCC },
    { h: 'Tổng tiền', cls: 'num', v: (r) => fmt.money(r._tong) },
    { h: '', noPrint: true, cls: 'ctr', f: () => `<span class="btn btn-xs">${icon('eye', 14)}Xem</span>` },
  ],
  footer: (rows, n) => `<tr><td colspan="5">Tổng cộng (${rows.length} phiếu)</td><td class="num">${fmt.money(sum(rows, (r) => r._tong))}</td>${n > 6 ? '<td></td>' : ''}</tr>`,
  onRow: (k) => showPhieu('pmh', k),
});

/* ---------- MH11 — Tra cứu phiếu bán hàng (BM9) ---------- */
R['tc-phieu-ban'] = (v) => lookupScreen(v, {
  code: 'MH11', key: 'SoPhieuBan', title: 'Danh sách phiếu bán hàng', file: 'phieu-ban',
  criteria: field({ id: 'txtSoPhieu', label: 'Số phiếu', html: '<input id="txtSoPhieu" autocomplete="off">' }) + dateRangeCrit()
    + field({ id: 'txtKhachHang', label: 'Khách hàng', html: '<input id="txtKhachHang" autocomplete="off">' })
    + field({ id: 'cboPhuongThuc', label: 'Phương thức thanh toán', html: `<select id="cboPhuongThuc">${options([['Tiền mặt'], ['Chuyển khoản']], '', 'Tất cả')}</select>` }) + moneyRangeCrit(),
  validate: validateRanges,
  filter: () => DB.d.pbh.filter((p) => has(p.SoPhieuBan, val('txtSoPhieu')) && inRange(p.NgayLap) && has(p.TenKhachHang, val('txtKhachHang')) && (!val('cboPhuongThuc') || p.PhuongThucThanhToan === val('cboPhuongThuc')) && inMoney(p.TongTien)).sort((a, b) => b.NgayLap.localeCompare(a.NgayLap) || b.SoPhieuBan.localeCompare(a.SoPhieuBan)),
  cols: [
    { h: 'STT', cls: 'ctr', v: (r, i) => i + 1 },
    { h: 'Số phiếu', v: (r) => r.SoPhieuBan },
    { h: 'Ngày lập', cls: 'nowrap', v: (r) => fmt.date(r.NgayLap) },
    { h: 'Khách hàng', v: (r) => r.TenKhachHang },
    { h: 'Tổng tiền', cls: 'num', v: (r) => fmt.money(r.TongTien) },
    { h: 'Phương thức thanh toán', v: (r) => r.PhuongThucThanhToan },
    { h: '', noPrint: true, cls: 'ctr', f: () => `<span class="btn btn-xs">${icon('eye', 14)}Xem</span>` },
  ],
  summary: (rows) => `Tổng doanh thu các phiếu: <b>${fmt.money(sum(rows, (r) => r.TongTien))}</b>`,
  onRow: (k) => showPhieu('pbh', k),
});

/* ---------- MH12 — Tra cứu phiếu dịch vụ (BM10 – QĐ10) ---------- */
R['tc-phieu-dv'] = (v) => lookupScreen(v, {
  code: 'MH12', key: 'SoPhieuDV', title: 'Danh sách phiếu dịch vụ', file: 'phieu-dich-vu',
  criteria: field({ id: 'txtSoPhieu', label: 'Số phiếu', html: '<input id="txtSoPhieu" autocomplete="off">' }) + dateRangeCrit()
    + field({ id: 'txtKhachHang', label: 'Khách hàng (tên / SĐT)', html: '<input id="txtKhachHang" autocomplete="off">' })
    + field({ id: 'cboTinhTrang', label: 'Tình trạng phiếu', html: `<select id="cboTinhTrang">${options([['Hoàn thành'], ['Chưa hoàn thành']], '', 'Tất cả')}</select>` }),
  validate: validateRanges,
  filter: () => DB.d.pdv.map((p) => ({ ...p, ...Biz.pdvCalc(p) })).filter((p) => has(p.SoPhieuDV, val('txtSoPhieu')) && inRange(p.NgayLap) && (has(p.TenKhachHang, val('txtKhachHang')) || has(p.SoDienThoai, val('txtKhachHang'))) && (!val('cboTinhTrang') || p.tinhTrang === val('cboTinhTrang'))).sort((a, b) => b.NgayLap.localeCompare(a.NgayLap) || b.SoPhieuDV.localeCompare(a.SoPhieuDV)),
  cols: [
    { h: 'STT', cls: 'ctr', v: (r, i) => i + 1 },
    { h: 'Số phiếu', v: (r) => r.SoPhieuDV },
    { h: 'Ngày lập', cls: 'nowrap', v: (r) => fmt.date(r.NgayLap) },
    { h: 'Khách hàng', v: (r) => r.TenKhachHang },
    { h: 'Tổng tiền', cls: 'num', v: (r) => fmt.money(r.tong) },
    { h: 'Trả trước', cls: 'num', v: (r) => fmt.money(r.traTruoc) },
    { h: 'Còn lại', cls: 'num', v: (r) => fmt.money(r.conLai) },
    { h: 'Tình trạng', v: (r) => r.tinhTrang, f: (r) => statusBadge(r.tinhTrang) },
    { h: '', noPrint: true, cls: 'nowrap', f: (r) => `<a class="btn btn-xs" href="#/tinh-trang-dv/${r.SoPhieuDV}">${icon('checksq', 14)}Cập nhật tình trạng</a>` },
  ],
  summary: (rows) => `${rows.filter((r) => r.tinhTrang !== 'Hoàn thành').length} phiếu chưa hoàn thành`,
  onRow: (k) => showPhieu('pdv', k),
});

/* =========================================================
   MH13 — Tình trạng phiếu dịch vụ (BM11 – QĐ11)
   ========================================================= */
R['tinh-trang-dv'] = (v, param) => {
  let sel = null;
  v.innerHTML = `<div class="screen">${head('MH13')}
    <section class="panel">${ptitle(1, 'Tìm dịch vụ')}
      <form class="form-grid" id="frmTC" novalidate>
        ${field({ id: 'txtTimPhieu', label: 'Số phiếu / khách hàng / SĐT', html: `<input type="search" id="txtTimPhieu" value="${esc(param || '')}" autocomplete="off">` })}
        ${field({ id: 'cboLocTinhTrang', label: 'Tình trạng dòng dịch vụ', html: `<select id="cboLocTinhTrang">${options([['', 'Tất cả'], ['Chưa giao'], ['Đã giao']], param ? '' : 'Chưa giao')}</select>` })}
        ${field({ id: 'chkQuaHan', label: 'Điều kiện thêm', html: '<div class="check-row"><label><input type="checkbox" id="chkQuaHan">Chỉ dòng quá hạn giao</label></div>' })}
      </form>
    </section>
    ${actionsBar(btn('btnTim', 'Tìm', 'search', 'btn-primary') + btn('btnLamMoi', 'Làm mới', 'refresh') + '<span class="spacer"></span>' + `<a class="btn" href="#/phieu-dich-vu">${icon('file', 16)}Lập phiếu dịch vụ</a><a class="btn" href="#/tc-phieu-dv">${icon('search', 16)}Tra cứu phiếu dịch vụ</a>`)}
    <section class="panel">${ptitle(3, 'Danh sách dịch vụ', '<span id="lblSoDong"></span>')}
      <div id="lblTinhTrangPhieu"></div>
      <div class="table-wrap tall" id="dgvDichVu"></div>
      <p class="note">${icon('info', 16)}Chọn "Đã giao" khi bàn giao cho khách, hệ thống sẽ báo số tiền còn phải thu. Chọn một dòng để xem lịch sử.</p>
      <h3>Lịch sử tình trạng <span id="lblDongChon" class="hint"></span></h3>
      <div class="table-wrap" id="dgvLichSu"></div>
    </section></div>`;

  const flat = () => {
    const q = val('txtTimPhieu').toLowerCase(), st = val('cboLocTinhTrang'), qh = $('#chkQuaHan').checked, t = todayISO();
    return DB.d.pdv.flatMap((p) => p.ct.map((c) => ({ p, c, k: `${p.SoPhieuDV}|${c.SoDong}` })))
      .filter(({ p, c }) => (!q || p.SoPhieuDV.toLowerCase() === q || p.SoPhieuDV.toLowerCase().includes(q) || p.TenKhachHang.toLowerCase().includes(q) || p.SoDienThoai.includes(q))
        && (!st || c.TinhTrang === st) && (!qh || (c.TinhTrang === 'Chưa giao' && c.NgayGiaoDuKien < t)))
      .sort((a, b) => (a.c.TinhTrang === b.c.TinhTrang ? 0 : a.c.TinhTrang === 'Chưa giao' ? -1 : 1) || a.c.NgayGiaoDuKien.localeCompare(b.c.NgayGiaoDuKien) || a.k.localeCompare(b.k));
  };
  const render = () => {
    const rows = flat();
    $('#lblSoDong').textContent = `${rows.length} dòng dịch vụ`;
    const exact = DB.d.pdv.find((p) => p.SoPhieuDV.toLowerCase() === val('txtTimPhieu').toLowerCase());
    if (exact) {
      const c = Biz.pdvCalc(exact);
      $('#lblTinhTrangPhieu').innerHTML = `<div class="info-box" style="margin:0 0 10px;flex-wrap:wrap;gap:6px 18px">${icon('file', 18)}<span><b>${exact.SoPhieuDV}</b> · ${esc(exact.TenKhachHang)} · ${esc(exact.SoDienThoai)}</span><span>Tổng tiền: <b>${fmt.money(c.tong)}</b></span><span>Đã thu: <b>${fmt.money(c.daThu)}</b></span><span>Còn phải thu: <b>${fmt.money(c.chuaThu)}</b></span><span>Tình trạng phiếu: ${statusBadge(c.tinhTrang)}</span></div>`;
    } else $('#lblTinhTrangPhieu').innerHTML = '';
    const canRev = Biz.canReverse(Auth.user);
    $('#dgvDichVu').innerHTML = dataTable({
      cols: [
        { h: 'STT', cls: 'ctr', v: (r, i) => i + 1 },
        { h: 'Số phiếu', v: (r) => r.p.SoPhieuDV },
        { h: 'Khách hàng', f: (r) => `${esc(r.p.TenKhachHang)}<br><small class="hint">${esc(r.p.SoDienThoai)}</small>` },
        { h: 'Loại dịch vụ', f: (r) => `${esc(Biz.dv(r.c.MaDichVu)?.TenDichVu)} <small class="hint">× ${r.c.SoLuong}</small>` },
        { h: 'Ngày giao dự kiến', f: (r) => `<span class="nowrap">${fmt.date(r.c.NgayGiaoDuKien)}</span><br>${dueBadge(r.c.NgayGiaoDuKien, r.c.TinhTrang === 'Đã giao')}` },
        { h: 'Còn phải thu', cls: 'num', f: (r) => { const d = Biz.lineDue(r.p, r.c); return d ? `<b style="color:var(--accent-ink)">${fmt.money(d)}</b>` : '—'; } },
        { h: 'Chưa giao', cls: 'ctr', f: (r) => `<input type="radio" name="tt_${r.k}" value="Chưa giao" data-k="${r.k}" ${r.c.TinhTrang === 'Chưa giao' ? 'checked' : ''} ${r.c.TinhTrang === 'Đã giao' && !canRev ? 'title="Cần quyền chuyển ngược"' : ''} aria-label="Chưa giao">` },
        { h: 'Đã giao', cls: 'ctr', f: (r) => `<input type="radio" name="tt_${r.k}" value="Đã giao" data-k="${r.k}" ${r.c.TinhTrang === 'Đã giao' ? 'checked' : ''} aria-label="Đã giao">` },
        { h: 'Ghi chú', f: (r) => `<input class="note-in" data-k="${r.k}" value="${esc(r.c.GhiChu || '')}" maxlength="255" placeholder="Thêm ghi chú…" aria-label="Ghi chú">` },
        { h: 'Phiếu', f: (r) => statusBadge(Biz.pdvCalc(r.p).tinhTrang) },
      ], rows, empty: 'Không có dòng dịch vụ phù hợp.', rowAttr: rowAttr('k', (r) => r.k === sel),
    });
    renderHistory();
  };
  const renderHistory = () => {
    if (!sel) { $('#dgvLichSu').innerHTML = '<div class="empty">Chọn một dòng dịch vụ để xem lịch sử.</div>'; $('#lblDongChon').textContent = ''; return; }
    const [so, dong] = sel.split('|');
    $('#lblDongChon').textContent = `— phiếu ${so}, dòng ${dong}`;
    const hs = DB.d.lichsu.filter((h) => h.SoPhieuDV === so && h.SoDong === +dong).sort((a, b) => b.ThoiDiemCapNhat.localeCompare(a.ThoiDiemCapNhat));
    $('#dgvLichSu').innerHTML = dataTable({
      cols: [
        { h: 'Thời điểm', cls: 'nowrap', v: (h) => fmt.datetime(h.ThoiDiemCapNhat) },
        { h: 'Người thực hiện', v: (h) => Biz.nvName(h.MaNV) },
        { h: 'Thay đổi', f: (h) => `${statusBadge(h.TinhTrangCu)} → ${statusBadge(h.TinhTrangMoi)}` },
        { h: 'Lý do', v: (h) => h.LyDo || '—' },
      ], rows: hs, empty: 'Dòng dịch vụ chưa có thay đổi tình trạng.',
    });
  };
  const find = (k) => { const [so, dong] = k.split('|'); const p = DB.d.pdv.find((x) => x.SoPhieuDV === so); return { p, c: p?.ct.find((x) => x.SoDong === +dong) }; };
  const pushHist = (p, c, cu, moi, lyDo = '') => DB.d.lichsu.push({ MaLichSu: DB.d.lichsu.reduce((m, h) => Math.max(m, h.MaLichSu), 0) + 1, SoPhieuDV: p.SoPhieuDV, SoDong: c.SoDong, MaNV: Auth.user.MaNV, ThoiDiemCapNhat: nowISO(), TinhTrangCu: cu, TinhTrangMoi: moi, LyDo: lyDo });
  const change = async (k, moi) => {
    const { p, c } = find(k);
    if (!c || c.TinhTrang === moi) return;
    const ten = Biz.dv(c.MaDichVu)?.TenDichVu;
    sel = k;
    if (moi === 'Đã giao') {
      const due = Biz.lineDue(p, c);
      const r = await UI.dialog({
        type: 'confirm', title: 'Giao dịch vụ cho khách',
        message: `Giao <b>${esc(ten)}</b> (phiếu ${p.SoPhieuDV}, dòng ${c.SoDong}) cho khách <b>${esc(p.TenKhachHang)}</b>.<br>Số tiền còn phải thanh toán: <b style="color:var(--accent-ink);font-size:16px">${fmt.money(due)}</b>`,
        input: due > 0 ? { type: 'select', label: 'Hình thức thanh toán', options: [['Tiền mặt'], ['Chuyển khoản']], value: 'Tiền mặt' } : undefined,
        buttons: [{ label: due > 0 ? 'Đã thu tiền và giao' : 'Xác nhận giao', value: true, primary: true }, { label: 'Hủy', value: false, cancel: true }],
      });
      if (!(due > 0 ? r.value : r)) return;
      if (due > 0) DB.d.thutien.push({ MaPhieuThuDV: Biz.nextCode('TT', DB.d.thutien, 'MaPhieuThuDV'), SoPhieuDV: p.SoPhieuDV, NgayThu: todayISO(), SoTienThu: due, LoaiThu: 'Thu còn lại', HinhThucThanhToan: r.input, MaNV_Thu: Auth.user.MaNV, SoDong: c.SoDong, GhiChu: '' });
      c.TinhTrang = 'Đã giao'; pushHist(p, c, 'Chưa giao', 'Đã giao'); DB.save();
      if (Biz.pdvCalc(p).tinhTrang === 'Hoàn thành') UI.toast(`Phiếu ${p.SoPhieuDV} đã HOÀN THÀNH — tất cả dịch vụ đã giao.`);
      else UI.toast(`Đã giao "${ten}"${due ? ` và thu ${fmt.money(due)}` : ''}.`);
    } else {
      const u = Auth.user;
      if (!Biz.canReverse(u)) {
        await UI.alert({ type: 'error', title: 'Không đủ quyền', message: 'Việc chuyển từ "Đã giao" về "Chưa giao" chỉ người có quyền mới được thực hiện.', details: [`Tài khoản ${u.TenNV} (${u.VaiTro}) chưa được cấp quyền chuyển ngược.`] });
        return;
      }
      const r = await UI.dialog({ type: 'warning', title: 'Chuyển về "Chưa giao"', message: `Chuyển <b>${esc(ten)}</b> (phiếu ${p.SoPhieuDV}, dòng ${c.SoDong}) từ "Đã giao" về "Chưa giao".<br>Số tiền đã thu không thay đổi.`, input: { label: 'Lý do chuyển ngược', required: true, placeholder: 'Ví dụ: Khách gửi lại để chỉnh sửa kích cỡ' }, buttons: [{ label: 'Xác nhận', value: true, primary: true }, { label: 'Hủy', value: false, cancel: true }] });
      if (!r.value) return;
      c.TinhTrang = 'Chưa giao'; pushHist(p, c, 'Đã giao', 'Chưa giao', r.input); DB.save();
      UI.toast(`Đã chuyển "${ten}" về "Chưa giao".`);
    }
  };
  const grid = $('#dgvDichVu');
  grid.addEventListener('change', async (e) => {
    const t = e.target;
    if (t.matches('input[type=radio][data-k]')) { await change(t.dataset.k, t.value); render(); }
    if (t.matches('input.note-in')) { const { c } = find(t.dataset.k); c.GhiChu = t.value.trim(); DB.save(); UI.toast('Đã lưu ghi chú.'); }
  });
  onRow(grid, (k) => { sel = k; $$('#dgvDichVu tr.selected').forEach((tr) => tr.classList.remove('selected')); grid.querySelector(`tr[data-k="${k}"]`)?.classList.add('selected'); renderHistory(); });
  $('#btnTim').onclick = render;
  $('#frmTC').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); render(); } });
  $('#frmTC').addEventListener('change', render);
  $('#txtTimPhieu').addEventListener('input', render);
  $('#btnLamMoi').onclick = () => { $('#txtTimPhieu').value = ''; $('#cboLocTinhTrang').value = 'Chưa giao'; $('#chkQuaHan').checked = false; sel = null; render(); };
  render();
  $('#txtTimPhieu').focus();
};

/* =========================================================
   MH14 — Lập phiếu kiểm kê kho (BM12 – QĐ12)
   ========================================================= */
R['kiem-ke'] = (v) => {
  let counts = {};
  const prods = () => DB.d.sanpham.filter((s) => s.TinhTrang === 'Đang kinh doanh' || s.SoLuongTon > 0);
  v.innerHTML = `<div class="screen">${head('MH14')}
    <section class="panel">${ptitle(1, 'Thông tin phiếu kiểm kê')}
      <div class="form-grid">
        ${field({ id: 'txtSoPhieu', label: 'Số phiếu', hint: 'Tự phát sinh', html: '<input id="txtSoPhieu" readonly tabindex="-1">' })}
        ${field({ id: 'dtpNgayKiemKe', label: 'Ngày kiểm kê', req: true, html: `<input type="date" id="dtpNgayKiemKe" max="${todayISO()}">` })}
        ${field({ id: 'lblNguoiThucHien', label: 'Người thực hiện', html: out('lblNguoiThucHien') })}
        ${field({ id: 'txtGhiChu', label: 'Ghi chú', html: '<input id="txtGhiChu" maxlength="255" autocomplete="off">' })}
      </div>
      <h3>Lọc nhanh sản phẩm</h3>
      <div class="toolbar"><input type="search" id="txtLocSP" placeholder="Mã hoặc tên sản phẩm…" aria-label="Lọc sản phẩm"><select id="cboLoaiSP" aria-label="Loại sản phẩm">${options(DB.d.loaisp.map((l) => [l.MaLoaiSP, l.TenLoaiSP]), '', 'Tất cả loại')}</select></div>
    </section>
    ${actionsBar(btn('btnLuuPhieu', 'Lưu phiếu', 'save', 'btn-primary') + btn('btnLamMoi', 'Làm mới', 'refresh') + btn('btnInPhieu', 'In phiếu', 'printer'))}
    <section class="panel">${ptitle(3, 'Bảng kiểm kê', '<span id="lblTongHop"></span>')}
      <div class="table-wrap tall" id="dgvKiemKe"></div>
      <p class="note">${icon('info', 16)}Chênh lệch = Tồn thực tế − Tồn hệ thống; nếu khác 0 bắt buộc ghi lý do. Phiếu kiểm kê không làm thay đổi số lượng tồn kho trên hệ thống.</p>
      <h3>Danh sách phiếu kiểm kê đã lập</h3>
      <div class="table-wrap" id="dgvDanhSachPhieu"></div>
    </section></div>`;

  const diffOf = (s) => { const t = counts[s.MaSP]?.tt; return t === '' || t == null || isNaN(+t) ? null : +(+t - s.SoLuongTon).toFixed(3); };
  const diffCell = (d) => (d == null ? '—' : d === 0 ? '0' : (d > 0 ? '+' : '') + fmt.num(d));
  const summary = () => {
    const ds = prods().map(diffOf); const n = ds.filter((d) => d !== null && d !== 0).length;
    $('#lblTongHop').innerHTML = `${prods().length} sản phẩm · ${n ? `<span style="color:var(--warn);font-weight:700">${n} sản phẩm chênh lệch</span>` : 'không có chênh lệch'}`;
  };
  const renderGrid = () => {
    const q = val('txtLocSP').toLowerCase(), l = val('cboLoaiSP');
    const rows = prods().filter((s) => (!q || `${s.MaSP} ${s.TenSP}`.toLowerCase().includes(q)) && (!l || s.MaLoaiSP === l));
    $('#dgvKiemKe').innerHTML = dataTable({
      cols: [
        { h: 'STT', cls: 'ctr', v: (r, i) => i + 1 },
        { h: 'Sản phẩm', f: (s) => `<b>${s.MaSP}</b> – ${esc(s.TenSP)}` },
        { h: 'ĐVT', v: (s) => Biz.spInfo(s).dvt },
        { h: 'Tồn hệ thống', cls: 'num', v: (s) => fmt.num(s.SoLuongTon) },
        { h: 'Tồn thực tế', f: (s) => `<input type="number" class="num" min="0" step="any" id="tt_${s.MaSP}" data-sp="${s.MaSP}" value="${esc(counts[s.MaSP].tt)}" style="max-width:110px" aria-label="Tồn thực tế ${esc(s.TenSP)}">` },
        { h: 'Chênh lệch', cls: 'num', f: (s) => diffCell(diffOf(s)) },
        { h: 'Lý do chênh lệch', f: (s) => `<input id="ly_${s.MaSP}" data-ly="${s.MaSP}" value="${esc(counts[s.MaSP].ly)}" maxlength="255" placeholder="${diffOf(s) ? 'Bắt buộc nhập lý do' : ''}" aria-label="Lý do chênh lệch ${esc(s.TenSP)}">` },
      ], rows, empty: 'Không có sản phẩm phù hợp.',
    });
    $$('#dgvKiemKe tbody tr').forEach((tr) => { const inp = tr.querySelector('[data-sp]'); if (inp) paintRow(inp.dataset.sp, tr); });
    summary();
  };
  const paintRow = (ma, tr) => {
    const s = Biz.sp(ma), d = diffOf(s), cell = tr.children[5];
    cell.textContent = diffCell(d);
    cell.className = 'num ' + (d < 0 ? 'diff-neg' : d > 0 ? 'diff-pos' : '');
    tr.classList.toggle('row-warn', !!d);
    tr.querySelector('[data-ly]').placeholder = d ? 'Bắt buộc nhập lý do' : '';
  };
  const renderList = () => {
    const list = [...DB.d.pkk].sort((a, b) => b.SoPhieuKK.localeCompare(a.SoPhieuKK));
    const me = Auth.user;
    $('#dgvDanhSachPhieu').innerHTML = dataTable({
      cols: [
        { h: 'Số phiếu', v: (p) => p.SoPhieuKK },
        { h: 'Ngày kiểm kê', cls: 'nowrap', v: (p) => fmt.date(p.NgayKiemKe) },
        { h: 'Người kiểm kê', v: (p) => Biz.nvName(p.MaNV_KiemKe) },
        { h: 'Số SP', cls: 'num', v: (p) => p.ct.length },
        { h: 'SP chênh lệch', cls: 'num', v: (p) => p.ct.filter((c) => c.TonThucTe !== c.TonHeThong).length },
        { h: 'Trạng thái', f: (p) => statusBadge(p.TrangThaiXacNhan) },
        { h: 'Người xác nhận', v: (p) => (p.MaNV_XacNhan ? `${Biz.nvName(p.MaNV_XacNhan)} (${fmt.datetime(p.NgayXacNhan)})` : '—') },
        { h: '', cls: 'nowrap', f: (p) => `<button class="btn btn-xs" data-view="${p.SoPhieuKK}">${icon('eye', 14)}Xem</button> ${p.TrangThaiXacNhan === 'Chờ xác nhận' ? `<button class="btn btn-xs btn-teal" data-ok="${p.SoPhieuKK}" ${Auth.isManager() && p.MaNV_KiemKe !== me.MaNV ? '' : 'disabled title="Cần Quản lý khác người kiểm kê"'}>${icon('check', 14)}Xác nhận</button>` : ''}` },
      ], rows: list, empty: 'Chưa có phiếu kiểm kê.', rowAttr: (p) => `class="clickable" data-k="${p.SoPhieuKK}" tabindex="0"`,
    });
  };
  const reset = () => {
    counts = {}; prods().forEach((s) => (counts[s.MaSP] = { tt: s.SoLuongTon, ly: '' }));
    $('#txtSoPhieu').value = Biz.nextCode('KK', DB.d.pkk, 'SoPhieuKK');
    $('#dtpNgayKiemKe').value = todayISO();
    $('#lblNguoiThucHien').textContent = `${Auth.user.TenNV} (${Auth.user.MaNV})`;
    $('#txtGhiChu').value = ''; $('#txtLocSP').value = ''; $('#cboLoaiSP').value = '';
    clearErrs(v); renderGrid(); renderList();
  };
  const draft = () => ({ SoPhieuKK: val('txtSoPhieu'), NgayKiemKe: val('dtpNgayKiemKe'), MaNV_KiemKe: Auth.user.MaNV, TrangThaiXacNhan: 'Chờ xác nhận', MaNV_XacNhan: null, NgayXacNhan: null, GhiChu: val('txtGhiChu'), ct: prods().map((s) => ({ MaSP: s.MaSP, TonHeThong: s.SoLuongTon, TonThucTe: +counts[s.MaSP].tt, LyDoChenhLech: counts[s.MaSP].ly.trim() })) });
  const save = async () => {
    clearErrs(v);
    const errs = [];
    if (!val('dtpNgayKiemKe')) errs.push({ id: 'dtpNgayKiemKe', msg: 'Ngày kiểm kê không được để trống.' });
    prods().forEach((s) => {
      const c = counts[s.MaSP], d = diffOf(s);
      if (c.tt === '' || isNaN(+c.tt) || +c.tt < 0) errs.push({ id: `tt_${s.MaSP}`, msg: `${s.MaSP}: tồn thực tế phải là số ≥ 0.` });
      else if (d !== 0 && !c.ly.trim()) errs.push({ id: `ly_${s.MaSP}`, msg: `${s.MaSP}: chênh lệch ${diffCell(d)} — bắt buộc ghi lý do.` });
    });
    if (errs.length) { $('#txtLocSP').value = ''; $('#cboLoaiSP').value = ''; renderGrid(); }
    if (await reportErrors(errs, 'Không thể lưu phiếu kiểm kê')) return;
    const p = draft(), n = p.ct.filter((c) => c.TonThucTe !== c.TonHeThong).length;
    const ok = await UI.confirm({ title: 'Xác nhận lưu phiếu kiểm kê', message: `Lưu phiếu <b>${p.SoPhieuKK}</b> với ${p.ct.length} sản phẩm, <b>${n}</b> sản phẩm chênh lệch?<br>Phiếu kiểm kê không làm thay đổi tồn kho trên hệ thống.`, ok: 'Lưu phiếu', okIcon: 'save' });
    if (!ok) return;
    DB.d.pkk.push(p); DB.save();
    const r = await UI.dialog({ type: 'success', title: 'Lưu phiếu kiểm kê thành công', message: `Đã lưu phiếu <b>${p.SoPhieuKK}</b> ở trạng thái "Chờ xác nhận".`, buttons: [{ label: 'Đóng', value: 'close', primary: true, cancel: true }, { label: 'In phiếu', value: 'print', icon: 'printer' }] });
    if (r === 'print') printDoc(phieuHtml('pkk', p));
    reset();
  };
  const confirmPhieu = async (so) => {
    const p = DB.d.pkk.find((x) => x.SoPhieuKK === so), me = Auth.user;
    if (!Auth.isManager()) return UI.alert({ type: 'error', title: 'Không đủ quyền', message: 'Chỉ Quản lý mới được xác nhận phiếu kiểm kê.' });
    if (p.MaNV_KiemKe === me.MaNV) return UI.alert({ type: 'error', title: 'Không thể xác nhận', message: 'Người xác nhận phải khác người kiểm kê.' });
    if (!(await UI.confirm({ title: 'Xác nhận phiếu kiểm kê', message: `Xác nhận phiếu <b>${so}</b>? Sau khi xác nhận, số liệu phiếu không được sửa.`, ok: 'Xác nhận' }))) return;
    Object.assign(p, { TrangThaiXacNhan: 'Đã xác nhận', MaNV_XacNhan: me.MaNV, NgayXacNhan: nowISO() }); DB.save();
    UI.toast(`Đã xác nhận phiếu ${so}.`); renderList();
  };

  const grid = $('#dgvKiemKe');
  grid.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.sp) { counts[t.dataset.sp].tt = t.value; setErr(t.id, ''); paintRow(t.dataset.sp, t.closest('tr')); summary(); }
    if (t.dataset.ly) { counts[t.dataset.ly].ly = t.value; setErr(t.id, ''); }
  });
  $('#txtLocSP').addEventListener('input', renderGrid);
  $('#cboLoaiSP').addEventListener('change', renderGrid);
  $('#dgvDanhSachPhieu').addEventListener('click', (e) => { const a = e.target.closest('[data-view]'), b = e.target.closest('[data-ok]'); if (a) showPhieu('pkk', a.dataset.view); if (b) confirmPhieu(b.dataset.ok); });
  onRow($('#dgvDanhSachPhieu'), (k) => showPhieu('pkk', k));
  $('#btnLuuPhieu').onclick = guard(save);
  $('#btnLamMoi').onclick = async () => { if (await UI.confirm({ type: 'warning', title: 'Làm mới phiếu kiểm kê?', message: 'Số liệu tồn thực tế đang nhập sẽ được đặt lại bằng tồn hệ thống.', ok: 'Làm mới' })) reset(); };
  $('#btnInPhieu').onclick = () => printDoc(phieuHtml('pkk', draft(), true));
  reset();
};

/* =========================================================
   MH15 — Báo cáo tồn kho (BM13 – QĐ13)
   ========================================================= */
function reportShell(v, code, onMake) {
  const now = new Date();
  v.innerHTML = `<div class="screen">${head(code)}
    <section class="panel">${ptitle(1, 'Kỳ báo cáo')}
      <div class="form-grid">
        ${field({ id: 'cboThang', label: 'Tháng', req: true, html: `<select id="cboThang">${options(monthOptions(), now.getMonth() + 1)}</select>` })}
        ${field({ id: 'cboNam', label: 'Năm', req: true, html: `<select id="cboNam">${options(yearOptions(), now.getFullYear())}</select>` })}
      </div>
    </section>
    ${actionsBar(btn('btnLapBaoCao', 'Lập báo cáo', 'bar', 'btn-primary') + '<span class="spacer"></span>' + btn('btnIn', 'In', 'printer') + btn('btnXuatFile', 'Xuất file', 'download'))}
    <section class="panel"><div id="rpt"></div></section></div>`;
  let data = null;
  const make = async (busy) => {
    const m = +val('cboThang'), y = +val('cboNam');
    const run = () => onMake(m, y);
    data = busy ? await UI.busy(`Đang tổng hợp số liệu tháng ${m}/${y}…`, async () => run()) : run();
  };
  $('#btnLapBaoCao').onclick = () => make(true);
  $('#btnIn').onclick = () => (data ? printDoc($('#rptDoc').outerHTML) : null);
  $('#btnXuatFile').onclick = () => data && data.export();
  make(false);
}

R['bc-ton-kho'] = (v) => reportShell(v, 'MH15', (m, y) => {
  const rows = Biz.tonKhoThang(m, y);
  const neg = rows.filter((r) => r.tonCuoi < 0);
  const future = `${y}-${String(m).padStart(2, '0')}` > todayISO().slice(0, 7);
  const cols = [
    { h: 'STT', cls: 'ctr', v: (r, i) => i + 1 },
    { h: 'Sản phẩm', v: (r) => `${r.sp.MaSP} – ${r.sp.TenSP}` },
    { h: 'Tồn đầu', cls: 'num', v: (r) => fmt.num(r.tonDau) },
    { h: 'Số lượng mua vào', cls: 'num', v: (r) => fmt.num(r.mua) },
    { h: 'Số lượng bán ra', cls: 'num', v: (r) => fmt.num(r.ban) },
    { h: 'Tồn cuối', cls: 'num', v: (r) => fmt.num(r.tonCuoi), f: (r) => (r.tonCuoi < 0 ? `<b style="color:var(--danger)">${fmt.num(r.tonCuoi)}</b>` : `<b>${fmt.num(r.tonCuoi)}</b>`) },
    { h: 'Đơn vị tính', v: (r) => r.dvt },
  ];
  $('#rpt').innerHTML = `<div class="report" id="rptDoc">
    <div class="report-title"><h2>BÁO CÁO TỒN KHO</h2><p>Tháng: <b>${m}</b> &nbsp;&nbsp; Năm: <b>${y}</b></p></div>
    ${future ? `<div class="info-box warn no-print">${icon('alert', 18)}Kỳ báo cáo chưa diễn ra; tồn đầu kỳ bằng tồn hiện tại.</div>` : ''}
    ${neg.length ? `<div class="info-box warn">${icon('alert', 18)}Cảnh báo: ${neg.length} sản phẩm có tồn cuối âm — cần kiểm tra lại chứng từ (tồn kho không được âm).</div>` : ''}
    <div class="table-wrap tall" style="margin-top:10px" id="tblBaoCao">${dataTable({ cols, rows, empty: 'Không có sản phẩm phát sinh tồn kho trong kỳ.' })}</div>
    <div class="result-meta"><span id="lblTongHop">${rows.length} sản phẩm · tồn cuối kỳ này là tồn đầu kỳ kế tiếp · không cộng chênh lệch kiểm kê</span><span>Lập ngày ${fmt.date(todayISO())} · ${esc(Auth.user.TenNV)}</span></div>
  </div>`;
  return { export: () => exportCSV(`bao-cao-ton-kho_${y}-${String(m).padStart(2, '0')}.csv`, cols, rows, `BÁO CÁO TỒN KHO – Tháng ${m}/${y}`) };
});

/* =========================================================
   MH16 — Báo cáo doanh thu (BM14 – QĐ14)
   ========================================================= */
function compactMoney(n) { if (n >= 1e9) return (+(n / 1e9).toFixed(1)).toLocaleString('vi-VN') + ' tỷ'; if (n >= 1e6) return (+(n / 1e6).toFixed(1)).toLocaleString('vi-VN') + ' tr'; if (n >= 1e3) return Math.round(n / 1e3) + 'k'; return String(n); }
function revenueChart(m, y, ban, dv) {
  const days = new Date(y, m, 0).getDate(), map = {};
  ban.rows.forEach((r) => ((map[+r.ngay.slice(8)] ||= { b: 0, d: 0 }).b = r.doanhThu));
  dv.rows.forEach((r) => ((map[+r.ngay.slice(8)] ||= { b: 0, d: 0 }).d = r.doanhThu));
  const max = Math.max(1, ...Object.values(map).map((x) => x.b + x.d));
  const W = 900, H = 230, pl = 56, pr = 8, pt = 12, pb = 26, ch = H - pt - pb, cw = (W - pl - pr) / days, bw = Math.max(5, cw * 0.62);
  let g = '';
  for (let i = 0; i <= 4; i++) { const yy = pt + ch - (ch * i) / 4; g += `<line x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}" stroke="#f1ebdd"/><text x="${pl - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#8c8170">${compactMoney((max * i) / 4)}</text>`; }
  for (let d = 1; d <= days; d++) {
    const x = pl + (d - 1) * cw + (cw - bw) / 2, v = map[d] || { b: 0, d: 0 };
    const hb = (v.b / max) * ch, hd = (v.d / max) * ch;
    if (v.b) g += `<rect x="${x}" y="${pt + ch - hb}" width="${bw}" height="${hb}" rx="2" fill="#c9a14a"><title>${d}/${m}: bán hàng ${fmt.money(v.b)}</title></rect>`;
    if (v.d) g += `<rect x="${x}" y="${pt + ch - hb - hd}" width="${bw}" height="${hd}" rx="2" fill="#4a3f2c"><title>${d}/${m}: dịch vụ ${fmt.money(v.d)}</title></rect>`;
    if (d === 1 || d % 5 === 0 || d === days) g += `<text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#8c8170">${d}</text>`;
  }
  return `<div class="chart-box" id="chartDoanhThu"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Biểu đồ doanh thu theo ngày tháng ${m}/${y}">${g}<line x1="${pl}" x2="${W - pr}" y1="${pt + ch}" y2="${pt + ch}" stroke="#d8ccb0"/></svg>
    <div class="legend"><span><i style="background:#c9a14a"></i>Doanh thu bán hàng</span><span><i style="background:#4a3f2c"></i>Doanh thu dịch vụ</span></div></div>`;
}
R['bc-doanh-thu'] = (v) => reportShell(v, 'MH16', (m, y) => {
  const r = Biz.doanhThuThang(m, y);
  const cols = (part) => [
    { h: 'STT', cls: 'ctr', v: (x, i) => i + 1 },
    { h: 'Ngày', cls: 'nowrap', v: (x) => fmt.date(x.ngay) },
    { h: 'Số giao dịch', cls: 'num', v: (x) => x.soGD },
    { h: 'Doanh thu', cls: 'num', v: (x) => fmt.money(x.doanhThu) },
    { h: 'Tỷ lệ', cls: 'num', v: (x) => fmt.pct(x.tiLe), f: (x) => `<span class="bar-cell"><i style="width:${Math.max(2, x.tiLe * 90)}px;background:${part === 'b' ? '#c9a14a' : '#4a3f2c'}"></i>${fmt.pct(x.tiLe)}</span>` },
  ];
  const foot = (label, part) => `<tr><td colspan="2">${label}</td><td class="num">${sum(part.rows, (x) => x.soGD)}</td><td class="num">${fmt.money(part.tong)}</td><td class="num">${part.rows.length ? '100%' : '—'}</td></tr>`;
  $('#rpt').innerHTML = `<div class="report" id="rptDoc">
    <div class="report-title"><h2>BÁO CÁO DOANH THU</h2><p>Tháng: <b>${m}</b> &nbsp;&nbsp; Năm: <b>${y}</b></p></div>
    ${r.tong ? revenueChart(m, y, r.ban, r.dv) : ''}
    <h3>1. Doanh thu bán hàng</h3>
    <div class="table-wrap" id="tblDoanhThuBan">${dataTable({ cols: cols('b'), rows: r.ban.rows, empty: 'Không có phiếu bán hàng trong tháng.', foot: r.ban.rows.length ? foot('Tổng doanh thu bán hàng', r.ban) : '' })}</div>
    <h3>2. Doanh thu dịch vụ <small class="hint">(theo tiền thực thu: trả trước + thu phần còn lại)</small></h3>
    <div class="table-wrap" id="tblDoanhThuDV">${dataTable({ cols: cols('d'), rows: r.dv.rows, empty: 'Không có khoản thu dịch vụ trong tháng.', foot: r.dv.rows.length ? foot('Tổng doanh thu dịch vụ', r.dv) : '' })}</div>
    <div class="totals">
      <div class="total-item"><div class="k">Tổng doanh thu bán hàng</div><div class="v" id="lblTongBan">${fmt.money(r.ban.tong)}</div></div>
      <div class="total-item"><div class="k">Tổng doanh thu dịch vụ</div><div class="v" id="lblTongDV">${fmt.money(r.dv.tong)}</div></div>
      <div class="total-item main"><div class="k">Tổng doanh thu</div><div class="v" id="lblTongDoanhThu">${fmt.money(r.tong)}</div></div>
    </div>
    <div class="result-meta"><span>Chỉ hiển thị những ngày có phát sinh giao dịch. Tỷ lệ = doanh thu ngày / tổng doanh thu tương ứng trong tháng.</span><span>Lập ngày ${fmt.date(todayISO())} · ${esc(Auth.user.TenNV)}</span></div>
  </div>`;
  const exCols = [{ h: 'Phần', v: (x) => x.part }, { h: 'Ngày', v: (x) => x.ngay }, { h: 'Số giao dịch', v: (x) => x.soGD }, { h: 'Doanh thu', v: (x) => x.dt }, { h: 'Tỷ lệ', v: (x) => x.tl }];
  const exRows = [
    ...r.ban.rows.map((x) => ({ part: 'Bán hàng', ngay: fmt.date(x.ngay), soGD: x.soGD, dt: x.doanhThu, tl: fmt.pct(x.tiLe) })),
    { part: 'Tổng doanh thu bán hàng', ngay: '', soGD: '', dt: r.ban.tong, tl: '' },
    ...r.dv.rows.map((x) => ({ part: 'Dịch vụ', ngay: fmt.date(x.ngay), soGD: x.soGD, dt: x.doanhThu, tl: fmt.pct(x.tiLe) })),
    { part: 'Tổng doanh thu dịch vụ', ngay: '', soGD: '', dt: r.dv.tong, tl: '' },
    { part: 'TỔNG DOANH THU', ngay: '', soGD: '', dt: r.tong, tl: '' },
  ];
  return { export: () => exportCSV(`bao-cao-doanh-thu_${y}-${String(m).padStart(2, '0')}.csv`, exCols, exRows, `BÁO CÁO DOANH THU – Tháng ${m}/${y}`) };
});

/* =========================================================
   MH17 — Thay đổi quy định
   ========================================================= */
R['quy-dinh'] = (v) => {
  const TABS = [['dvt', 'Đơn vị tính'], ['loai', 'Loại sản phẩm & % lợi nhuận'], ['dvgia', 'Đơn giá dịch vụ'], ['tile', 'Tỷ lệ trả trước'], ['nhatky', 'Nhật ký thay đổi'], ['saoluu', 'Sao lưu & phục hồi']];
  let tab = 'dvt';
  try { tab = sessionStorage.getItem('qd_tab') || 'dvt'; } catch { /* */ }
  v.innerHTML = `<div class="screen">${head('MH17')}
    <div class="tabs" role="tablist" id="tabQuyDinh">${TABS.map(([k, l]) => `<button class="tab" role="tab" data-tab="${k}">${l}</button>`).join('')}</div>
    <div id="tabBody"></div>
    <div class="info-box">${icon('info', 18)}<span>Quy định mới chỉ áp dụng cho các giao dịch phát sinh <b>sau</b> thời điểm thay đổi; các phiếu đã lập giữ nguyên đơn giá, tỷ lệ đã chốt. Mọi thay đổi được ghi vào nhật ký (người thực hiện, thời điểm, giá trị cũ/mới).</span></div></div>`;
  const body = $('#tabBody');
  const show = (k) => {
    tab = k; try { sessionStorage.setItem('qd_tab', k); } catch { /* */ }
    $$('#tabQuyDinh .tab').forEach((b) => { b.classList.toggle('active', b.dataset.tab === k); b.setAttribute('aria-selected', b.dataset.tab === k); });
    TAB_R[k]();
  };
  const listPanel = (inner) => `<section class="panel">${ptitle(3, 'Danh sách')}${inner}</section>`;

  const TAB_R = {
    dvt() {
      let cur = null;
      body.innerHTML = `<section class="panel">${ptitle(1, 'Thông tin chi tiết', '<span id="lblCheDo"></span>')}<div class="form-grid">
          ${field({ id: 'txtMaDVT', label: 'Mã đơn vị tính', hint: 'Tự phát sinh', html: '<input id="txtMaDVT" readonly tabindex="-1">' })}
          ${field({ id: 'txtTenDVT', label: 'Tên đơn vị tính', req: true, html: '<input id="txtTenDVT" maxlength="50" autocomplete="off">' })}</div></section>
        ${actionsBar(btn('btnThemMoi', 'Thêm mới', 'plus') + btn('btnLuu', 'Lưu', 'save', 'btn-primary') + btn('btnXoa', 'Xóa', 'trash', 'btn-danger'))}
        ${listPanel('<div class="table-wrap" id="dgvDVT"></div>')}`;
      const fill = (r) => {
        cur = r; clearErrs(body);
        $('#txtMaDVT').value = r ? r.MaDVT : Biz.nextCode('DVT', DB.d.dvt, 'MaDVT', 2);
        $('#txtTenDVT').value = r ? r.TenDVT : '';
        $('#btnXoa').disabled = !r || Biz.dvtUsed(r.MaDVT);
        $('#lblCheDo').innerHTML = r ? badge('Đang sửa: ' + r.MaDVT, 'info') : badge('Thêm mới', 'gold');
        $('#dgvDVT').innerHTML = dataTable({ cols: [{ h: 'Mã', v: (x) => x.MaDVT }, { h: 'Tên đơn vị tính', v: (x) => x.TenDVT }, { h: 'Số loại SP sử dụng', cls: 'num', v: (x) => DB.d.loaisp.filter((l) => l.MaDVT === x.MaDVT).length }], rows: DB.d.dvt, rowAttr: rowAttr('MaDVT', (x) => cur && x.MaDVT === cur.MaDVT) });
        $('#txtTenDVT').focus();
      };
      $('#btnThemMoi').onclick = () => fill(null);
      $('#btnLuu').onclick = async () => {
        clearErrs(body);
        const ten = val('txtTenDVT').replace(/\s+/g, ' '), errs = [];
        if (!ten) errs.push({ id: 'txtTenDVT', msg: 'Tên đơn vị tính không được để trống.' });
        else if (DB.d.dvt.some((x) => x !== cur && x.TenDVT.toLowerCase() === ten.toLowerCase())) errs.push({ id: 'txtTenDVT', msg: 'Tên đơn vị tính đã tồn tại.' });
        if (await reportErrors(errs)) return;
        if (!(await UI.confirm({ title: 'Xác nhận thay đổi quy định', message: cur ? `Đổi tên đơn vị tính <b>${esc(cur.TenDVT)}</b> thành <b>${esc(ten)}</b>?` : `Thêm đơn vị tính <b>${esc(ten)}</b>?`, ok: 'Lưu' }))) return;
        if (cur) { Biz.log('Đơn vị tính', cur.MaDVT, cur.TenDVT, ten); cur.TenDVT = ten; } else { cur = { MaDVT: val('txtMaDVT'), TenDVT: ten }; DB.d.dvt.push(cur); Biz.log('Đơn vị tính', cur.MaDVT, '', ten, 'Thêm mới'); }
        DB.save(); UI.toast('Đã lưu đơn vị tính.'); fill(cur);
      };
      $('#btnXoa').onclick = async () => {
        if (!cur || Biz.dvtUsed(cur.MaDVT)) return;
        if (!(await UI.confirm({ type: 'warning', title: 'Xóa đơn vị tính?', message: `Xóa <b>${esc(cur.TenDVT)}</b>? Thao tác không thể hoàn tác.`, ok: 'Xóa', danger: true }))) return;
        DB.d.dvt.splice(DB.d.dvt.indexOf(cur), 1); Biz.log('Đơn vị tính', cur.MaDVT, cur.TenDVT, '(đã xóa)', 'Xóa'); DB.save(); UI.toast('Đã xóa đơn vị tính.'); fill(null);
      };
      onRow($('#dgvDVT'), (k) => fill(DB.d.dvt.find((x) => x.MaDVT === k)));
      fill(null);
    },
    loai() {
      let cur = null;
      body.innerHTML = `<section class="panel">${ptitle(1, 'Thông tin chi tiết', '<span id="lblCheDo"></span>')}<div class="form-grid">
          ${field({ id: 'txtMaLoaiSP', label: 'Mã loại', hint: 'Tự phát sinh', html: '<input id="txtMaLoaiSP" readonly tabindex="-1">' })}
          ${field({ id: 'txtTenLoaiSP', label: 'Tên loại sản phẩm', req: true, html: '<input id="txtTenLoaiSP" maxlength="100" autocomplete="off">' })}
          ${field({ id: 'cboDVT', label: 'Đơn vị tính', req: true, html: `<select id="cboDVT">${options(DB.d.dvt.map((d) => [d.MaDVT, d.TenDVT]), '', '— Chọn —')}</select>` })}
          ${field({ id: 'txtPhanTramLN', label: '% lợi nhuận', req: true, hint: 'Từ 0 đến 100, ví dụ 5 = 5%', html: '<input id="txtPhanTramLN" type="number" class="num" min="0" max="100" step="0.01" inputmode="decimal">' })}</div>
          <p class="note">${icon('info', 16)}Các sản phẩm trong cùng một loại có cùng đơn vị tính. Tỷ lệ mới chỉ áp dụng cho phiếu bán lập sau.</p></section>
        ${actionsBar(btn('btnThemMoi', 'Thêm mới', 'plus') + btn('btnLuu', 'Lưu', 'save', 'btn-primary') + btn('btnXoa', 'Xóa', 'trash', 'btn-danger'))}
        ${listPanel('<div class="table-wrap" id="dgvLoaiSP"></div>')}`;
      const fill = (r) => {
        cur = r; clearErrs(body);
        $('#txtMaLoaiSP').value = r ? r.MaLoaiSP : Biz.nextCode('LSP', DB.d.loaisp, 'MaLoaiSP', 2);
        $('#txtTenLoaiSP').value = r ? r.TenLoaiSP : '';
        $('#cboDVT').value = r ? r.MaDVT : '';
        $('#txtPhanTramLN').value = r ? +(r.PhanTramLoiNhuan * 100).toFixed(4) : '';
        $('#btnXoa').disabled = !r || Biz.loaiUsed(r.MaLoaiSP);
        $('#lblCheDo').innerHTML = r ? badge('Đang sửa: ' + r.MaLoaiSP, 'info') : badge('Thêm mới', 'gold');
        $('#dgvLoaiSP').innerHTML = dataTable({ cols: [{ h: 'Mã', v: (x) => x.MaLoaiSP }, { h: 'Tên loại sản phẩm', v: (x) => x.TenLoaiSP }, { h: 'Đơn vị tính', v: (x) => Biz.dvtName(x.MaDVT) }, { h: '% lợi nhuận', cls: 'num', v: (x) => fmt.pct(x.PhanTramLoiNhuan) }, { h: 'Số sản phẩm', cls: 'num', v: (x) => DB.d.sanpham.filter((s) => s.MaLoaiSP === x.MaLoaiSP).length }], rows: DB.d.loaisp, rowAttr: rowAttr('MaLoaiSP', (x) => cur && x.MaLoaiSP === cur.MaLoaiSP) });
        $('#txtTenLoaiSP').focus();
      };
      $('#btnThemMoi').onclick = () => fill(null);
      $('#btnLuu').onclick = async () => {
        clearErrs(body);
        const ten = val('txtTenLoaiSP').replace(/\s+/g, ' '), dvt = val('cboDVT'), pct = getNum('txtPhanTramLN'), errs = [];
        if (!ten) errs.push({ id: 'txtTenLoaiSP', msg: 'Tên loại sản phẩm không được để trống.' });
        else if (DB.d.loaisp.some((x) => x !== cur && x.TenLoaiSP.toLowerCase() === ten.toLowerCase())) errs.push({ id: 'txtTenLoaiSP', msg: 'Tên loại sản phẩm đã tồn tại.' });
        if (!dvt) errs.push({ id: 'cboDVT', msg: 'Chưa chọn đơn vị tính.' });
        if (isNaN(pct) || pct < 0 || pct > 100) errs.push({ id: 'txtPhanTramLN', msg: '% lợi nhuận phải là số từ 0 đến 100.' });
        if (await reportErrors(errs)) return;
        const ln = +(pct / 100).toFixed(6);
        const change = cur ? [cur.TenLoaiSP !== ten && `tên: ${cur.TenLoaiSP} → ${ten}`, cur.MaDVT !== dvt && `ĐVT: ${Biz.dvtName(cur.MaDVT)} → ${Biz.dvtName(dvt)}`, cur.PhanTramLoiNhuan !== ln && `% LN: ${fmt.pct(cur.PhanTramLoiNhuan)} → ${fmt.pct(ln)}`].filter(Boolean) : [];
        if (cur && !change.length) return UI.toast('Không có thay đổi để lưu.', 'info');
        if (!(await UI.confirm({ title: 'Xác nhận thay đổi quy định', message: cur ? `Cập nhật loại <b>${esc(cur.TenLoaiSP)}</b>:<br>${change.map(esc).join('<br>')}` : `Thêm loại <b>${esc(ten)}</b> (${esc(Biz.dvtName(dvt))}, ${fmt.pct(ln)})?`, ok: 'Lưu' }))) return;
        if (cur) {
          if (cur.PhanTramLoiNhuan !== ln) Biz.log('Tỷ lệ lợi nhuận', cur.MaLoaiSP, fmt.pct(cur.PhanTramLoiNhuan), fmt.pct(ln), cur.TenLoaiSP);
          if (cur.TenLoaiSP !== ten || cur.MaDVT !== dvt) Biz.log('Loại sản phẩm', cur.MaLoaiSP, `${cur.TenLoaiSP} / ${Biz.dvtName(cur.MaDVT)}`, `${ten} / ${Biz.dvtName(dvt)}`);
          Object.assign(cur, { TenLoaiSP: ten, MaDVT: dvt, PhanTramLoiNhuan: ln });
        } else { cur = { MaLoaiSP: val('txtMaLoaiSP'), TenLoaiSP: ten, MaDVT: dvt, PhanTramLoiNhuan: ln }; DB.d.loaisp.push(cur); Biz.log('Loại sản phẩm', cur.MaLoaiSP, '', `${ten} / ${Biz.dvtName(dvt)} / ${fmt.pct(ln)}`, 'Thêm mới'); }
        DB.save(); UI.toast('Đã lưu loại sản phẩm.'); fill(cur);
      };
      $('#btnXoa').onclick = async () => {
        if (!cur || Biz.loaiUsed(cur.MaLoaiSP)) return;
        if (!(await UI.confirm({ type: 'warning', title: 'Xóa loại sản phẩm?', message: `Xóa <b>${esc(cur.TenLoaiSP)}</b>? Thao tác không thể hoàn tác.`, ok: 'Xóa', danger: true }))) return;
        DB.d.loaisp.splice(DB.d.loaisp.indexOf(cur), 1); Biz.log('Loại sản phẩm', cur.MaLoaiSP, cur.TenLoaiSP, '(đã xóa)', 'Xóa'); DB.save(); UI.toast('Đã xóa loại sản phẩm.'); fill(null);
      };
      onRow($('#dgvLoaiSP'), (k) => fill(DB.d.loaisp.find((x) => x.MaLoaiSP === k)));
      fill(null);
    },
    dvgia() {
      body.innerHTML = `<section class="panel">${ptitle(1, 'Cập nhật')}<div class="form-grid">
          ${field({ id: 'cboDichVu', label: 'Dịch vụ', req: true, cls: 'span-2', html: `<select id="cboDichVu">${options(DB.d.dichvu.map((d) => [d.MaDichVu, `${d.MaDichVu} – ${d.TenDichVu}`]), '', '— Chọn dịch vụ —')}</select>` })}
          ${field({ id: 'lblDonGiaHienTai', label: 'Đơn giá hiện tại', html: out('lblDonGiaHienTai', 'num') })}
          ${field({ id: 'txtDonGiaMoi', label: 'Đơn giá mới (₫)', req: true, html: '<input id="txtDonGiaMoi" class="money" inputmode="numeric" autocomplete="off">' })}</div>
          <p class="note">${icon('info', 16)}Thêm mới / ngừng hoạt động dịch vụ thực hiện tại <a href="#/dich-vu">Danh mục dịch vụ</a>.</p></section>
        ${actionsBar(btn('btnLuu', 'Lưu', 'save', 'btn-primary'))}
        ${listPanel('<div class="table-wrap" id="dgvDichVu"></div>')}`;
      const list = () => ($('#dgvDichVu').innerHTML = dataTable({ cols: [{ h: 'Mã', v: (x) => x.MaDichVu }, { h: 'Tên dịch vụ', v: (x) => x.TenDichVu }, { h: 'Đơn giá cơ bản', cls: 'num', v: (x) => fmt.money(x.DonGiaCoBan) }, { h: 'Tình trạng', f: (x) => statusBadge(x.TinhTrang) }], rows: DB.d.dichvu, rowAttr: rowAttr('MaDichVu', (x) => x.MaDichVu === val('cboDichVu')) }));
      const pick = () => { const d = Biz.dv(val('cboDichVu')); $('#lblDonGiaHienTai').textContent = d ? fmt.money(d.DonGiaCoBan) : '—'; setMoney('txtDonGiaMoi', d ? d.DonGiaCoBan : ''); list(); };
      $('#cboDichVu').onchange = () => { pick(); $('#txtDonGiaMoi').focus(); };
      onRow($('#dgvDichVu'), (k) => { $('#cboDichVu').value = k; pick(); $('#txtDonGiaMoi').focus(); });
      $('#btnLuu').onclick = async () => {
        clearErrs(body);
        const d = Biz.dv(val('cboDichVu')), g = getMoney('txtDonGiaMoi'), errs = [];
        if (!d) errs.push({ id: 'cboDichVu', msg: 'Chưa chọn dịch vụ.' });
        if (!(g > 0)) errs.push({ id: 'txtDonGiaMoi', msg: 'Đơn giá mới phải lớn hơn 0.' });
        if (await reportErrors(errs)) return;
        if (g === d.DonGiaCoBan) return UI.toast('Đơn giá không thay đổi.', 'info');
        if (!(await UI.confirm({ title: 'Xác nhận thay đổi đơn giá', message: `Đổi đơn giá <b>${esc(d.TenDichVu)}</b> từ ${fmt.money(d.DonGiaCoBan)} thành <b>${fmt.money(g)}</b>?<br>Chỉ áp dụng cho phiếu dịch vụ lập sau thời điểm này.`, ok: 'Lưu' }))) return;
        Biz.log('Đơn giá dịch vụ', d.MaDichVu, fmt.money(d.DonGiaCoBan), fmt.money(g), d.TenDichVu); d.DonGiaCoBan = g; DB.save(); UI.toast('Đã cập nhật đơn giá dịch vụ.'); pick();
      };
      pick();
    },
    tile() {
      const t = DB.d.thamso.TiLeTraTruoc;
      body.innerHTML = `<section class="panel">${ptitle(1, 'Cập nhật')}<div class="form-grid">
          ${field({ id: 'lblTiLeHienTai', label: 'Tỷ lệ trả trước hiện hành', html: `<div class="out teal" id="lblTiLeHienTai">${fmt.pct(t)}</div>` })}
          ${field({ id: 'txtTiLeTraTruoc', label: 'Tỷ lệ trả trước tối thiểu mới (%)', req: true, hint: 'Từ 0 đến 100', html: `<input id="txtTiLeTraTruoc" type="number" class="num" min="0" max="100" step="0.01" value="${+(t * 100).toFixed(2)}" inputmode="decimal">` })}</div>
          <p class="note">${icon('info', 16)}Tiền trả trước của từng dịch vụ phải đạt tối thiểu tỷ lệ này trên thành tiền. Phiếu đã lập giữ nguyên tỷ lệ cũ.</p></section>
        ${actionsBar(btn('btnLuu', 'Lưu', 'save', 'btn-primary'))}`;
      $('#txtTiLeTraTruoc').focus();
      $('#txtTiLeTraTruoc').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#btnLuu').click(); });
      $('#btnLuu').onclick = async () => {
        clearErrs(body);
        const p = getNum('txtTiLeTraTruoc');
        if (await reportErrors(isNaN(p) || p < 0 || p > 100 ? [{ id: 'txtTiLeTraTruoc', msg: 'Tỷ lệ phải là số từ 0 đến 100.' }] : [])) return;
        const nt = +(p / 100).toFixed(4);
        if (nt === DB.d.thamso.TiLeTraTruoc) return UI.toast('Tỷ lệ không thay đổi.', 'info');
        if (!(await UI.confirm({ title: 'Xác nhận thay đổi quy định', message: `Đổi tỷ lệ trả trước tối thiểu từ ${fmt.pct(DB.d.thamso.TiLeTraTruoc)} thành <b>${fmt.pct(nt)}</b>?`, ok: 'Lưu' }))) return;
        Biz.log('Tỷ lệ trả trước', 'THAMSO:1', fmt.pct(DB.d.thamso.TiLeTraTruoc), fmt.pct(nt)); DB.d.thamso.TiLeTraTruoc = nt; DB.save();
        UI.toast('Đã cập nhật tỷ lệ trả trước.'); TAB_R.tile();
      };
    },
    nhatky() {
      const rows = [...DB.d.nhatky].sort((a, b) => b.ThoiDiemCapNhat.localeCompare(a.ThoiDiemCapNhat));
      const cols = [
        { h: 'Thời điểm', cls: 'nowrap', v: (x) => fmt.datetime(x.ThoiDiemCapNhat) },
        { h: 'Loại quy định', v: (x) => x.LoaiQuyDinh }, { h: 'Đối tượng', v: (x) => x.MaDoiTuong },
        { h: 'Giá trị cũ', v: (x) => x.GiaTriCu || '—' }, { h: 'Giá trị mới', v: (x) => x.GiaTriMoi },
        { h: 'Người cập nhật', v: (x) => Biz.nvName(x.MaNV_CapNhat) }, { h: 'Ghi chú', v: (x) => x.GhiChu || '' },
      ];
      body.innerHTML = `${actionsBar(btn('btnXuatFile', 'Xuất file', 'download'))}${listPanel(`<div class="table-wrap tall" id="dgvNhatKy">${dataTable({ cols, rows, empty: 'Chưa có thay đổi quy định.' })}</div><p class="note">${icon('info', 16)}Nhật ký chỉ được ghi thêm, không cho phép xóa.</p>`)}`;
      $('#btnXuatFile').onclick = () => exportCSV(`nhat-ky-quy-dinh_${todayISO()}.csv`, cols, rows, 'NHẬT KÝ THAY ĐỔI QUY ĐỊNH');
    },
    saoluu() {
      body.innerHTML = `<section class="panel">${ptitle(1, 'Sao lưu & phục hồi dữ liệu')}
          <div class="cards">
            <div class="card"><h4>${icon('download', 18)}Sao lưu</h4><p>Tải toàn bộ dữ liệu hiện tại thành tệp <code>.json</code> để lưu trữ định kỳ.</p><p style="margin-top:10px">${btn('btnSaoLuu', 'Sao lưu', 'download', 'btn-primary')}</p></div>
            <div class="card"><h4>${icon('upload', 18)}Phục hồi</h4><p>Chọn tệp sao lưu để thay thế dữ liệu hiện tại.</p><p style="margin-top:10px"><input type="file" id="filePhucHoi" accept=".json,application/json" style="height:auto;padding:6px"></p><p style="margin-top:8px">${btn('btnPhucHoi', 'Phục hồi', 'upload')}</p></div>
            <div class="card"><h4>${icon('db', 18)}Dữ liệu mẫu</h4><p>Khôi phục bộ dữ liệu mẫu ban đầu của đồ án (dùng khi trình diễn).</p><p style="margin-top:10px">${btn('btnDuLieuMau', 'Khôi phục dữ liệu mẫu', 'undo', 'btn-danger')}</p></div>
          </div></section>`;
      $('#btnSaoLuu').onclick = () => { downloadText(`sao-luu-vbdq_${nowISO().replace(/[:T]/g, '-')}.json`, JSON.stringify(DB.d, null, 2)); UI.toast('Đã tạo tệp sao lưu.'); };
      $('#btnPhucHoi').onclick = async () => {
        const f = $('#filePhucHoi').files[0];
        if (!f) return UI.alert({ type: 'warning', title: 'Chưa chọn tệp', message: 'Vui lòng chọn tệp sao lưu (.json).' });
        let data;
        try { data = JSON.parse(await f.text()); } catch { return UI.alert({ type: 'error', title: 'Tệp không hợp lệ', message: 'Không đọc được nội dung tệp JSON.' }); }
        const need = ['dvt', 'loaisp', 'sanpham', 'ncc', 'dichvu', 'nguoidung', 'thamso', 'pmh', 'pbh', 'pdv', 'thutien', 'lichsu', 'pkk', 'nhatky'];
        const miss = need.filter((k) => !(k in data));
        if (miss.length) return UI.alert({ type: 'error', title: 'Tệp sao lưu không đúng cấu trúc', message: 'Thiếu các bảng dữ liệu:', details: miss });
        if (!(await UI.confirm({ type: 'warning', title: 'Phục hồi dữ liệu?', message: `Dữ liệu hiện tại sẽ được thay bằng nội dung tệp <b>${esc(f.name)}</b>.`, ok: 'Phục hồi', danger: true }))) return;
        DB.d = data; DB.save(); UI.toast('Đã phục hồi dữ liệu.'); location.hash = '#/trang-chu';
      };
      $('#btnDuLieuMau').onclick = async () => {
        if (!(await UI.confirm({ type: 'warning', title: 'Khôi phục dữ liệu mẫu?', message: 'Toàn bộ dữ liệu đã nhập sẽ bị thay bằng dữ liệu mẫu ban đầu. Nên sao lưu trước.', ok: 'Khôi phục', danger: true }))) return;
        DB.reset(); UI.toast('Đã khôi phục dữ liệu mẫu.'); location.hash = '#/trang-chu';
      };
    },
  };
  $('#tabQuyDinh').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) show(b.dataset.tab); });
  show(TAB_R[tab] ? tab : 'dvt');
};

/* =========================================================
   MH19 — Chi tiết phiếu (cửa sổ) + quá trình hoạt động của sản phẩm
   ========================================================= */
function phieuHtml(kind, p, draft = false) {
  const nv = Biz.nvName(p.MaNV_Lap || p.MaNV_KiemKe);
  const meta = (pairs) => `<div class="doc-meta">${pairs.map(([k, v]) => `<div><span>${k}:</span> <b>${esc(v)}</b></div>`).join('')}</div>`;
  const sign = (a, b) => `<div class="doc-sign"><div>${a}<i>(Ký, ghi rõ họ tên)</i><br><br>${esc(nv)}</div><div>${b}<i>(Ký, ghi rõ họ tên)</i></div></div>`;
  const tag = draft ? '<p style="text-align:center;color:#b85a06;margin:-6px 0 10px">(Bản nháp – chưa lưu)</p>' : '';
  if (kind === 'pmh') {
    const n = Biz.ncc(p.MaNCC) || {};
    return `<div class="doc-form"><h2>PHIẾU MUA HÀNG</h2>${tag}${meta([['Số phiếu', p.SoPhieuMua], ['Ngày lập', fmt.date(p.NgayLap)], ['Mã NCC', p.MaNCC || ''], ['Tên nhà cung cấp', n.TenNCC || ''], ['Địa chỉ', n.DiaChi || ''], ['Số điện thoại', n.SoDienThoai || '']])}
      ${dataTable({ cols: [{ h: 'STT', cls: 'ctr', v: (r, i) => i + 1 }, { h: 'Sản phẩm', v: (r) => Biz.sp(r.MaSP)?.TenSP }, { h: 'Loại sản phẩm', v: (r) => Biz.spInfo(Biz.sp(r.MaSP)).loai }, { h: 'Số lượng', cls: 'num', v: (r) => fmt.num(r.SoLuong) }, { h: 'Đơn vị tính', v: (r) => Biz.spInfo(Biz.sp(r.MaSP)).dvt }, { h: 'Đơn giá', cls: 'num', v: (r) => fmt.money(r.DonGiaMua) }, { h: 'Thành tiền', cls: 'num', v: (r) => fmt.money(r.SoLuong * r.DonGiaMua) }], rows: p.ct, foot: `<tr><td colspan="6">Tổng tiền</td><td class="num">${fmt.money(Biz.pmhTong(p))}</td></tr>` })}
      ${sign('Người lập phiếu', 'Đại diện nhà cung cấp')}</div>`;
  }
  if (kind === 'pbh') {
    return `<div class="doc-form"><h2>PHIẾU BÁN HÀNG</h2>${tag}${meta([['Số phiếu', p.SoPhieuBan], ['Ngày lập', fmt.date(p.NgayLap)], ['Khách hàng', p.TenKhachHang]])}
      ${dataTable({ cols: [{ h: 'STT', cls: 'ctr', v: (r, i) => i + 1 }, { h: 'Sản phẩm', v: (r) => Biz.sp(r.MaSP)?.TenSP }, { h: 'Loại sản phẩm', v: (r) => Biz.spInfo(Biz.sp(r.MaSP)).loai }, { h: 'Số lượng', cls: 'num', v: (r) => fmt.num(r.SoLuong) }, { h: 'Đơn vị tính', v: (r) => Biz.spInfo(Biz.sp(r.MaSP)).dvt }, { h: 'Đơn giá', cls: 'num', v: (r) => fmt.money(r.DonGiaBan) }, { h: 'Thành tiền', cls: 'num', v: (r) => fmt.money(r.SoLuong * r.DonGiaBan) }], rows: p.ct })}
      <div class="totals"><div class="total-item"><div class="k">Phương thức thanh toán</div><div class="v" style="font-size:15px">${esc(p.PhuongThucThanhToan)}</div></div><div class="total-item"><div class="k">Số tiền nhận</div><div class="v">${fmt.money(p.SoTienNhan)}</div></div><div class="total-item"><div class="k">Tiền thừa</div><div class="v">${fmt.money(Math.max(0, p.SoTienNhan - p.TongTien))}</div></div><div class="total-item main"><div class="k">Tổng tiền</div><div class="v">${fmt.money(p.TongTien)}</div></div></div>
      ${sign('Nhân viên bán hàng', 'Khách hàng')}</div>`;
  }
  if (kind === 'pdv') {
    const c = Biz.pdvCalc(p);
    const paid = DB.d.thutien.filter((t) => t.SoPhieuDV === p.SoPhieuDV);
    return `<div class="doc-form"><h2>PHIẾU DỊCH VỤ</h2>${tag}${meta([['Số phiếu', p.SoPhieuDV], ['Ngày lập', fmt.date(p.NgayLap)], ['Tình trạng', draft ? 'Chưa hoàn thành' : c.tinhTrang], ['Khách hàng', p.TenKhachHang], ['Số điện thoại', p.SoDienThoai], ['Tỷ lệ trả trước áp dụng', fmt.pct(p.TiLeTraTruocApDung)], ['Tổng tiền', fmt.money(c.tong)], ['Tổng tiền trả trước', fmt.money(c.traTruoc)], ['Tổng tiền còn lại', fmt.money(c.conLai)]])}
      ${dataTable({ cols: [{ h: 'STT', cls: 'ctr', v: (r, i) => i + 1 }, { h: 'Loại dịch vụ', v: (r) => Biz.dv(r.MaDichVu)?.TenDichVu }, { h: 'Đơn giá DV', cls: 'num', v: (r) => fmt.money(r.DonGiaDichVu) }, { h: 'Đơn giá được tính', cls: 'num', v: (r) => fmt.money(r.donGiaTinh) }, { h: 'SL', cls: 'num', v: (r) => r.SoLuong }, { h: 'Thành tiền', cls: 'num', v: (r) => fmt.money(r.thanhTien) }, { h: 'Trả trước', cls: 'num', v: (r) => fmt.money(r.TraTruoc) }, { h: 'Còn lại', cls: 'num', v: (r) => fmt.money(r.conLai) }, { h: 'Ngày giao', cls: 'nowrap', v: (r) => fmt.date(r.NgayGiaoDuKien) }, { h: 'Tình trạng', v: (r) => r.TinhTrang }], rows: c.lines })}
      ${paid.length && !draft ? `<h3 style="font-size:13.5px;margin:14px 0 6px">Các lần thu tiền</h3>${dataTable({ cols: [{ h: 'Mã phiếu thu', v: (t) => t.MaPhieuThuDV }, { h: 'Ngày thu', v: (t) => fmt.date(t.NgayThu) }, { h: 'Loại thu', v: (t) => t.LoaiThu + (t.SoDong ? ` (dòng ${t.SoDong})` : '') }, { h: 'Hình thức', v: (t) => t.HinhThucThanhToan }, { h: 'Số tiền', cls: 'num', v: (t) => fmt.money(t.SoTienThu) }, { h: 'Người thu', v: (t) => Biz.nvName(t.MaNV_Thu) }], rows: paid, foot: `<tr><td colspan="4">Đã thu</td><td class="num">${fmt.money(c.daThu)}</td><td></td></tr>` })}` : ''}
      ${sign('Nhân viên tiếp nhận', 'Khách hàng')}</div>`;
  }
  if (kind === 'pkk') {
    return `<div class="doc-form"><h2>PHIẾU KIỂM KÊ KHO</h2>${tag}${meta([['Số phiếu', p.SoPhieuKK], ['Ngày kiểm kê', fmt.date(p.NgayKiemKe)], ['Người thực hiện', Biz.nvName(p.MaNV_KiemKe)], ['Trạng thái', p.TrangThaiXacNhan], ['Người xác nhận', p.MaNV_XacNhan ? Biz.nvName(p.MaNV_XacNhan) : '—'], ['Ghi chú', p.GhiChu || '—']])}
      ${dataTable({ cols: [{ h: 'STT', cls: 'ctr', v: (r, i) => i + 1 }, { h: 'Sản phẩm', v: (r) => `${r.MaSP} – ${Biz.sp(r.MaSP)?.TenSP || ''}` }, { h: 'Tồn hệ thống', cls: 'num', v: (r) => fmt.num(r.TonHeThong) }, { h: 'Tồn thực tế', cls: 'num', v: (r) => fmt.num(r.TonThucTe) }, { h: 'Chênh lệch', cls: 'num', v: (r) => { const d = +(r.TonThucTe - r.TonHeThong).toFixed(3); return (d > 0 ? '+' : '') + fmt.num(d); } }, { h: 'Lý do chênh lệch', v: (r) => r.LyDoChenhLech }], rows: p.ct })}
      ${sign('Người kiểm kê', 'Người xác nhận')}</div>`;
  }
  return '';
}
function showPhieu(kind, id) {
  const src = { pmh: [DB.d.pmh, 'SoPhieuMua'], pbh: [DB.d.pbh, 'SoPhieuBan'], pdv: [DB.d.pdv, 'SoPhieuDV'], pkk: [DB.d.pkk, 'SoPhieuKK'] }[kind];
  const p = src && src[0].find((x) => x[src[1]] === id);
  if (!p) return UI.alert({ type: 'error', title: 'Không tìm thấy phiếu', message: `Phiếu ${esc(id)} không tồn tại hoặc đã bị xóa.` });
  UI.dialog({ wide: true, title: `Chi tiết phiếu ${id}`, html: phieuHtml(kind, p), buttons: [{ label: 'Đóng', value: false, primary: true, cancel: true }, { label: 'In phiếu', value: 'print', icon: 'printer' }] })
    .then((r) => r === 'print' && printDoc(phieuHtml(kind, p)));
}
function showSpHistory(ma) {
  const s = Biz.sp(ma); if (!s) return;
  const info = Biz.spInfo(s), ev = [];
  DB.d.pmh.forEach((p) => p.ct.filter((c) => c.MaSP === ma).forEach((c) => ev.push({ ngay: p.NgayLap, so: p.SoPhieuMua, kind: 'pmh', loai: 'Nhập (mua)', sl: c.SoLuong, dg: c.DonGiaMua, gc: Biz.ncc(p.MaNCC)?.TenNCC })));
  DB.d.pbh.forEach((p) => p.ct.filter((c) => c.MaSP === ma).forEach((c) => ev.push({ ngay: p.NgayLap, so: p.SoPhieuBan, kind: 'pbh', loai: 'Xuất (bán)', sl: -c.SoLuong, dg: c.DonGiaBan, gc: p.TenKhachHang })));
  DB.d.pkk.forEach((p) => p.ct.filter((c) => c.MaSP === ma).forEach((c) => ev.push({ ngay: p.NgayKiemKe, so: p.SoPhieuKK, kind: 'pkk', loai: 'Kiểm kê', sl: null, dg: null, gc: `HT ${fmt.num(c.TonHeThong)} / TT ${fmt.num(c.TonThucTe)}${c.LyDoChenhLech ? ' – ' + c.LyDoChenhLech : ''}` })));
  ev.sort((a, b) => b.ngay.localeCompare(a.ngay) || b.so.localeCompare(a.so));
  UI.dialog({
    wide: true, title: `Quá trình hoạt động · ${s.MaSP} – ${s.TenSP}`,
    html: `<div class="doc-meta"><div><span>Loại:</span> <b>${esc(info.loai)}</b></div><div><span>Đơn vị tính:</span> <b>${esc(info.dvt)}</b></div><div><span>Tồn hiện tại:</span> <b>${fmt.num(s.SoLuongTon)}</b></div><div><span>Đơn giá mua:</span> <b>${fmt.money(s.DonGiaMua)}</b></div><div><span>Đơn giá bán:</span> <b>${fmt.money(Biz.giaBan(s))}</b></div><div><span>Tình trạng:</span> ${statusBadge(s.TinhTrang)}</div></div>
      <div class="table-wrap" id="dgvQuaTrinh">${dataTable({ cols: [{ h: 'Ngày', cls: 'nowrap', v: (e) => fmt.date(e.ngay) }, { h: 'Chứng từ', v: (e) => e.so }, { h: 'Nghiệp vụ', f: (e) => badge(e.loai, e.kind === 'pmh' ? 'ok' : e.kind === 'pbh' ? 'info' : 'gold') }, { h: 'Số lượng', cls: 'num', v: (e) => (e.sl == null ? '—' : (e.sl > 0 ? '+' : '') + fmt.num(e.sl)) }, { h: 'Đơn giá', cls: 'num', v: (e) => (e.dg == null ? '—' : fmt.money(e.dg)) }, { h: 'Đối tác / ghi chú', v: (e) => e.gc }], rows: ev, empty: 'Sản phẩm chưa phát sinh giao dịch.', rowAttr: (e) => `class="clickable" data-k="${e.kind}|${e.so}" tabindex="0"` })}</div>`,
    onOpen: (ov) => onRow($('#dgvQuaTrinh', ov), (k) => { const [kind, so] = k.split('|'); ov.querySelector('.modal-foot .btn').click(); setTimeout(() => showPhieu(kind, so), 0); }),
  });
}
