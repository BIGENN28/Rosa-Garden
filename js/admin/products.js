const imgSrc = u => u && u.startsWith('assets/') ? '../' + u : u;
import { initAdmin, esc, rupiah, toast, errMsg, $ } from './layout.js';
import { watchCollection, saveDoc, deleteDocById, uploadFile, deleteFile } from '../local-service.js';

initAdmin('products', () => {
  let cats = [], products = [], editing = null;
  const dlg = $('dlg'), form = $('form');
  const catName = id => (cats.find(c => c.id === id) || {}).name || '-';

  function render() {
    $('rows').innerHTML = products.length ? products.map(p =>
      '<tr><td>' + (p.image ? '<img class="thumb" src="' + esc(imgSrc(p.image)) + '" alt="">' : '<span class="thumb"></span>') + '</td><td>' + esc(p.name) + '</td><td>' + esc(catName(p.category)) +
      '</td><td>' + esc(rupiah(p.price)) + '</td><td><label class="chk"><input type="checkbox" data-av="' + esc(p.id) + '"' + (p.available !== false ? ' checked' : '') + '> ' + (p.available !== false ? 'Ya' : 'Habis') +
      '</label></td><td class="row-actions"><button class="a-btn a-btn--ghost" data-edit="' + esc(p.id) + '">Edit</button><button class="a-btn a-btn--danger" data-del="' + esc(p.id) + '">Hapus</button></td></tr>').join('')
      : '<tr><td colspan="6" class="empty-row">Belum ada produk. Klik Tambah produk.</td></tr>';
  }
  const catOptions = () => { form.category.innerHTML = '<option value="">Pilih kategori</option>' + cats.map(c => '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>').join(''); };

  watchCollection('categories', c => { cats = c; render(); }, 'order');
  watchCollection('products', p => { products = p.sort((a, b) => String(a.name).localeCompare(String(b.name))); render(); });

  function open(p) {
    editing = p || null; form.reset(); catOptions(); $('fErr').hidden = true;
    $('dTitle').textContent = p ? 'Edit produk' : 'Tambah produk';
    if (p) { form.name.value = p.name; form.category.value = p.category; form.price.value = p.price; form.description.value = p.description || ''; form.available.checked = p.available !== false; }
    const pv = $('prev'); pv.hidden = !(p && p.image); if (p && p.image) pv.src = imgSrc(p.image);
    dlg.showModal();
  }
  $('addBtn').addEventListener('click', () => open(null));
  $('cancel').addEventListener('click', () => dlg.close());
  form.file.addEventListener('change', () => { const f = form.file.files[0]; if (f) { $('prev').src = URL.createObjectURL(f); $('prev').hidden = false; } });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const err = m => { $('fErr').textContent = m; $('fErr').hidden = false; };
    const name = form.name.value.trim(), price = Number(form.price.value), file = form.file.files[0];
    if (name.length < 2) return err('Isi nama produk.');
    if (!form.category.value) return err('Pilih kategori.');
    if (!Number.isFinite(price) || price < 0 || form.price.value === '') return err('Harga tidak valid.');
    if (file && (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024)) return err('Foto harus berupa gambar di bawah 5 MB.');
    const btn = $('save'); btn.disabled = true; btn.textContent = 'Menyimpan...';
    try {
      const data = { name, category: form.category.value, price, description: form.description.value.trim(), available: form.available.checked,
        image: editing ? editing.image || '' : '', imagePath: editing ? editing.imagePath || '' : '' };
      let oldPath = '';
      if (file) { const up = await uploadFile(file, 'products'); oldPath = data.imagePath; data.image = up.url; data.imagePath = up.path; }
      await saveDoc('products', editing ? editing.id : null, data);
      if (oldPath) await deleteFile(oldPath);
      dlg.close(); toast('Produk disimpan');
    } catch (ex) { console.error(ex); err(errMsg(ex)); }
    finally { btn.disabled = false; btn.textContent = 'Simpan'; }
  });

  $('rows').addEventListener('click', async e => {
    const ed = e.target.dataset.edit, del = e.target.dataset.del;
    if (ed) open(products.find(p => p.id === ed));
    if (del) {
      const p = products.find(x => x.id === del);
      if (!confirm('Hapus produk "' + p.name + '"? Tindakan ini tidak bisa dibatalkan.')) return;
      try { await deleteDocById('products', del); await deleteFile(p.imagePath); toast('Produk dihapus'); } catch (ex) { toast(errMsg(ex), true); }
    }
  });
  $('rows').addEventListener('change', async e => {
    const id = e.target.dataset.av; if (!id) return;
    try { await saveDoc('products', id, { available: e.target.checked }); toast(e.target.checked ? 'Ditandai tersedia' : 'Ditandai habis'); }
    catch (ex) { toast(errMsg(ex), true); e.target.checked = !e.target.checked; }
  });
});
