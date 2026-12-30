import { initAdmin, esc, rupiah, fmtDate, $ } from './layout.js';
import { watchCollection } from '../local-service.js';

initAdmin('dashboard', () => {
  let orders = [], products = [];
  const dayKey = d => d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();

  function render() {
    const now = new Date(), today = dayKey(now);
    const done = orders.filter(o => o.status === 'completed');
    $('sTotal').textContent = orders.length;
    $('sToday').textContent = orders.filter(o => o.createdAt && o.createdAt.toDate && dayKey(o.createdAt.toDate()) === today).length;
    $('sProducts').textContent = products.length;
    $('sRevenue').textContent = rupiah(done.reduce((s, o) => s + (Number(o.total) || 0), 0));

    const days = [...Array(7)].map((_, i) => { const d = new Date(now); d.setDate(now.getDate() - (6 - i)); return d; });
    const sums = days.map(d => done.filter(o => o.createdAt && o.createdAt.toDate && dayKey(o.createdAt.toDate()) === dayKey(d)).reduce((s, o) => s + (Number(o.total) || 0), 0));
    const max = Math.max(...sums, 1);
    $('chart').innerHTML = days.map((d, i) =>
      '<div class="chart__col" title="' + esc(rupiah(sums[i])) + '"><span class="chart__val">' + (sums[i] ? esc(rupiah(sums[i])) : '') + '</span><div class="chart__bar" style="height:' + Math.round(sums[i] / max * 100) + '%"></div><span class="chart__lbl">' +
      esc(new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric' }).format(d)) + '</span></div>').join('');

    const recent = orders.slice(0, 6);
    $('recent').innerHTML = recent.length ? recent.map(o =>
      '<tr><td>' + esc(o.orderNumber) + '</td><td>' + esc(o.customerName) + '</td><td>' + esc(fmtDate(o.createdAt)) + '</td><td>' + esc(rupiah(o.total)) +
      '</td><td><span class="st st--' + esc(o.status) + '">' + esc(o.status) + '</span></td></tr>').join('')
      : '<tr><td colspan="5" class="empty-row">Belum ada pesanan.</td></tr>';
  }
  watchCollection('orders', o => { orders = o; render(); }, 'createdAt', 'desc');
  watchCollection('products', p => { products = p; render(); });
});
