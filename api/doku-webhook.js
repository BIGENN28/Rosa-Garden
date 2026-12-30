export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const notification = req.body;
    console.log('Notifikasi DOKU masuk:', JSON.stringify(notification));

    // TODO: Tambahkan logika simpan ke database (Firebase/Supabase)
    // atau kirim notifikasi otomatis ke Telegram/Email kasir di sini.

    return res.status(200).json({ message: 'OK' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
