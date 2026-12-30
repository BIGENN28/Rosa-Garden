import { initAdmin, esc, rupiah, fmtDate, toast, errMsg, $ } from './layout.js';
import { watchCollection, updateOrderStatus, deleteDocById, ORDER_STATUSES } from '../local-service.js';

initAdmin('orders', () => {
  let orders = [], filter = 'all', known = null, openId = null;
  const dlg = $('dlg');
  const typeLbl = { 'dine-in': 'Dine In', 'take-away': 'Take Away' };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  $('chips').innerHTML = ['all', ...ORDER_STATUSES].map(s => '<button data-s="' + s + '"' + (s === 'all' ? ' class="is-on"' : '') + '>' + (s === 'all' ? 'Semua' : cap(s)) + '</button>').join('');
  $('chips').addEventListener('click', e => {
    if (!e.target.dataset.s) return; filter = e.target.dataset.s;
    $('chips').querySelectorAll('button').forEach(b => b.classList.toggle('is-on', b === e.target)); render();
  });

  function render() {
    const list = orders.filter(o => filter === 'all' || o.status === filter);
    $('rows').innerHTML = list.length ? list.map(o =>
      '<tr class="is-click" data-id="' + esc(o.id) + '" tabindex="0"><td>' + esc(o.orderNumber) + '</td><td>' + esc(o.customerName) + '</td><td>' + esc(typeLbl[o.orderType] || o.orderType) + (o.tableNumber ? ' · Meja ' + esc(o.tableNumber) : '') +
      '</td><td>' + esc(fmtDate(o.createdAt)) + '</td><td>' + esc(rupiah(o.total)) + '</td><td><span class="st st--' + esc(o.status) + '">' + esc(o.status) + '</span></td></tr>').join('')
      : '<tr><td colspan="6" class="empty-row">Tidak ada pesanan.</td></tr>';
    if (openId && dlg.open) detail(orders.find(o => o.id === openId));
  }

  watchCollection('orders', list => {
    if (known) list.filter(o => !known.has(o.id) && o.status === 'pending').forEach(o => toast('Pesanan baru: ' + o.orderNumber + ' dari ' + o.customerName));
    known = new Set(list.map(o => o.id)); orders = list; render();
  }, 'createdAt', 'desc');

  function detail(o) {
    if (!o) { dlg.close(); return; }
    $('detail').innerHTML = '<h2>' + esc(o.orderNumber) + '</h2><span class="st st--' + esc(o.status) + '" style="justify-self:start">' + esc(o.status) + '</span>' +
      '<dl class="detail"><dt>Pelanggan</dt><dd>' + esc(o.customerName) + '</dd><dt>WhatsApp</dt><dd><a href="https://wa.me/' + esc(o.whatsapp) + '" target="_blank" rel="noopener" style="text-decoration:underline">+' + esc(o.whatsapp) + '</a></dd>' +
      '<dt>Jenis pesanan</dt><dd>' + esc(typeLbl[o.orderType] || o.orderType) + (o.tableNumber ? ', Meja ' + esc(o.tableNumber) : '') + '</dd><dt>Waktu</dt><dd>' + esc(fmtDate(o.createdAt)) + '</dd>' +
      (o.note ? '<dt>Catatan</dt><dd>' + esc(o.note) + '</dd>' : '') + '<dt>Pembayaran</dt><dd>' + (o.paymentStatus === 'unpaid' ? 'Belum dibayar' : esc(o.paymentStatus)) + '</dd></dl>' +
      '<ul class="lines">' + (o.items || []).map(i => '<li><span>' + esc(i.qty) + '× ' + esc(i.name) + '</span><span>' + esc(rupiah(i.qty * i.price)) + '</span></li>').join('') +
      '<li><b>Total</b><b>' + esc(rupiah(o.total)) + '</b></li></ul>' +
      '<label class="f">Ubah status<select id="stSel">' + ORDER_STATUSES.map(s => '<option value="' + s + '"' + (s === o.status ? ' selected' : '') + '>' + cap(s) + '</option>').join('') + '</select></label>' +
      '<div class="dlg__act"><button class="a-btn a-btn--danger" id="cancelOrder"' + (o.status === 'cancelled' ? ' disabled' : '') + '>Batalkan pesanan</button><button class="a-btn a-btn--danger" id="delOrder">Hapus</button><button class="a-btn a-btn--ghost" id="closeDlg">Tutup</button></div>';
    $('stSel').addEventListener('change', async e => { try { await updateOrderStatus(o.id, e.target.value); toast('Status diubah ke ' + cap(e.target.value)); } catch (ex) { toast(errMsg(ex), true); } });
    $('cancelOrder').addEventListener('click', async () => { if (!confirm('Batalkan pesanan ini?')) return; try { await updateOrderStatus(o.id, 'cancelled'); toast('Pesanan dibatalkan'); } catch (ex) { toast(errMsg(ex), true); } });
    $('delOrder').addEventListener('click', async () => { if (!confirm('Hapus pesanan ini secara permanen? Pendapatan dashboard ikut berkurang.')) return; try { await deleteDocById('orders', o.id); dlg.close(); toast('Pesanan dihapus'); } catch (ex) { toast(errMsg(ex), true); } });
    $('closeDlg').addEventListener('click', () => dlg.close());
    if (!dlg.open) dlg.showModal();
  }
  const pick = e => { const tr = e.target.closest('tr[data-id]'); if (tr) { openId = tr.dataset.id; detail(orders.find(o => o.id === openId)); } };
  $('rows').addEventListener('click', pick);
  $('rows').addEventListener('keydown', e => { if (e.key === 'Enter') pick(e); });
  dlg.addEventListener('close', () => { openId = null; });
});
