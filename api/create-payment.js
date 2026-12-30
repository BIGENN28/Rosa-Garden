import crypto from 'crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { orderId, totalAmount, customerName, items } = req.body;

    const CLIENT_ID = process.env.DOKU_CLIENT_ID;
    const SECRET_KEY = process.env.DOKU_SECRET_KEY;
    const IS_PRODUCTION = process.env.DOKU_IS_PRODUCTION === 'true';

    if (!CLIENT_ID || !SECRET_KEY) {
      return res.status(500).json({ error: 'DOKU_CLIENT_ID atau DOKU_SECRET_KEY belum diatur di Vercel Environment Variables.' });
    }

    const BASE_URL = IS_PRODUCTION
      ? 'https://api.doku.com'
      : 'https://api-sandbox.doku.com';

    const requestId = crypto.randomUUID();
    const requestTimestamp = new Date().toISOString().slice(0, 19) + 'Z';
    const requestTarget = '/checkout/v1/payment';

    const body = {
      order: {
        invoice_number: orderId || 'RG-' + Date.now(),
        amount: totalAmount,
        line_items: Array.isArray(items)
          ? items.map(item => ({
              name: item.name,
              price: item.price,
              quantity: item.qty
            }))
          : []
      },
      payment: {
        payment_due_date: 60
      },
      customer: {
        name: customerName || 'Pelanggan Rosa Garden'
      }
    };

    const jsonBody = JSON.stringify(body);
    const digest = crypto.createHash('sha256').update(jsonBody, 'utf8').digest('base64');

    const componentSignature =
      `Client-Id:${CLIENT_ID}\n` +
      `Request-Id:${requestId}\n` +
      `Request-Timestamp:${requestTimestamp}\n` +
      `Request-Target:${requestTarget}\n` +
      `Digest:${digest}`;

    const signature =
      'HMACSHA256=' +
      crypto.createHmac('sha256', SECRET_KEY).update(componentSignature).digest('base64');

    const response = await fetch(BASE_URL + requestTarget, {
      method: 'POST',
      headers: {
        'Client-Id': CLIENT_ID,
        'Request-Id': requestId,
        'Request-Timestamp': requestTimestamp,
        'Signature': signature,
        'Content-Type': 'application/json'
      },
      body: jsonBody
    });

    const data = await response.json();

    if (data.response?.payment?.url) {
      return res.status(200).json({ paymentUrl: data.response.payment.url });
    } else {
      return res.status(400).json({ error: 'Gagal membuat pembayaran', detail: data });
    }
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
