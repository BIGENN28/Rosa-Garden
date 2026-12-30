import { initAdmin, toast, errMsg, $ } from './layout.js';
import { getSettings, saveSettings, uploadFile, deleteFile } from '../local-service.js';

initAdmin('settings', async () => {
  const secs = { content: $('sec-content'), settings: $('sec-settings') };
  const show = () => { const k = location.hash === '#settings' ? 'settings' : 'content'; secs.content.hidden = k !== 'content'; secs.settings.hidden = k !== 'settings'; };
  show(); window.addEventListener('hashchange', show);

  let cur = {};
  try { cur = await getSettings(); } catch (e) { toast(errMsg(e), true); }
  const fc = $('fContent'), fs = $('fSettings');
  ['heroTitle', 'heroTagline', 'heroSub', 'aboutText'].forEach(k => { fc[k].value = cur[k] || ''; });
  ['address', 'whatsapp', 'instagram', 'hours'].forEach(k => { fs[k].value = cur[k] || ''; });
  const imgSrc = u => u && u.startsWith('assets/') ? '../' + u : u;
  const info = () => {
    $('vInfo').textContent = cur.heroVideo ? 'Video aktif. Pilih file baru untuk mengganti (MP4/WebM, maks. 50 MB).' : 'MP4 atau WebM, maksimal 50 MB.';
    $('pInfo').textContent = cur.heroPoster ? 'Poster aktif. Pilih file baru untuk mengganti (maks. 5 MB).' : 'Maksimal 5 MB.';
    $('aInfo').textContent = cur.aboutImage ? 'Foto aktif. Pilih file baru untuk mengganti (maks. 5 MB).' : 'Maksimal 5 MB.';
  };
  info();

  const normPhone = raw => { let d = String(raw).replace(/\D/g, ''); if (d.startsWith('0')) d = '62' + d.slice(1); else if (d.startsWith('8')) d = '62' + d; return /^62\d{8,13}$/.test(d) ? d : null; };
  const busy = (f, on) => { const b = f.querySelector('button'); b.disabled = on; };

  fc.addEventListener('submit', async e => {
    e.preventDefault(); busy(fc, true);
    try {
      const data = { heroTitle: fc.heroTitle.value.trim(), heroTagline: fc.heroTagline.value.trim(), heroSub: fc.heroSub.value.trim(), aboutText: fc.aboutText.value.trim() };
      const media = [['heroVideo', 'heroVideo', 50, 'video/'], ['heroPoster', 'heroPoster', 5, 'image/'], ['aboutImage', 'aboutImage', 5, 'image/']];
      for (const [input, key, mb, type] of media) {
        const f = fc[input].files[0]; if (!f) continue;
        if (!f.type.startsWith(type) || f.size > mb * 1024 * 1024) throw new Error('File ' + f.name + ' harus berupa ' + (type === 'video/' ? 'video' : 'gambar') + ' di bawah ' + mb + ' MB.');
        toast('Mengunggah ' + f.name + '...');
        const up = await uploadFile(f, 'site');
        const old = cur[key + 'Path']; data[key] = up.url; data[key + 'Path'] = up.path;
        if (old) await deleteFile(old);
      }
      await saveSettings(data); Object.assign(cur, data); info();
      ['heroVideo', 'heroPoster', 'aboutImage'].forEach(i => { fc[i].value = ''; });
      toast('Konten website disimpan');
    } catch (ex) { console.error(ex); toast(ex.code ? errMsg(ex) : ex.message, true); }
    finally { busy(fc, false); }
  });

  fs.addEventListener('submit', async e => {
    e.preventDefault();
    const wa = normPhone(fs.whatsapp.value);
    if (!wa) return toast('Nomor WhatsApp tidak valid. Contoh: 08123456789', true);
    busy(fs, true);
    try {
      await saveSettings({ address: fs.address.value.trim(), whatsapp: wa, instagram: fs.instagram.value.trim().replace(/^@/, ''), hours: fs.hours.value.trim() });
      fs.whatsapp.value = wa; toast('Pengaturan disimpan');
    } catch (ex) { toast(errMsg(ex), true); }
    finally { busy(fs, false); }
  });
});
