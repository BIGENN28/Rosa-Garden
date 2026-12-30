import { isConfigured, watchCollection } from './local-service.js';

const CART_KEY = 'rosaGardenCart';
const $ = id => document.getElementById(id);
const rupiah = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
let cats = [], products = [], loadedC = false, loadedP = false, failed = false;
let activeCat = 'all', query = '', current = null, qty = 1;
const catName = id => (cats.find(c => c.id === id) || {}).name || '';

const media = (el, p) => {
  el.textContent = '';
  if (p.image) {
    const i = document.createElement('img'); i.src = p.image; i.alt = p.name; i.loading = 'lazy';
    i.addEventListener('error', () => i.remove()); el.appendChild(i);
  }
};

function renderChips() {
  if (activeCat !== 'all' && !cats.some(c => c.id === activeCat)) activeCat = 'all';
  const wrap = $('chips'); wrap.textContent = '';
  [{ id: 'all', name: 'Semua' }, ...cats].forEach(c => {
    const b = document.createElement('button');
    b.className = 'chip' + (c.id === activeCat ? ' is-on' : '');
    b.textContent = c.name;
    b.addEventListener('click', () => { activeCat = c.id; renderChips(); renderGrid(); });
    wrap.appendChild(b);
  });
}

function message(m) { const g = $('grid'); g.textContent = ''; const e = document.createElement('p'); e.className = 'empty'; e.textContent = m; g.appendChild(e); }

function renderGrid() {
  if (failed) return message('Menu gagal dimuat. Periksa koneksi internet lalu muat ulang halaman.');
  if (!loadedC || !loadedP) return message('Memuat menu...');
  const idx = id => { const i = cats.findIndex(c => c.id === id); return i < 0 ? 999 : i; };
  const list = products
    .filter(p => (activeCat === 'all' || p.category === activeCat) && ((p.name || '') + ' ' + (p.description || '')).toLowerCase().includes(query))
    .sort((a, b) => idx(a.category) - idx(b.category) || String(a.name).localeCompare(String(b.name)));
  if (!products.length) return message('Menu belum tersedia.');
  if (!list.length) return message('Menu tidak ditemukan. Coba kata kunci atau kategori lain.');
  const grid = $('grid'); grid.textContent = '';
  list.forEach(p => {
    const avail = p.available !== false;
    const c = document.createElement('article'); c.className = 'card';
    c.innerHTML = '<div class="card__img"></div><div class="card__body"><span class="card__cat"></span><h3></h3><p class="card__desc"></p><div class="card__foot"><span class="price"></span><button class="btn"></button></div></div>';
    const img = c.querySelector('.card__img');
    media(img, p);
    img.insertAdjacentText('afterbegin', (p.name || '?').charAt(0));
    if (!avail) { const b = document.createElement('span'); b.className = 'badge'; b.textContent = 'Habis'; img.appendChild(b); }
    c.querySelector('.card__cat').textContent = catName(p.category);
    c.querySelector('h3').textContent = p.name;
    c.querySelector('.card__desc').textContent = p.description || '';
    c.querySelector('.price').textContent = rupiah(p.price);
    const btn = c.querySelector('.btn'); btn.textContent = avail ? 'Add to Cart' : 'Habis'; btn.disabled = !avail;
    btn.addEventListener('click', () => addToCart(p, 1));
    img.addEventListener('click', () => openModal(p)); c.querySelector('h3').addEventListener('click', () => openModal(p));
    grid.appendChild(c);
  });
}

function addToCart(p, n) {
  let cart = []; try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) {}
  const hit = cart.find(i => i.id === p.id);
  if (hit) { hit.qty = Math.min(99, hit.qty + n); hit.price = p.price; } else cart.push({ id: p.id, name: p.name, price: p.price, image: p.image || '', qty: n });
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.updateCartCount && window.updateCartCount();
  toast(n + '× ' + p.name + ' masuk keranjang');
}
function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('is-on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('is-on'), 2200); }

function openModal(p) {
  current = p; qty = 1; $('mQty').textContent = 1;
  media($('mImg'), p);
  $('mTitle').textContent = p.name; $('mDesc').textContent = p.description || '';
  $('mCat').textContent = catName(p.category); $('mPrice').textContent = rupiah(p.price);
  const avail = p.available !== false;
  const add = $('mAdd'); add.disabled = !avail; add.textContent = avail ? 'Add to Cart' : 'Habis';
  $('modal').hidden = false; $('mClose').focus();
}
const closeModal = () => { $('modal').hidden = true; };
$('mClose').addEventListener('click', closeModal);
$('modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
$('mMinus').addEventListener('click', () => { qty = Math.max(1, qty - 1); $('mQty').textContent = qty; });
$('mPlus').addEventListener('click', () => { qty = Math.min(99, qty + 1); $('mQty').textContent = qty; });
$('mAdd').addEventListener('click', () => { addToCart(current, qty); closeModal(); });
$('search').addEventListener('input', e => { query = e.target.value.trim().toLowerCase(); renderGrid(); });

// Data realtime dari penyimpanan lokal: perubahan harga, stok, dan produk baru langsung tampil.
if (!isConfigured()) { failed = true; message('Menu belum bisa dimuat.'); }
else {
  const fail = () => { failed = true; renderGrid(); };
  renderGrid();
  watchCollection('categories', c => { cats = c; loadedC = true; renderChips(); renderGrid(); }, 'order', 'asc', fail);
  watchCollection('products', p => { products = p; loadedP = true; renderGrid(); }, null, 'asc', fail);
}
