'use strict';
/* ===== Tiện ích giao diện dùng chung: icon, định dạng, màn hình thông báo, bảng, in, xuất file ===== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ICON_PATHS = {
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
  truck: '<rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
  tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',
  inbox: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  clipboard: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
  checksq: '<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  bar: '<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',
  trend: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
  sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
  info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
  printer: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  checkc: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  xc: '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  gem: '<path d="M6 3h12l4 6-10 13L2 9z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>',
  menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
  edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  db: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
  undo: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
  chev: '<polyline points="9 18 15 12 9 6"/>',
  chevl: '<polyline points="15 18 9 12 15 6"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
};
const icon = (name, size = 18) => `<svg class="ic" viewBox="0 0 24 24" width="${size}" height="${size}" style="width:${size}px;height:${size}px" aria-hidden="true">${ICON_PATHS[name] || ''}</svg>`;

/* ---------- Định dạng (YCHT06: chuẩn hóa ngày tháng, tiền tệ, số lượng) ---------- */
const fmt = {
  money: (n) => Math.round(+n || 0).toLocaleString('vi-VN') + ' ₫',
  num: (n, d = 3) => (+n || 0).toLocaleString('vi-VN', { maximumFractionDigits: d }),
  pct: (r, d = 2) => (+(+r * 100).toFixed(d)).toLocaleString('vi-VN') + '%',
  date: (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : ''),
  datetime: (iso) => (iso ? `${fmt.date(iso)} ${iso.slice(11, 16)}` : ''),
};
function todayISO() { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
function nowISO() { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19); }
function addDays(iso, n) { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
const sum = (arr, f = (x) => x) => arr.reduce((s, x) => s + (+f(x) || 0), 0);

/* ---------- Ô nhập tiền: chỉ nhận ký số 0-9, tự chèn dấu phân cách hàng nghìn ---------- */
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.matches && t.matches('input.money')) {
    const digits = t.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    t.value = digits ? Number(digits).toLocaleString('vi-VN') : '';
  }
  if (t.matches && t.matches('input.digits')) t.value = t.value.replace(/\D/g, '');
});
function getMoney(id) { const el = document.getElementById(id); const d = (el?.value || '').replace(/\D/g, ''); return d === '' ? NaN : Number(d); }
function setMoney(id, n) { const el = document.getElementById(id); if (el) el.value = n === '' || n == null || isNaN(n) ? '' : Math.round(n).toLocaleString('vi-VN'); }
function getNum(id) { const el = document.getElementById(id); const v = (el?.value ?? '').toString().trim().replace(',', '.'); return v === '' ? NaN : Number(v); }
const val = (id) => (document.getElementById(id)?.value ?? '').trim();

/* ---------- Trường nhập liệu ---------- */
function field({ id, label, req = false, hint = '', html, cls = '' }) {
  return `<div class="field ${cls}"><label for="${id}">${label}${req ? ' <span class="req">*</span>' : ''}</label>${html}${hint ? `<small class="hint">${hint}</small>` : ''}<div class="field-error" data-err="${id}"></div></div>`;
}
function options(list, selected, placeholder) {
  return (placeholder !== undefined ? `<option value="">${esc(placeholder)}</option>` : '') +
    list.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(selected ?? '') ? 'selected' : ''}>${esc(l ?? v)}</option>`).join('');
}
function setErr(id, msg) {
  const el = document.querySelector(`[data-err="${id}"]`);
  const ip = document.getElementById(id);
  if (el) el.textContent = msg || '';
  if (ip) ip.classList.toggle('invalid', !!msg);
}
function clearErrs(root = document) {
  $$('.field-error', root).forEach((e) => (e.textContent = ''));
  $$('.invalid', root).forEach((e) => e.classList.remove('invalid'));
}
/** Hiển thị lỗi tại từng ô và màn hình thông báo tổng hợp nguyên nhân. Trả về true nếu có lỗi. */
async function reportErrors(errs, title = 'Không thể lưu dữ liệu') {
  if (!errs.length) return false;
  errs.forEach((e) => e.id && setErr(e.id, e.msg));
  await UI.alert({ type: 'error', title, message: 'Thông tin nhập chưa hợp lệ. Vui lòng kiểm tra lại:', details: errs.map((e) => e.msg) });
  const first = errs.find((e) => e.id && document.getElementById(e.id));
  if (first) document.getElementById(first.id).focus();
  return true;
}

/* ---------- Bảng dữ liệu ---------- */
/** cols: [{h, v:(r,i)=>giá trị thuần (dùng khi xuất file), f:(r,i)=>HTML, cls}] */
function dataTable({ cols, rows, empty = 'Không có dữ liệu', rowAttr = () => '', foot = '', id = '' }) {
  const head = `<thead><tr>${cols.map((c) => `<th class="${c.cls || ''}">${c.h}</th>`).join('')}</tr></thead>`;
  const body = rows.length
    ? rows.map((r, i) => `<tr ${rowAttr(r, i)}>${cols.map((c) => `<td class="${c.cls || ''}">${c.f ? c.f(r, i) : esc(c.v ? c.v(r, i) : '')}</td>`).join('')}</tr>`).join('')
    : `<tr><td colspan="${cols.length}"><div class="empty">${empty}</div></td></tr>`;
  return `<table class="grid" ${id ? `id="${id}"` : ''}>${head}<tbody>${body}</tbody>${foot ? `<tfoot>${foot}</tfoot>` : ''}</table>`;
}
const badge = (text, kind) => `<span class="badge b-${kind}">${esc(text)}</span>`;
function statusBadge(s) {
  const ok = ['Đang kinh doanh', 'Đang hợp tác', 'Đang hoạt động', 'Đã giao', 'Hoàn thành', 'Đã xác nhận', 'Hoạt động'];
  const warn = ['Chưa giao', 'Chưa hoàn thành', 'Chờ xác nhận'];
  return badge(s, ok.includes(s) ? 'ok' : warn.includes(s) ? 'warn' : 'off');
}

/* ---------- Xuất file CSV (mở được bằng Excel, giữ tiếng Việt) ---------- */
function exportCSV(filename, cols, rows, title) {
  const q = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`;
  const lines = [];
  if (title) lines.push(q(title), '');
  lines.push(cols.map((c) => q(c.h.replace(/<[^>]+>/g, ''))).join(','));
  rows.forEach((r, i) => lines.push(cols.map((c) => q(c.v ? c.v(r, i) : '')).join(',')));
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  UI.toast(`Đã xuất file ${filename}`, 'success');
}
function downloadText(filename, text, type = 'application/json') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = filename; document.body.appendChild(a); a.click(); a.remove();
}

/* ---------- In ấn ---------- */
function printDoc(html) {
  const area = $('#printArea');
  area.innerHTML = html;
  document.body.classList.add('printing');
  const done = () => { document.body.classList.remove('printing'); area.innerHTML = ''; window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  setTimeout(() => { window.print(); setTimeout(done, 500); }, 50);
}

/** Chặn thực hiện lặp (vd. bấm Lưu nhiều lần khi đang chờ xác nhận) */
function guard(fn) {
  let running = false;
  return async (...args) => { if (running) return; running = true; try { return await fn(...args); } finally { running = false; } };
}

/* ---------- MH18: Màn hình thông báo ---------- */
const UI = {
  /** buttons: [{label, value, primary, danger}] — nút "primary" là nút mặc định (Enter). Esc = nút cuối có cancel:true */
  dialog({ type = 'info', title, message = '', details, html = '', buttons, wide = false, input, onOpen }) {
    const icons = { success: 'checkc', error: 'xc', warning: 'alert', confirm: 'help', info: 'info' };
    buttons = buttons || [{ label: 'Đóng', value: true, primary: true }];
    return new Promise((resolve) => {
      const prevFocus = document.activeElement;
      const ov = document.createElement('div');
      ov.className = 'modal-overlay';
      ov.innerHTML = `<div class="modal modal-${type} ${wide ? 'wide' : ''} ${html && !message ? 'plain' : ''}" role="alertdialog" aria-modal="true" aria-labelledby="dlgTitle">
        <div class="modal-head">${wide ? '' : `<span class="modal-icon">${icon(icons[type] || 'info', 20)}</span>`}<h3 id="dlgTitle">${esc(title)}</h3></div>
        <div class="modal-body">
          ${message ? `<p>${message}</p>` : ''}
          ${details && details.length ? `<ul class="modal-details" id="lstNguyenNhan">${details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
          ${html}
          ${input ? field({ id: 'dlgInput', label: input.label, req: input.required, html: input.type === 'select' ? `<select id="dlgInput">${options(input.options, input.value)}</select>` : `<textarea id="dlgInput" maxlength="255" placeholder="${esc(input.placeholder || '')}">${esc(input.value || '')}</textarea>` }) : ''}
        </div>
        <div class="modal-foot">${buttons.map((b, i) => `<button type="button" class="btn ${b.primary ? (b.danger ? 'btn-danger solid' : 'btn-primary') : (b.danger ? 'btn-danger' : '')}" data-i="${i}">${b.icon ? icon(b.icon, 16) : ''}${esc(b.label)}</button>`).join('')}</div>
      </div>`;
      document.body.appendChild(ov);
      const close = (v) => { ov.remove(); document.removeEventListener('keydown', onKey, true); if (prevFocus && prevFocus.focus) prevFocus.focus(); resolve(v); };
      const pick = (b) => {
        if (b.value !== false && b.value !== null && input) {
          const v = $('#dlgInput', ov).value.trim();
          if (input.required && !v) { setErr('dlgInput', `${input.label} không được để trống.`); $('#dlgInput', ov).focus(); return; }
          return close({ value: b.value, input: v });
        }
        close(input ? { value: b.value, input: null } : b.value);
      };
      $$('.modal-foot .btn', ov).forEach((btn) => btn.addEventListener('click', () => pick(buttons[+btn.dataset.i])));
      const cancelBtn = buttons.find((b) => b.cancel) || buttons[buttons.length - 1];
      const onKey = (e) => {
        const overlays = $$('.modal-overlay');
        if (overlays[overlays.length - 1] !== ov) return; // chỉ thông báo trên cùng nhận phím
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); pick(cancelBtn); }
        if (e.key === 'Enter' && !(e.target.tagName === 'TEXTAREA') && !(e.target.tagName === 'BUTTON')) {
          const def = buttons.find((b) => b.primary); if (def) { e.preventDefault(); pick(def); }
        }
      };
      document.addEventListener('keydown', onKey, true);
      if (onOpen) onOpen(ov);
      const focusEl = input ? $('#dlgInput', ov) : $(`.modal-foot .btn[data-i="${Math.max(0, buttons.findIndex((b) => b.primary))}"]`, ov);
      setTimeout(() => focusEl && focusEl.focus(), 0);
    });
  },
  alert(o) { return UI.dialog({ ...o, buttons: [{ label: 'Đồng ý', value: true, primary: true }] }); },
  confirm(o) {
    return UI.dialog({ type: o.type || 'confirm', ...o, buttons: [{ label: o.ok || 'Đồng ý', value: true, primary: true, danger: o.danger, icon: o.okIcon }, { label: o.cancel || 'Hủy', value: false, cancel: true }] });
  },
  toast(msg, kind = 'success') {
    const t = document.createElement('div');
    t.className = `toast ${kind}`;
    t.innerHTML = `${icon(kind === 'error' ? 'xc' : kind === 'info' ? 'info' : 'checkc')}<span>${esc(msg)}</span>`;
    $('#toasts').appendChild(t);
    setTimeout(() => t.remove(), 3200);
  },
  /** Phản hồi khi hệ thống đang xử lý (progress bar). */
  async busy(message, fn) {
    const ov = document.createElement('div');
    ov.className = 'modal-overlay';
    ov.innerHTML = `<div class="modal modal-info" role="status"><div class="modal-head"><span class="modal-icon">${icon('refresh', 20)}</span><h3>Đang xử lý…</h3></div><div class="modal-body"><p>${esc(message)}</p><div class="progress"><i></i></div></div></div>`;
    document.body.appendChild(ov);
    const t0 = performance.now();
    try { const r = await fn(); const wait = 280 - (performance.now() - t0); if (wait > 0) await new Promise((res) => setTimeout(res, wait)); return r; }
    finally { ov.remove(); }
  },
};
