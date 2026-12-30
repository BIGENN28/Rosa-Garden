import { initAdmin, esc, toast, errMsg, $ } from './layout.js';
import { watchCollection, saveDoc, deleteDocById } from '../local-service.js';

initAdmin('categories', () => {
  let cats = [], products = [], editing = null;
  const dlg = $('dlg'), form = $('form');
  const count = id => products.filter(p => p.category === id).length;

  function render() {
    $('rows').innerHTML = cats.length ? cats.map(c =>
      '<tr><td>' + esc(c.name) + '</td><td>' + count(c.id) + '</td><td class="row-actions"><button class="a-btn a-btn--ghost" data-edit="' + esc(c.id) + '">Edit</button><button class="a-btn a-btn--danger" data-del="' + esc(c.id) + '">Hapus</button></td></tr>').join('')
      : '<tr><td colspan="3" class="empty-row">Belum ada kategori.</td></tr>';
  }
  watchCollection('categories', c => { cats = c; render(); }, 'order');
  watchCollection('products', p => { products = p; render(); });

  function open(c) { editing = c || null; form.reset(); $('fErr').hidden = true; $('dTitle').textContent = c ? 'Edit kategori' : 'Tambah kategori'; if (c) form.name.value = c.name; dlg.showModal(); form.name.focus(); }
  $('addBtn').addEventListener('click', () => open(null));
  $('cancel').addEventListener('click', () => dlg.close());

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = form.name.value.trim();
    if (name.length < 2) { $('fErr').textContent = 'Isi nama kategori.'; $('fErr').hidden = false; return; }
    try {
      const order = editing ? (editing.order ?? 0) : (cats.reduce((m, c) => Math.max(m, c.order ?? 0), -1) + 1);
      await saveDoc('categories', editing ? editing.id : null, { name, order });
      dlg.close(); toast('Kategori disimpan');
    } catch (ex) { $('fErr').textContent = errMsg(ex); $('fErr').hidden = false; }
  });

  $('rows').addEventListener('click', async e => {
    const ed = e.target.dataset.edit, del = e.target.dataset.del;
    if (ed) open(cats.find(c => c.id === ed));
    if (del) {
      const n = count(del);
      if (n) return toast('Tidak bisa dihapus: masih dipakai ' + n + ' produk. Pindahkan produknya dulu.', true);
      if (!confirm('Hapus kategori ini?')) return;
      try { await deleteDocById('categories', del); toast('Kategori dihapus'); } catch (ex) { toast(errMsg(ex), true); }
    }
  });
});
