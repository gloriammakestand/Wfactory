/* Kabar ke HP pemilik Wfactory. Isinya diambil dari server memakai sesi yang sudah masuk, tidak dikirim lewat layanan notifikasi. */
const rp = n => 'Rp' + Number(n).toLocaleString('id-ID'), PAKET = { siap: 'Siap pakai', ongkir: 'Siap pakai + Ongkir', plus: 'Siap pakai + Ongkir Plus', template: 'Template', prompt: 'Prompt mentah', langganan: 'Langganan ongkir' };
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil((async () => {
  let judul = 'Wfactory', isi = 'Ada pembayaran masuk. Buka dasbor untuk melihatnya.';
  try { const { pesanan: p } = await (await fetch('/api/admin/kabar', { cache: 'no-store' })).json(); if (p && Date.now() - p.dibayar < 6e5) { judul = `${rp(p.harga)} masuk`; isi = `${p.nama} membeli ${PAKET[p.paket] || p.paket}`; } else if (p !== undefined) isi = 'Kabar ke HP ini sudah menyala.'; } catch (x) { /* sesi habis, pakai tulisan umum */ }
  await self.registration.showNotification(judul, { body: isi, icon: '/admin/ikon-192.png', tag: 'wf' + Date.now() });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil((async () => { const l = await self.clients.matchAll({ type: 'window' }), c = l.find(x => new URL(x.url).pathname.startsWith('/admin/')); return c ? c.focus() : self.clients.openWindow('/admin/#pesanan'); })()); });
