const imgSrc = u => u && u.startsWith('assets/') ? '../' + u : u;
import { initAdmin, esc, toast, errMsg, $ } from './layout.js';
import { watchCollection, saveDoc, deleteDocById, uploadFile, deleteFile } from '../local-service.js';

initAdmin('gallery', () => {
  let items = [];
  function render() {
    $('grid').innerHTML = items.length ? items.map(g =>
      '<div class="gal__card"><img src="' + esc(imgSrc(g.src)) + '" alt="' + esc(g.caption) + '" loading="lazy"><div class="gal__body"><input type="text" value="' + esc(g.caption) + '" data-cap="' + esc(g.id) + '" maxlength="80" aria-label="Keterangan foto" placeholder="Keterangan"><button class="a-btn a-btn--danger" data-del="' + esc(g.id) + '">Hapus</button></div></div>').join('')
      : '<p class="panel">Belum ada foto. Klik Unggah foto.</p>';
  }
  watchCollection('gallery', l => { items = l; render(); }, 'createdAt', 'desc');

  $('file').addEventListener('change', async e => {
    const files = [...e.target.files]; let ok = 0;
    for (const f of files) {
      if (!f.type.startsWith('image/') || f.size > 5 * 1024 * 1024) { toast(f.name + ' dilewati: harus gambar di bawah 5 MB', true); continue; }
      try {
        toast('Mengunggah ' + f.name + '...');
        const up = await uploadFile(f, 'gallery');
        await saveDoc('gallery', null, { src: up.url, path: up.path, caption: f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '), createdAt: Date.now() });
        ok++;
      } catch (ex) { console.error(ex); toast(errMsg(ex), true); }
    }
    e.target.value = ''; if (ok) toast(ok + ' foto diunggah');
  });
  $('grid').addEventListener('change', async e => {
    const id = e.target.dataset.cap; if (!id) return;
    try { await saveDoc('gallery', id, { caption: e.target.value.trim() }); toast('Keterangan disimpan'); } catch (ex) { toast(errMsg(ex), true); }
  });
  $('grid').addEventListener('click', async e => {
    const id = e.target.dataset.del; if (!id) return;
    const g = items.find(x => x.id === id);
    if (!confirm('Hapus foto ini dari gallery?')) return;
    try { await deleteDocById('gallery', id); await deleteFile(g.path); toast('Foto dihapus'); } catch (ex) { toast(errMsg(ex), true); }
  });
});
