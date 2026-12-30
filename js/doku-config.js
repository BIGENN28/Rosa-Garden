// Konfigurasi DOKU Checkout untuk Rosa Garden
// PENTING: JANGAN PERNAH menaruh Secret Key DOKU di frontend (JavaScript browser).
// Gunakan backend Anda untuk memanggil API DOKU Checkout (/checkout/v1/payment)
// dengan signature HMAC-SHA256 dan mengembalikan { paymentUrl: "https://..." }.
export const DOKU_CONFIG = {
  // Ganti dengan 'production' saat sudah live
  environment: 'sandbox',
  // Client ID dari DOKU Back Office (Configuration -> API Keys)
  clientId: 'YOUR-DOKU-CLIENT-ID',
  // URL backend Anda yang membuat payment URL DOKU Checkout
  // POST JSON: { orderId, grossAmount, customerDetails, itemDetails }
  // Contoh: 'https://domain-anda.com/api/doku-checkout'
  checkoutEndpoint: ''
};
