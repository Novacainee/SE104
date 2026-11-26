'use strict';
/* ===== Khởi động ứng dụng: điều hướng, thực đơn, phím nóng ===== */

const initials = (name) => name.split(' ').filter(Boolean).slice(-2).map((w) => w[0]).join('').toUpperCase();

function renderTop(page) {
  $('#btnMenu').innerHTML = icon('menu', 20);
  $('#crumbs').innerHTML = page ? `<span>${esc(page.group || '')}</span>${icon('chev', 14)}<b>${esc(page.name)}</b>` : '';
  const u = Auth.user;
  $('#topUser').innerHTML = u
    ? `<span class="avatar" aria-hidden="true">${esc(initials(u.TenNV))}</span><span class="who"><b id="lblNguoiDung">${esc(u.TenNV)}</b><small>${esc(u.VaiTro)}</small></span><button class="icon-btn" id="btnDangXuat" title="Đăng xuất" aria-label="Đăng xuất">${icon('logout', 18)}</button>`
    : `<a class="btn btn-sm btn-primary" href="#/dang-nhap">${icon('login', 16)}Đăng nhập</a>`;
  const b = $('#btnDangXuat'); if (b) b.onclick = logout;
}

function renderSidebar(active) {
  const u = Auth.user;
  const groups = u ? MENU : [{ g: 'Thông tin', items: ['gioi-thieu'] }];
  $('#sidebar').innerHTML = `<div class="side-head"><a class="side-brand" href="#/${u ? 'trang-chu' : 'dang-nhap'}"><span class="logo">${icon('gem', 20)}</span><span><b>Vàng Bạc Đá Quý</b><small>Quản lý cửa hàng</small></span></a>
      <button class="icon-btn" id="btnDongMenu" title="Thu gọn thực đơn" aria-label="Thu gọn thực đơn">${icon('chevl', 18)}</button></div>
    <div class="side-nav">${groups.map((g) => `<nav class="nav-group" aria-label="${esc(g.g)}"><h4>${esc(g.g)}</h4>${g.items.map((r) => {
      const s = ROUTE[r] || DOC_PAGES[r];
      const locked = s.manager && !Auth.isManager();
      const tip = locked ? 'Chỉ dành cho Quản lý' : s.key ? `Phím tắt ${s.key}` : '';
      return `<a class="nav-item ${r === active ? 'active' : ''} ${locked ? 'locked' : ''}" href="#/${r}" ${r === active ? 'aria-current="page"' : ''} ${tip ? `title="${tip}"` : ''}>${icon(locked ? 'lock' : s.icon, 18)}<span>${esc(s.menu)}</span></a>`;
    }).join('')}</nav>`).join('')}
    ${u ? '' : `<nav class="nav-group"><a class="nav-item" href="#/dang-nhap">${icon('login', 18)}<span>Đăng nhập</span></a></nav>`}</div>
    <div class="side-foot">© 2026 · Phiên bản 1.0</div>`;
  $('#btnDongMenu').onclick = () => setMenu(false);
}

/* Ẩn / hiện thanh thực đơn: màn hình rộng thì thu gọn (nhớ lựa chọn), điện thoại thì trượt ra trên lớp phủ */
const isNarrow = () => window.matchMedia('(max-width: 900px)').matches;
function menuShown() { return isNarrow() ? document.body.classList.contains('menu-open') : !document.body.classList.contains('side-closed'); }
function setMenu(show) {
  if (isNarrow()) document.body.classList.toggle('menu-open', show);
  else {
    document.body.classList.toggle('side-closed', !show);
    try { localStorage.setItem('qlvbdq_menu', show ? 'open' : 'closed'); } catch { /* */ }
  }
  $('#btnMenu').setAttribute('aria-expanded', String(menuShown()));
}

async function logout() {
  if (!(await UI.confirm({ title: 'Đăng xuất?', message: `Kết thúc phiên làm việc của <b>${esc(Auth.user?.TenNV)}</b>?`, ok: 'Đăng xuất', okIcon: 'logout' }))) return;
  Auth.logout();
  location.hash = '#/dang-nhap';
  UI.toast('Đã đăng xuất.', 'info');
}

function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  let [name, param] = hash.split('/');
  name = name || (Auth.user ? 'trang-chu' : 'dang-nhap');
  const isDoc = !!DOC_PAGES[name];
  const sc = ROUTE[name];
  if (!sc && !isDoc) return location.replace('#/' + (Auth.user ? 'trang-chu' : 'dang-nhap'));
  if (!Auth.user && !isDoc && name !== 'dang-nhap') return location.replace('#/dang-nhap');
  if (Auth.user && name === 'dang-nhap') return location.replace('#/trang-chu');
  if (sc?.manager && !Auth.isManager()) {
    UI.alert({ type: 'error', title: 'Không đủ quyền', message: `Chức năng <b>${esc(sc.name)}</b> chỉ dành cho người quản lý.` });
    return location.replace('#/trang-chu');
  }
  const page = sc || DOC_PAGES[name];
  document.body.classList.toggle('login', name === 'dang-nhap');
  document.body.classList.remove('menu-open');
  renderTop(page);
  renderSidebar(name);
  const view = $('#view');
  view.scrollTop = 0;
  (isDoc ? DOCS[name] : R[name])(view, param ? decodeURIComponent(param) : undefined);
  document.title = `${page.name} — Quản lý cửa hàng Vàng bạc Đá quý`;
}

/* Phím nóng: Alt+chữ cái mở màn hình; Ctrl+S lưu; Esc đóng thực đơn trên điện thoại */
document.addEventListener('keydown', (e) => {
  if (document.querySelector('.modal-overlay')) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    const b = $('#btnLuuPhieu') || $('#btnLuu');
    if (b) { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); b.click(); }
  }
  if (e.altKey && !e.ctrlKey && Auth.user && e.key.length === 1) {
    const s = SCREENS.find((x) => x.key && x.key.toLowerCase() === 'alt+' + e.key.toLowerCase());
    if (s) { e.preventDefault(); location.hash = '#/' + s.route; }
  }
  if (e.key === 'Escape') document.body.classList.remove('menu-open');
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b' && Auth.user) { e.preventDefault(); setMenu(!menuShown()); }
});

function tickClock() {
  const d = new Date();
  const days = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  $('#clock').textContent = `${days[d.getDay()]}, ${fmt.date(todayISO())} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

DB.load();
try { if (localStorage.getItem('qlvbdq_menu') === 'closed') document.body.classList.add('side-closed'); } catch { /* */ }
$('#btnMenu').addEventListener('click', (e) => { e.stopPropagation(); setMenu(!menuShown()); });
$('#scrim').addEventListener('click', () => setMenu(false));
$('#sidebar').addEventListener('click', (e) => { if (isNarrow() && e.target.closest('a.nav-item')) setMenu(false); });
window.addEventListener('hashchange', route);
tickClock(); setInterval(tickClock, 30000);
route();
