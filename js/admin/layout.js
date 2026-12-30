import { requireAdmin, logout } from './auth.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const rupiah = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n) || 0);
export const fmtDate = ts => ts && ts.toDate ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(ts.toDate()) : '-';
export const $ = id => document.getElementById(id);
export function toast(m, err) {
  const t = $('toast'); t.textContent = m; t.classList.toggle('is-err', !!err); t.classList.add('is-on');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('is-on'), 3000);
}
export const errMsg = e => e && e.code === 'permission-denied' ? 'Ditolak oleh Security Rules. Pastikan akun Anda terdaftar di admins.' : 'Terjadi kesalahan. Coba lagi.';

const NAV = [
  ['dashboard', 'Dashboard', 'dashboard.html'], ['products', 'Manage Products', 'products.html'],
  ['categories', 'Manage Categories', 'categories.html'], ['orders', 'Manage Orders', 'orders.html'],
  ['gallery', 'Manage Gallery', 'gallery.html'], ['content', 'Manage Website Content', 'settings.html#content'],
  ['settings', 'Settings', 'settings.html#settings']
];

export function initAdmin(page, ready) {
  requireAdmin(user => {
    const side = $('side');
    side.innerHTML = '<div class="side__top"><a class="side__brand" href="dashboard.html"><img src="../assets/images/a_clean_graphic_logo_on_a_transparent_background.png" alt="Rosa Garden" class="side__logo"><span>Rosa Garden</span></a><button class="side__toggle" aria-label="Menu" aria-expanded="false">☰</button></div>' +
      '<nav class="side__nav" aria-label="Menu admin">' + NAV.map(n => '<a data-k="' + n[0] + '" href="' + n[2] + '">' + n[1] + '</a>').join('') + '</nav>' +
      '<div class="side__foot"><span>' + esc(user.email) + '</span><a href="../index.html" target="_blank" rel="noopener">Lihat website</a><button id="logoutBtn">Logout</button></div>';
    const mark = () => {
      const key = page === 'settings' ? (location.hash === '#settings' ? 'settings' : 'content') : page;
      side.querySelectorAll('[data-k]').forEach(a => a.classList.toggle('is-active', a.dataset.k === key));
    };
    mark(); window.addEventListener('hashchange', mark);
    const tg = side.querySelector('.side__toggle');
    tg.addEventListener('click', () => tg.setAttribute('aria-expanded', side.classList.toggle('is-open')));
    $('logoutBtn').addEventListener('click', async () => { await logout(); location.replace('login.html'); });
    ready(user);
  });
}
