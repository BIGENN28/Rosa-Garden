// Layanan penyimpanan lokal (localStorage + IndexedDB untuk file media) tanpa Firebase
export const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];
export const isConfigured = () => true;

const DB_PREFIX = 'rg_local_';
const ADMIN_SESSION_KEY = 'rg_admin_session';
const MEDIA_DB_NAME = 'RosaGardenMediaDB';
const MEDIA_STORE = 'files';

// Akun admin default (bisa diubah di sini)
export const DEFAULT_ADMIN = {
  email: 'admin@rosagarden.com',
  password: 'admin123'
};

/* ---------- Seed Data Bawaan ---------- */
const PH = 'assets/images/placeholder-menu.svg';

const SEED_CATEGORIES = [
  { id: 'cat-classic-coffee', name: 'Classic Coffee', order: 0 },
  { id: 'cat-creation-coffee', name: 'Creation Coffee', order: 1 },
  { id: 'cat-milk-based', name: 'Milk Based', order: 2 },
  { id: 'cat-refreshing', name: 'Refreshing', order: 3 },
  { id: 'cat-tea', name: 'Tea', order: 4 },
  { id: 'cat-beer', name: 'Beer', order: 5 },
  { id: 'cat-rice-bowl', name: 'Rice Bowl', order: 6 },
  { id: 'cat-fried-rice', name: 'Fried Rice', order: 7 },
  { id: 'cat-indomie', name: 'Indomie', order: 8 },
  { id: 'cat-soto-sapi', name: 'Soto Sapi', order: 9 },
  { id: 'cat-snacks', name: 'Snacks', order: 10 },
  { id: 'cat-pastry', name: 'Pastry', order: 11 },
  { id: 'cat-sweet', name: 'Sweet', order: 12 }
];

const SEED_PRODUCTS = [
  // Classic Coffee
  { id: 'cc-1', name: 'Espresso', category: 'cat-classic-coffee', price: 16000, description: 'Single/double shot espresso house blend (Hot).', available: true, image: PH, imagePath: '' },
  { id: 'cc-2', name: 'Affogato', category: 'cat-classic-coffee', price: 23000, description: 'Es krim vanila disiram espresso hangat (Iced).', available: true, image: PH, imagePath: '' },
  { id: 'cc-3', name: 'Americano', category: 'cat-classic-coffee', price: 20000, description: 'Espresso dengan air panas/dingin (Hot 20K / Iced 21K).', available: true, image: 'assets/images/americano.jpeg', imagePath: '' },
  { id: 'cc-4', name: 'Cafe Latte', category: 'cat-classic-coffee', price: 23000, description: 'Espresso dengan susu segar creamy (Hot 23K / Iced 25K).', available: true, image: 'assets/images/cafe-latte.jpeg', imagePath: '' },
  { id: 'cc-5', name: 'Cappuccino', category: 'cat-classic-coffee', price: 23000, description: 'Espresso dengan foam susu tebal lembut (Hot 23K / Iced 25K).', available: true, image: PH, imagePath: '' },
  { id: 'cc-6', name: 'Mochaccino', category: 'cat-classic-coffee', price: 24000, description: 'Perpaduan espresso, cokelat, dan susu (Hot 24K / Iced 26K).', available: true, image: PH, imagePath: '' },

  // Creation Coffee
  { id: 'cr-1', name: 'Calm Latte (Rosa Calm Latte)', category: 'cat-creation-coffee', price: 27000, description: 'Signature Coffee perpaduan espresso, susu segar, almond, dan taburan cokelat (Iced).', available: true, image: 'assets/images/calm-latte.jpeg', imagePath: '' },
  { id: 'cr-2', name: 'Caramel Macchiatto', category: 'cat-creation-coffee', price: 27000, description: 'Espresso dengan susu, sirup vanila, dan saus karamel (Iced).', available: true, image: 'assets/images/caramel-macchiato.jpeg', imagePath: '' },
  { id: 'cr-3', name: 'Flavoured Latte', category: 'cat-creation-coffee', price: 25000, description: 'Pilihan rasa: Butterscotch, Vanilla, Caramel, Hazelnut, Almond, Palm Sugar (Hot 25K / Iced 27K).', available: true, image: PH, imagePath: '' },

  // Milk Based
  { id: 'mb-1', name: 'Mango Smoothie', category: 'cat-milk-based', price: 27000, description: 'Smoothie mangga segar dan creamy (Iced).', available: true, image: PH, imagePath: '' },
  { id: 'mb-2', name: 'Strawberry Smoothie', category: 'cat-milk-based', price: 27000, description: 'Smoothie stroberi segar dan creamy (Iced).', available: true, image: PH, imagePath: '' },
  { id: 'mb-3', name: 'Banana Smoothie', category: 'cat-milk-based', price: 25000, description: 'Smoothie pisang lembut dan creamy (Iced).', available: true, image: PH, imagePath: '' },
  { id: 'mb-4', name: 'Strawberry Milky', category: 'cat-milk-based', price: 25000, description: 'Susu segar dengan selai stroberi manis segar (Iced).', available: true, image: PH, imagePath: '' },
  { id: 'mb-5', name: 'Matcha', category: 'cat-milk-based', price: 25000, description: 'Matcha latte autentik dengan susu segar (Hot/Iced).', available: true, image: PH, imagePath: '' },
  { id: 'mb-6', name: 'Red Velvet', category: 'cat-milk-based', price: 25000, description: 'Minuman red velvet lembut dan manis (Hot/Iced).', available: true, image: PH, imagePath: '' },
  { id: 'mb-7', name: 'Chocolate', category: 'cat-milk-based', price: 24000, description: 'Cokelat klasik kaya rasa (Hot 24K / Iced 25K).', available: true, image: PH, imagePath: '' },

  // Refreshing
  { id: 'rf-1', name: 'Lychee Smashed Soda', category: 'cat-refreshing', price: 25000, description: 'Soda segar dengan buah leci.', available: true, image: PH, imagePath: '' },
  { id: 'rf-2', name: 'Strawberry Fizz', category: 'cat-refreshing', price: 23000, description: 'Minuman bersoda rasa stroberi menyegarkan.', available: true, image: PH, imagePath: '' },
  { id: 'rf-3', name: 'Juice Avocado', category: 'cat-refreshing', price: 18000, description: 'Jus alpukat segar.', available: true, image: PH, imagePath: '' },
  { id: 'rf-4', name: 'Juice Mango', category: 'cat-refreshing', price: 18000, description: 'Jus mangga segar.', available: true, image: PH, imagePath: '' },
  { id: 'rf-5', name: 'Juice Banana', category: 'cat-refreshing', price: 17000, description: 'Jus pisang segar.', available: true, image: PH, imagePath: '' },
  { id: 'rf-6', name: 'Juice Soursop', category: 'cat-refreshing', price: 17000, description: 'Jus sirsak segar.', available: true, image: PH, imagePath: '' },
  { id: 'rf-7', name: 'Juice Strawberry', category: 'cat-refreshing', price: 17000, description: 'Jus stroberi segar.', available: true, image: PH, imagePath: '' },

  // Tea
  { id: 'te-1', name: 'Sparkling Peach Tea', category: 'cat-tea', price: 21000, description: 'Teh buah persik dengan sensasi soda segar.', available: true, image: PH, imagePath: '' },
  { id: 'te-2', name: 'Lychee Tea', category: 'cat-tea', price: 20000, description: 'Es teh manis dengan buah leci.', available: true, image: PH, imagePath: '' },
  { id: 'te-3', name: 'Lemon Tea', category: 'cat-tea', price: 18000, description: 'Teh segar dengan perasan lemon.', available: true, image: PH, imagePath: '' },
  { id: 'te-4', name: 'Tea', category: 'cat-tea', price: 16000, description: 'Teh klasik Rosa Garden.', available: true, image: PH, imagePath: '' },

  // Beer
  { id: 'br-1', name: 'Large Bintang', category: 'cat-beer', price: 45000, description: 'Bir Bintang botol besar dingin.', available: true, image: 'assets/images/large-bintang.jpg', imagePath: '' },
  { id: 'br-2', name: 'Draft Beer', category: 'cat-beer', price: 35000, description: 'Draft beer dingin.', available: true, image: 'assets/images/draft-beer.png', imagePath: '' },
  { id: 'br-3', name: 'Small Bintang', category: 'cat-beer', price: 25000, description: 'Bir Bintang botol kecil dingin.', available: true, image: 'assets/images/small-bintang.jpg', imagePath: '' },

  // Rice Bowl
  { id: 'rb-1', name: 'Beef Rice Sambal Matah', category: 'cat-rice-bowl', price: 37000, description: 'Beef Bowl Series dengan irisan daging sapi, sambal matah segar khas Bali, selada, dan telur mata sapi.', available: true, image: 'assets/images/beef-rice-sambal-matah.jpeg', imagePath: '' },
  { id: 'rb-2', name: 'Beef Rice Blackpepper', category: 'cat-rice-bowl', price: 37000, description: 'Beef Bowl Series dengan daging sapi saus lada hitam gurih, selada, dan telur mata sapi.', available: true, image: 'assets/images/beef-rice-blackpepper.jpeg', imagePath: '' },
  { id: 'rb-3', name: 'Beef Rice Asam Manis', category: 'cat-rice-bowl', price: 37000, description: 'Beef Bowl Series dengan daging sapi saus asam manis, sayuran, dan telur mata sapi.', available: true, image: 'assets/images/beef-rice-asam-manis.jpeg', imagePath: '' },
  { id: 'rb-4', name: 'Chicken Asam Manis', category: 'cat-rice-bowl', price: 27000, description: 'Nasi hangat dengan ayam crispy saus asam manis.', available: true, image: 'assets/images/chicken-asam-manis.jpeg', imagePath: '' },
  { id: 'rb-5', name: 'Chicken Sambal Matah', category: 'cat-rice-bowl', price: 27000, description: 'Nasi hangat dengan ayam crispy topping sambal matah khas Bali dan telur mata sapi.', available: true, image: 'assets/images/chicken-sambal-matah.jpeg', imagePath: '' },
  { id: 'rb-6', name: 'Chicken Cabai Garam', category: 'cat-rice-bowl', price: 27000, description: 'Nasi hangat dengan ayam crispy tumis cabai garam dan bawang.', available: true, image: 'assets/images/chicken-cabai-garam.jpeg', imagePath: '' },
  { id: 'rb-7', name: 'Chicken Blackpepper', category: 'cat-rice-bowl', price: 28000, description: 'Nasi hangat dengan ayam saus lada hitam, selada, dan telur mata sapi.', available: true, image: 'assets/images/chicken-blackpepper.jpeg', imagePath: '' },
  { id: 'rb-8', name: 'Chicken Buttermilk', category: 'cat-rice-bowl', price: 28000, description: 'Nasi hangat dengan ayam crispy saus buttermilk creamy gurih.', available: true, image: PH, imagePath: '' },

  // Fried Rice
  { id: 'fr-1', name: 'NARUK (Nasi Goreng Daun Jeruk) - Telur', category: 'cat-fried-rice', price: 19000, description: 'Signature nasi goreng harum daun jeruk dengan topping telur.', available: true, image: 'assets/images/nasi-goreng-daun-jeruk.jpeg', imagePath: '' },
  { id: 'fr-2', name: 'NARUK (Nasi Goreng Daun Jeruk) - Bakso', category: 'cat-fried-rice', price: 26000, description: 'Signature nasi goreng harum daun jeruk dengan topping bakso.', available: true, image: 'assets/images/nasi-goreng-daun-jeruk.jpeg', imagePath: '' },
  { id: 'fr-3', name: 'NARUK (Nasi Goreng Daun Jeruk) - Ayam', category: 'cat-fried-rice', price: 28000, description: 'Signature nasi goreng harum daun jeruk dengan topping ayam.', available: true, image: 'assets/images/nasi-goreng-daun-jeruk.jpeg', imagePath: '' },

  // Indomie
  { id: 'im-1', name: 'Indomie Goreng / Kuah', category: 'cat-indomie', price: 18000, description: 'Indomie spesial ala Rosa Garden (pilih goreng atau kuah).', available: true, image: PH, imagePath: '' },
  { id: 'im-2', name: 'Indomie + Ice Tea', category: 'cat-indomie', price: 30000, description: 'Paket hemat Indomie lengkap dengan es teh manis.', available: true, image: PH, imagePath: '' },

  // Soto Sapi
  { id: 'ss-1', name: 'Nasi Soto Bakso + Ice Tea', category: 'cat-soto-sapi', price: 36000, description: 'Paket lengkap Nasi Soto Bakso Sapi dengan es teh manis.', available: true, image: 'assets/images/nasi-soto-bakso-sapi.jpeg', imagePath: '' },
  { id: 'ss-2', name: 'Nasi Soto Bakso Sapi', category: 'cat-soto-sapi', price: 25000, description: 'Kuah soto kaldu sapi gurih lengkap dengan bakso sapi dan nasi putih hangat.', available: true, image: 'assets/images/nasi-soto-bakso-sapi.jpeg', imagePath: '' },
  { id: 'ss-3', name: 'Soto Bakso Sapi', category: 'cat-soto-sapi', price: 19000, description: 'Soto kaldu sapi hangat dengan bakso sapi (tanpa nasi).', available: true, image: PH, imagePath: '' },

  // Snacks
  { id: 'sn-1', name: 'Mix Platter', category: 'cat-snacks', price: 35000, description: 'Sajian camilan lengkap berisi kentang goreng, chicken nugget, dan sosis goreng.', available: true, image: 'assets/images/mix-platter.jpeg', imagePath: '' },
  { id: 'sn-2', name: 'Fried Ekado', category: 'cat-snacks', price: 19000, description: 'Ekado goreng renyah gurih.', available: true, image: PH, imagePath: '' },
  { id: 'sn-3', name: 'Fried Gyoza', category: 'cat-snacks', price: 19000, description: 'Gyoza goreng krispi dengan saus cocol.', available: true, image: PH, imagePath: '' },
  { id: 'sn-4', name: 'Fried Meatballs', category: 'cat-snacks', price: 18000, description: 'Bakso goreng renyah.', available: true, image: PH, imagePath: '' },
  { id: 'sn-5', name: 'Dimsum', category: 'cat-snacks', price: 17000, description: 'Dimsum kukus hangat.', available: true, image: PH, imagePath: '' },
  { id: 'sn-6', name: 'French Fries', category: 'cat-snacks', price: 16000, description: 'Kentang goreng renyah gurih.', available: true, image: PH, imagePath: '' },

  // Pastry
  { id: 'ps-1', name: 'Chocolate Croissant', category: 'cat-pastry', price: 17000, description: 'Croissant renyah dengan isian cokelat lembut.', available: true, image: PH, imagePath: '' },
  { id: 'ps-2', name: 'Cheese Croissant', category: 'cat-pastry', price: 17000, description: 'Croissant renyah dengan keju gurih.', available: true, image: PH, imagePath: '' },
  { id: 'ps-3', name: 'Almond Croissant', category: 'cat-pastry', price: 17000, description: 'Croissant panggang dengan topping irisan almond.', available: true, image: PH, imagePath: '' },
  { id: 'ps-4', name: 'Pain Au Choco', category: 'cat-pastry', price: 17000, description: 'Pastry khas Prancis dengan isian cokelat batang.', available: true, image: PH, imagePath: '' },
  { id: 'ps-5', name: 'Apple Danish', category: 'cat-pastry', price: 17000, description: 'Danish pastry lembut dengan isian apel manis.', available: true, image: PH, imagePath: '' },
  { id: 'ps-6', name: 'Plain Croissant', category: 'cat-pastry', price: 16000, description: 'Butter croissant klasik renyah dan harum.', available: true, image: PH, imagePath: '' },

  // Sweet
  { id: 'sw-1', name: 'Cheese Cake', category: 'cat-sweet', price: 25000, description: 'Burnt cheesecake panggang lembut dan creamy.', available: true, image: 'assets/images/cheese-cake.jpeg', imagePath: '' },
  { id: 'sw-2', name: 'Chocolate Brownies', category: 'cat-sweet', price: 21000, description: 'Fudgy chocolate brownies lembut dengan taburan chocochips.', available: true, image: 'assets/images/chocolate-brownies.jpeg', imagePath: '' },
  { id: 'sw-3', name: 'Canai', category: 'cat-sweet', price: 12000, description: 'Roti canai hangat (tambahan topping +3K: Keju, Coklat, SKM, Madu, Caramel Sauce, Ice Cream).', available: true, image: 'assets/images/canai.jpeg', imagePath: '' },
  { id: 'sw-4', name: 'Topping Canai', category: 'cat-sweet', price: 3000, description: 'Pilihan: Keju, Coklat, SKM, Madu, Caramel Sauce.', available: true, image: 'assets/images/canai-cokelat-keju.jpeg', imagePath: '' },
  { id: 'sw-5', name: 'Donut Chocolate', category: 'cat-sweet', price: 10000, description: 'Donat lembut dengan topping cokelat.', available: true, image: PH, imagePath: '' },
  { id: 'sw-6', name: 'Ice Cream', category: 'cat-sweet', price: 8000, description: 'Pilihan rasa: Vanilla / Chocolate / Strawberry.', available: true, image: PH, imagePath: '' }
];

const SEED_GALLERY = [
  { id: 'gal-1', src: 'assets/images/rosa-gallery1.jpg', path: '', caption: 'Rosa Garden – Tropical Garden & Indoor Area', createdAt: 1733736000000 },
  { id: 'gal-2', src: 'assets/images/rosa-gallery2.jpg', path: '', caption: 'Rosa Garden – Cozy Seating Corner', createdAt: 1733736001000 },
  { id: 'gal-3', src: 'assets/images/rosa-gallery3.jpg', path: '', caption: 'Rosa Garden – Bright Morning Ambience', createdAt: 1733736002000 },
  { id: 'gal-4', src: 'assets/images/rosa-gallery4.jpeg', path: '', caption: 'Rosa Garden – Evening Vibes & Warm Lights', createdAt: 1733736003000 },
  { id: 'gal-5', src: 'assets/images/rosa-gallery5.jpeg', path: '', caption: 'Rosa Garden – Night Hangout Spot', createdAt: 1733736004000 },
  { id: 'gal-6', src: 'assets/images/rosa-gallery6.jpeg', path: '', caption: 'Rosa Garden – Relaxed Atmosphere', createdAt: 1733736005000 }
];

export const DEFAULT_SETTINGS = {
  heroTitle: 'ROSA GARDEN',
  heroTagline: 'Where Nature Meets Coffee',
  heroSub: 'Experience the beauty of nature in every cup.',
  address: 'Jl. Raya Kampus Unud, Jimbaran, Kec. Kuta Sel., Kabupaten Badung, Bali',
  whatsapp: '6287729084594',
  instagram: 'rosagardencorner',
  hours: 'Open daily, 09:00 AM – 11:00 PM WITA',
  aboutText: 'Rosa Garden is a tropical garden coffee shop located on Jalan Kampus Udayana, Jimbaran. We blend a modern interior with lush greenery to create a shady, calm, and cozy space where you can linger comfortably.\n\nBorn from a desire to build a relaxing spot near campus, Rosa Garden has become a favorite place for students to study, remote workers to focus, and friends to gather.',
  heroVideo: '',
  heroPoster: 'assets/images/rosa-gallery1.jpg',
  aboutImage: 'assets/images/rosa-gallery1.jpg'
};

function ensureSeed() {
  if (!localStorage.getItem(DB_PREFIX + 'seeded_v6')) {
    localStorage.setItem(DB_PREFIX + 'categories', JSON.stringify(SEED_CATEGORIES));
    localStorage.setItem(DB_PREFIX + 'products', JSON.stringify(SEED_PRODUCTS));
    localStorage.setItem(DB_PREFIX + 'gallery', JSON.stringify(SEED_GALLERY));
    if (!localStorage.getItem(DB_PREFIX + 'orders')) {
      localStorage.setItem(DB_PREFIX + 'orders', JSON.stringify([]));
    }
    localStorage.setItem(DB_PREFIX + 'settings', JSON.stringify(DEFAULT_SETTINGS));
    localStorage.setItem(DB_PREFIX + 'seeded_v6', '1');
  }
}
ensureSeed();

function readCol(name) {
  ensureSeed();
  try {
    return JSON.parse(localStorage.getItem(DB_PREFIX + name)) || [];
  } catch (e) {
    return [];
  }
}

const listeners = new Map();
function notify(name) {
  const subs = listeners.get(name);
  if (subs) subs.forEach(fn => fn());
  window.dispatchEvent(new CustomEvent('rg-data-change', { detail: { name } }));
}

window.addEventListener('storage', e => {
  if (e.key && e.key.startsWith(DB_PREFIX)) {
    const col = e.key.slice(DB_PREFIX.length);
    const subs = listeners.get(col);
    if (subs) subs.forEach(fn => fn());
  }
});

function writeCol(name, arr) {
  localStorage.setItem(DB_PREFIX + name, JSON.stringify(arr));
  notify(name);
}

/* ---------- Helper Timestamp agar kompatibel dengan fmtDate & dashboard ---------- */
function wrapTimestamps(item) {
  if (!item || typeof item !== 'object') return item;
  const copy = { ...item };
  if (typeof copy.createdAt === 'number') {
    const ms = copy.createdAt;
    copy.createdAt = {
      _ms: ms,
      toDate: () => new Date(ms),
      valueOf: () => ms
    };
  }
  return copy;
}

function sortItems(items, orderField, dir = 'asc') {
  if (!orderField) return items;
  const mult = dir === 'desc' ? -1 : 1;
  return [...items].sort((a, b) => {
    let va = a[orderField];
    let vb = b[orderField];
    if (va && typeof va === 'object' && '_ms' in va) va = va._ms;
    if (vb && typeof vb === 'object' && '_ms' in vb) vb = vb._ms;
    if (va == null && vb == null) return 0;
    if (va == null) return 1;
    if (vb == null) return -1;
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * mult;
    return String(va).localeCompare(String(vb)) * mult;
  });
}

/* ---------- Auth (admin lokal) ---------- */
export async function login(email, pw) {
  if (email.toLowerCase() === DEFAULT_ADMIN.email.toLowerCase() && pw === DEFAULT_ADMIN.password) {
    const user = { uid: 'local-admin-1', email: DEFAULT_ADMIN.email, isAdmin: true };
    localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(user));
    return { user };
  }
  const err = new Error('Email atau password salah.');
  err.code = 'auth/invalid-credential';
  throw err;
}

export async function logout() {
  localStorage.removeItem(ADMIN_SESSION_KEY);
}

export function watchAuth(cb) {
  const getUser = () => {
    try { return JSON.parse(localStorage.getItem(ADMIN_SESSION_KEY)); } catch (e) { return null; }
  };
  setTimeout(() => cb(getUser()), 0);
  const onStorage = e => { if (e.key === ADMIN_SESSION_KEY) cb(getUser()); };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}

export async function isAdminUser(user) {
  return !!(user && user.isAdmin);
}

/* ---------- Data umum (CRUD lokal) ---------- */
export async function listCollection(name, orderField, dir = 'asc') {
  const raw = readCol(name).map(wrapTimestamps);
  return sortItems(raw, orderField, dir);
}

export function watchCollection(name, cb, orderField, dir = 'asc', onErr) {
  const emit = () => {
    try {
      const data = sortItems(readCol(name).map(wrapTimestamps), orderField, dir);
      cb(data);
    } catch (e) {
      console.error(name, e);
      if (onErr) onErr(e);
    }
  };
  if (!listeners.has(name)) listeners.set(name, new Set());
  listeners.get(name).add(emit);
  setTimeout(emit, 0);
  return () => listeners.get(name)?.delete(emit);
}

export async function saveDoc(col, id, data) {
  const list = readCol(col);
  const clean = { ...data };
  if (clean.createdAt && typeof clean.createdAt === 'object' && '_ms' in clean.createdAt) {
    clean.createdAt = clean.createdAt._ms;
  }
  if (id) {
    const idx = list.findIndex(x => x.id === id);
    if (idx >= 0) list[idx] = { ...list[idx], ...clean };
    else list.push({ id, ...clean });
    writeCol(col, list);
    return id;
  }
  const newId = col.slice(0, 3) + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
  list.push({ id: newId, ...clean });
  writeCol(col, list);
  return newId;
}

export async function deleteDocById(col, id) {
  const list = readCol(col).filter(x => x.id !== id);
  writeCol(col, list);
}

export async function updateOrderStatus(id, status) {
  if (!ORDER_STATUSES.includes(status)) throw new Error('Status tidak valid');
  await saveDoc('orders', id, { status });
}

/* ---------- Penyimpanan Media Lokal (IndexedDB + DataURL fallback) ---------- */
function openMediaDB() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('No IndexedDB'));
    const req = indexedDB.open(MEDIA_DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(MEDIA_STORE)) {
        req.result.createObjectStore(MEDIA_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export async function uploadFile(file, folder) {
  const safe = file.name.replace(/[^\w.-]/g, '_');
  const path = folder + '/' + Date.now() + '-' + safe;
  if (file.type.startsWith('image/') && file.size <= 2 * 1024 * 1024) {
    const dataUrl = await fileToDataURL(file);
    return { url: dataUrl, path: '' };
  }
  try {
    const db = await openMediaDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE, 'readwrite');
      tx.objectStore(MEDIA_STORE).put(file, path);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return { url: 'idb://' + path, path };
  } catch (e) {
    const dataUrl = await fileToDataURL(file);
    return { url: dataUrl, path: '' };
  }
}

export async function resolveMediaUrl(url) {
  if (!url || !url.startsWith('idb://')) return url;
  const path = url.slice(6);
  try {
    const db = await openMediaDB();
    const file = await new Promise((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE, 'readonly');
      const req = tx.objectStore(MEDIA_STORE).get(path);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return file ? URL.createObjectURL(file) : '';
  } catch (e) {
    return '';
  }
}

export async function deleteFile(path) {
  if (!path) return;
  try {
    const db = await openMediaDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE, 'readwrite');
      tx.objectStore(MEDIA_STORE).delete(path);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    console.warn(e);
  }
}

/* ---------- Pengaturan situs ---------- */
export async function getSettings() {
  ensureSeed();
  const base = { ...DEFAULT_SETTINGS };
  try {
    const saved = JSON.parse(localStorage.getItem(DB_PREFIX + 'settings')) || {};
    Object.entries(saved).forEach(([k, v]) => {
      if (v !== '' && v != null) base[k] = v;
    });
    base.heroVideo = await resolveMediaUrl(base.heroVideo);
    base.heroPoster = await resolveMediaUrl(base.heroPoster);
    base.aboutImage = await resolveMediaUrl(base.aboutImage);
    return base;
  } catch (e) {
    return base;
  }
}

export async function saveSettings(data) {
  ensureSeed();
  let cur = {};
  try { cur = JSON.parse(localStorage.getItem(DB_PREFIX + 'settings')) || {}; } catch (e) {}
  const next = { ...cur, ...data };
  localStorage.setItem(DB_PREFIX + 'settings', JSON.stringify(next));
  notify('settings');
}

/* ---------- Checkout ---------- */
export async function validateCartItems(cart) {
  const products = readCol('products');
  const map = new Map(products.map(p => [p.id, p]));
  const checked = [], problems = [];
  cart.forEach(it => {
    const p = map.get(it.id);
    if (!p) {
      problems.push(it.name + ' sudah tidak tersedia di menu');
      return;
    }
    if (p.available === false) {
      problems.push(p.name + ' sedang habis');
      return;
    }
    checked.push({ id: it.id, name: p.name, price: Number(p.price), qty: it.qty });
  });
  return { items: cart.map(c => checked.find(x => x.id === c.id)).filter(Boolean), problems };
}

function newOrderNumber() {
  const d = new Date();
  const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const r = crypto.getRandomValues(new Uint8Array(4));
  return 'RG-' + ymd + '-' + [...r].map(n => chars[n % chars.length]).join('');
}

export async function createOrder(data) {
  const orders = readCol('orders');
  const orderNumber = newOrderNumber();
  orders.push({
    id: orderNumber,
    ...data,
    orderNumber,
    status: 'pending',
    paymentStatus: 'unpaid',
    createdAt: Date.now()
  });
  writeCol('orders', orders);
  return orderNumber;
}

/* ---------- Sinkron keranjang dengan menu terbaru ---------- */
export async function syncCart(cart) {
  const map = new Map(readCol('products').map(p => [p.id, p]));
  const issues = {};
  const next = cart.map(it => {
    const p = map.get(it.id);
    if (!p) { issues[it.id] = 'Tidak tersedia'; return it; }
    if (p.available === false) issues[it.id] = 'Habis';
    return { ...it, name: p.name, price: Number(p.price), image: p.image || '' };
  });
  return { cart: next, issues };
}