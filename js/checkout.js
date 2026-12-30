import { isConfigured, getSettings, validateCartItems, createOrder, saveDoc, syncCart } from './local-service.js';

const CART_KEY = 'rosaGardenCart';
const $ = id => document.getElementById(id);
const rupiah = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
const loadCart = () => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } };
const form = $('form');
const typeLabel = { 'dine-in': 'Dine In', 'take-away': 'Take Away' };

function fillList(ul, items) {
  ul.textContent = '';
  items.forEach(i => {
    const li = document.createElement('li');
    const a = document.createElement('span'), b = document.createElement('span');
    a.textContent = i.qty + '× ' + i.name; b.textContent = rupiah(i.qty * i.price);
    li.append(a, b); ul.appendChild(li);
  });
}

const showCart = list => {
  fillList($('mini'), list);
  $('total').textContent = rupiah(list.reduce((s, i) => s + i.qty * i.price, 0));
};

const first = loadCart();
if (!first.length) {
  $('checkoutView').innerHTML = '<h1>Checkout</h1><div class="empty"><p>Keranjang masih kosong, belum ada yang bisa dipesan.</p><a class="btn" href="menu.html">Lihat Menu</a></div>';
} else {
  showCart(first);
  syncCart(first).then(r => {
    const latest = loadCart();
    latest.forEach(it => { const s = r.cart.find(x => x.id === it.id); if (s) { it.name = s.name; it.price = s.price; it.image = s.image; } });
    localStorage.setItem(CART_KEY, JSON.stringify(latest));
    showCart(latest);
    const bad = latest.filter(i => r.issues[i.id]).map(i => i.name + ' (' + r.issues[i.id].toLowerCase() + ')');
    if (bad.length) showError('Ada menu yang tidak bisa dipesan: ' + bad.join(', ') + '. Ubah keranjang Anda terlebih dahulu.');
  }).catch(() => {});
}

function normalizePhone(raw) {
  let d = raw.replace(/[^\d]/g, '');
  if (d.startsWith('0')) d = '62' + d.slice(1);
  else if (d.startsWith('8')) d = '62' + d;
  return /^62\d{8,13}$/.test(d) ? d : null;
}

function validate() {
  const errs = {};
  const name = form.name.value.trim();
  if (name.length < 2) errs.name = 'Isi nama Anda.';
  const phone = normalizePhone(form.whatsapp.value);
  if (!phone) errs.whatsapp = 'Nomor WhatsApp tidak valid. Contoh: 08123456789.';
  const dine = form.type.value === 'dine-in';
  document.querySelectorAll('[data-err]').forEach(e => e.textContent = errs[e.dataset.err] || '');
  if (Object.keys(errs).length) { form.elements[Object.keys(errs)[0]].focus(); return null; }
  return { name, phone, dine, note: form.note.value.trim() };
}

const showError = m => { const e = $('formError'); e.textContent = m; e.hidden = !m; };

async function processDokuPayment(orderNumber, items, total, customer) {
  const resp = await fetch('/api/create-payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      orderId: orderNumber,
      totalAmount: total,
      customerName: customer.name,
      items: items.map(i => ({ name: i.name.slice(0, 50), price: i.price, qty: i.qty }))
    })
  });

  const data = await resp.json();
  if (!resp.ok) throw new Error(data.error || 'Gagal membuat sesi pembayaran DOKU dari server.');

  const paymentUrl = data.paymentUrl || data?.response?.payment?.url;
  if (paymentUrl) {
    return {
      mode: 'doku',
      paymentStatus: 'pending',
      paymentUrl,
      message: 'Silakan selesaikan pembayaran melalui halaman DOKU Checkout.'
    };
  }
  return {
    mode: 'doku',
    paymentStatus: 'pending',
    message: 'Menunggu pembayaran melalui DOKU.'
  };
}

form && form.addEventListener('submit', async ev => {
  ev.preventDefault(); showError('');
  const v = validate(); if (!v) return;
  const btn = $('submit'); btn.disabled = true; btn.textContent = 'Memproses pembayaran...';
  try {
    if (!isConfigured()) throw new Error('NOT_CONFIGURED');
    const { items, problems } = await validateCartItems(loadCart());
    if (problems.length) { showError('Pesanan belum dikirim. ' + problems.join('; ') + '. Ubah keranjang Anda lalu coba lagi.'); return; }
    const total = items.reduce((s, i) => s + i.qty * i.price, 0);
    const orderType = v.dine ? 'dine-in' : 'take-away';
    const orderNumber = await createOrder({
      customerName: v.name, whatsapp: v.phone, orderType, tableNumber: '', note: v.note, items, total
    });
    const payResult = await processDokuPayment(orderNumber, items, total, v);
    await saveDoc('orders', orderNumber, { paymentStatus: payResult.paymentStatus, paymentMethod: 'doku' });
    localStorage.removeItem(CART_KEY);
    window.updateCartCount && window.updateCartCount();
    if (payResult.paymentUrl) {
      window.location.href = payResult.paymentUrl;
      return;
    }
    await showDone({ orderNumber, items, total, orderType, payMessage: payResult.message, paymentStatus: payResult.paymentStatus, ...v });
  } catch (e) {
    console.error(e);
    showError('Pesanan gagal diproses: ' + (e.message || 'Periksa koneksi internet lalu coba lagi.'));
  } finally {
    btn.disabled = false; btn.textContent = 'Bayar dengan DOKU';
  }
});

async function showDone(o) {
  $('orderNo').textContent = o.orderNumber;
  if ($('donePayNote')) $('donePayNote').textContent = o.payMessage || 'Pembayaran diproses melalui DOKU.';
  fillList($('doneItems'), o.items);
  $('doneTotal').textContent = rupiah(o.total);
  $('doneMeta').textContent = o.name + ' · ' + typeLabel[o.orderType] + (o.note ? ' · Catatan: ' + o.note : '');
  const s = await getSettings();
  const lines = ['Halo Rosa Garden, saya ingin konfirmasi pesanan ' + o.orderNumber + '.', '',
    ...o.items.map(i => i.qty + '× ' + i.name + ' (' + rupiah(i.qty * i.price) + ')'), '',
    'Total: ' + rupiah(o.total), 'Pembayaran: DOKU (' + (o.paymentStatus || 'pending') + ')',
    'Jenis: ' + typeLabel[o.orderType],
    'Nama: ' + o.name, ...(o.note ? ['Catatan: ' + o.note] : [])];
  if (s.whatsapp) $('waBtn').href = 'https://wa.me/' + s.whatsapp + '?text=' + encodeURIComponent(lines.join('\n'));
  else $('waBtn').style.display = 'none';
  $('checkoutView').hidden = true; $('doneView').hidden = false;
  window.scrollTo({ top: 0 });
}