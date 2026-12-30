import { login, logout, watchAuth, isAdminUser, DEFAULT_ADMIN } from '../local-service.js';

export { logout };
// Dipakai semua halaman admin: arahkan ke login jika belum masuk atau bukan admin.
export function requireAdmin(onOk) {
  watchAuth(async u => {
    if (!u || !(await isAdminUser(u))) { location.replace('login.html'); return; }
    onOk(u);
  });
}

const form = document.getElementById('loginForm');
if (form) {
  const err = document.getElementById('loginError');
  const show = m => { err.textContent = m; err.hidden = !m; };
  // Isi otomatis atau tampilkan info akun default lokal
  if (!form.email.value) form.email.placeholder = DEFAULT_ADMIN.email;
  form.addEventListener('submit', async e => {
    e.preventDefault(); show('');
    const btn = form.querySelector('button'); btn.disabled = true;
    try {
      const cred = await login(form.email.value.trim(), form.password.value);
      if (!(await isAdminUser(cred.user))) { await logout(); return show('Akun ini tidak terdaftar sebagai admin.'); }
      location.href = 'dashboard.html';
    } catch (ex) {
      show(ex.message || 'Email atau password salah.');
    } finally { btn.disabled = false; }
  });
}
