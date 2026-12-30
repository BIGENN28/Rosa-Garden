const CART_KEY = 'rosaGardenCart';
const $ = id => document.getElementById(id);
const rupiah = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
const load = () => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } };
let issues = {};

const save = cart => {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.updateCartCount && window.updateCartCount();
  render();
};

function render() {
  const cart = load(), list = $('list');
  list.textContent = '';
  const items = cart.reduce((s, i) => s + i.qty, 0);
  const total = cart.reduce((s, i) => s + i.qty * i.price, 0);
  const blocked = cart.some(i => issues[i.id]);

  if (!cart.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.innerHTML = '<p>Keranjang masih kosong. Pilih menu favorit Anda dulu.</p><a class="btn" href="menu.html">Lihat Menu</a>';
    list.appendChild(li);
  }

  cart.forEach(it => {
    const li = document.createElement('li'); li.className = 'item';
    li.innerHTML = '<div class="item__img"></div><div><h3 class="item__name"></h3><p class="item__price"></p><div class="qty"><button data-a="minus" aria-label="Kurangi"></button><output></output><button data-a="plus" aria-label="Tambah"></button></div></div><div class="item__side"><span class="item__sub"></span><button class="item__remove" data-a="remove">Hapus</button></div>';
    const img = li.querySelector('.item__img');
    if (it.image) { const i = document.createElement('img'); i.src = it.image; i.alt = it.name; i.addEventListener('error', () => i.remove()); img.appendChild(i); }
    img.insertAdjacentText('afterbegin', it.name.charAt(0));
    li.querySelector('.item__name').textContent = it.name;
    li.querySelector('.item__price').textContent = rupiah(it.price) + (issues[it.id] ? ' · ' + issues[it.id] : '');
    li.querySelector('[data-a=minus]').textContent = '−';
    li.querySelector('[data-a=plus]').textContent = '+';
    li.querySelector('output').textContent = it.qty;
    li.querySelector('.item__sub').textContent = rupiah(it.price * it.qty);
    li.addEventListener('click', e => {
      const a = e.target.dataset.a; if (!a) return;
      const c = load(), t = c.find(x => x.id === it.id); if (!t) return;
      if (a === 'plus') t.qty = Math.min(99, t.qty + 1);
      if (a === 'minus') t.qty = Math.max(1, t.qty - 1);
      save(a === 'remove' ? c.filter(x => x.id !== it.id) : c);
    });
    list.appendChild(li);
  });

  $('sItems').textContent = items;
  $('sSub').textContent = rupiah(total);
  $('sTotal').textContent = rupiah(total);
  const off = !cart.length || blocked;
  $('checkout').classList.toggle('is-off', off);
  $('checkout').setAttribute('aria-disabled', off);
  $('clear').hidden = !cart.length;
}

$('clear').addEventListener('click', () => { if (confirm('Kosongkan semua isi keranjang?')) save([]); });
window.addEventListener('storage', render);
render();

// Samakan harga, nama, dan ketersediaan dengan menu terbaru
import('./local-service.js').then(m => m.syncCart(load())).then(r => {
  const latest = load();
  latest.forEach(it => { const s = r.cart.find(x => x.id === it.id); if (s) { it.name = s.name; it.price = s.price; it.image = s.image; } });
  issues = r.issues;
  save(latest);
}).catch(e => console.error(e));
