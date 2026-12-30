const CART_KEY = 'rosaGardenCart';
// Layanan data lokal dimuat terpisah agar navbar dan keranjang tetap jalan.
const FALLBACK = { heroTitle: 'ROSA GARDEN', heroTagline: 'Where Nature Meets Coffee', heroSub: 'Experience the beauty of nature in every cup.', address: 'Jalan Kampus Udayana, Jimbaran, Bali' };
const svcP = import('./local-service.js').catch(e => { console.error('Failed to load local service', e); return null; });
const $ = id => document.getElementById(id);

/* ---------- Jumlah item keranjang ---------- */
window.updateCartCount = () => {
  let n = 0;
  try { n = (JSON.parse(localStorage.getItem(CART_KEY)) || []).reduce((s, i) => s + (i.qty || 0), 0); } catch (e) {}
  document.querySelectorAll('[data-cart-count]').forEach(el => el.textContent = n);
};
window.updateCartCount();
window.addEventListener('storage', window.updateCartCount);

/* ---------- Navbar ---------- */
const nav = $('nav');
const onScroll = () => nav.classList.toggle('is-solid', 'solid' in nav.dataset || window.scrollY > 60);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });
const toggle = $('navToggle'), links = $('navLinks');
const setMenu = open => {
  links.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
toggle.addEventListener('click', () => setMenu(!links.classList.contains('is-open')));
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

/* ---------- Active Navbar Indicator (Scroll-Spy) ---------- */
const spySections = [...document.querySelectorAll('main section[id]')];
const spyLinks = [...links.querySelectorAll('a[href]')];

function updateActiveNav() {
  if (!spySections.length) return;
  const scrollPos = window.scrollY + (nav ? nav.offsetHeight : 72) + 80;
  let currentId = spySections[0].id;
  for (const sec of spySections) {
    if (scrollPos >= sec.offsetTop) {
      currentId = sec.id;
    }
  }
  spyLinks.forEach(a => {
    const href = a.getAttribute('href') || '';
    const isHome = (href === 'index.html' || href === '#home' || href === 'index.html#home');
    const isMatch = (currentId === 'home' && isHome) || href.endsWith('#' + currentId);
    a.classList.toggle('is-active', isMatch);
  });
}
if (spySections.length) {
  window.addEventListener('scroll', updateActiveNav, { passive: true });
  window.addEventListener('load', updateActiveNav);
  updateActiveNav();
}


/* ---------- Konten dari pengaturan admin ---------- */
const video = document.querySelector('.hero__video');
if (video) video.querySelector('source').addEventListener('error', () => video.classList.add('is-off'));

function buildHero(s) {
  const h1 = $('heroTitle'); if (!h1) return;
  const title = s.heroTitle;
  h1.textContent = ''; h1.setAttribute('aria-label', title);
  title.split(/\s+/).filter(Boolean).forEach(w => {
    const word = document.createElement('span'); word.className = 'hero__word'; word.setAttribute('aria-hidden', 'true');
    [...w].forEach((c, i) => {
      const ch = document.createElement('span'); ch.className = 'ch'; ch.textContent = c; ch.style.transitionDelay = (i * 70) + 'ms'; word.appendChild(ch);
    });
    h1.appendChild(word);
  });
  $('heroTagline').textContent = '“' + s.heroTagline + '”';
  $('heroSub').textContent = '“' + s.heroSub + '”';
  const hero = document.querySelector('.hero');
  if (hero && s.heroPoster) hero.style.backgroundImage = 'url(' + JSON.stringify(s.heroPoster) + ')';
  const saveData = (navigator.connection && navigator.connection.saveData) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (video) {
    if (s.heroPoster) video.poster = s.heroPoster;
    if (saveData) { video.classList.add('is-off'); video.removeAttribute('autoplay'); }
    else if (s.heroVideo) {
      const src = video.querySelector('source');
      src.removeAttribute('type'); src.src = s.heroVideo;
      video.classList.remove('is-off'); video.load(); video.play().catch(() => {});
    } else if (video.play) video.play().catch(() => {});
  }
}

function applySite(s) {
  buildHero(s);
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  set('cAddress', s.address);
  const row = (id, on) => { const el = $(id); if (el) el.hidden = !on; };
  row('rowWa', !!s.whatsapp); row('rowIg', !!s.instagram); row('rowHours', !!s.hours);
  if (s.whatsapp && $('cWa')) { $('cWa').href = 'https://wa.me/' + s.whatsapp; $('cWa').textContent = '+' + s.whatsapp; }
  if (s.instagram && $('cIg')) { $('cIg').href = 'https://instagram.com/' + s.instagram; $('cIg').textContent = '@' + s.instagram; }
  set('cHours', s.hours);
  if ($('mapFrame')) $('mapFrame').src = 'https://maps.google.com/maps?q=-8.785301029147195,115.17823932467883&output=embed';
  if ($('dirBtn')) $('dirBtn').href = 'https://maps.app.goo.gl/MtSevP2jXMqXnzHN9';
  if (s.aboutText && $('aboutParas')) {
    const box = $('aboutParas'); box.textContent = '';
    s.aboutText.split(/\n\s*\n/).forEach(t => { if (t.trim()) { const p = document.createElement('p'); p.textContent = t.trim(); box.appendChild(p); } });
  }
  const ai = $('aboutImg');
  if (ai && s.aboutImage) { ai.src = s.aboutImage; ai.hidden = false; }
}

/* ---------- Loader dan animasi pembuka ---------- */
const loader = $('loader');
const start = () => { if (loader) loader.classList.add('is-done'); document.body.classList.add('is-ready'); };
const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(r => window.addEventListener('load', r, { once: true }));
const siteReady = svcP.then(svc => svc ? svc.getSettings() : FALLBACK).then(applySite).catch(e => console.error(e));
Promise.all([loaded, Promise.race([siteReady, new Promise(r => setTimeout(r, 2500))])]).then(() => setTimeout(start, 500));
setTimeout(start, 4500);

const yr = $('year'); if (yr) yr.textContent = new Date().getFullYear();

/* ---------- Gallery (realtime) + lightbox ---------- */
const grid = $('galleryGrid'), lb = $('lightbox');
if (grid && lb) {
  const note = m => { grid.textContent = ''; const p = document.createElement('p'); p.className = 'gallery__empty'; p.textContent = m; grid.appendChild(p); };
  const draw = list => {
    if (!list.length) return note('Photos coming soon.');
    grid.textContent = '';
    list.forEach(g => {
      const b = document.createElement('button'); b.className = 'gallery__item';
      const img = document.createElement('img'); img.loading = 'lazy'; img.src = g.src; img.alt = g.caption || '';
      const cap = document.createElement('span'); cap.textContent = g.caption || '';
      b.append(img, cap);
      b.addEventListener('click', () => {
        lb.querySelector('img').src = g.src; lb.querySelector('img').alt = g.caption || '';
        lb.querySelector('figcaption').textContent = g.caption || '';
        lb.hidden = false; lb.querySelector('button').focus();
      });
      grid.appendChild(b);
    });
  };
  svcP.then(svc => {
    if (!svc || !svc.isConfigured()) note('Gallery is not available yet.');
    else svc.watchCollection('gallery', l => { draw(l); window.rgReveal(grid.querySelectorAll('.gallery__item')); }, 'createdAt', 'desc', () => note('Failed to load gallery.'));
  });
  const closeLb = () => { lb.hidden = true; };
  lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.lightbox__close')) closeLb(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });
}

/* ---------- Scroll reveal ---------- */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}), { threshold: 0.12 }) : null;
window.rgReveal = els => { if (!io) return; [...els].forEach(el => { el.classList.add('reveal'); io.observe(el); }); };
window.rgReveal(document.querySelectorAll('.about__photo, .about__text, .section h2, .contact__info, .contact__map'));

/* ---------- Transisi antarhalaman ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  e.preventDefault();
  document.body.classList.add('is-leaving');
  setTimeout(() => { location.href = a.href; }, 280);
});
window.addEventListener('pageshow', e => { if (e.persisted) document.body.classList.remove('is-leaving'); });
