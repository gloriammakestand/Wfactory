/* Notifikasi ke HP admin. Isinya diambil dari server memakai sesi yang sudah masuk, tidak dikirim lewat layanan notifikasi. */
const rp = n => 'Rp' + Number(n).toLocaleString('id-ID'), JUDUL = { baru: 'Pesanan baru', cek: 'Bukti bayar masuk, perlu dicek', dp: 'DP masuk', lunas: 'Pembayaran masuk' };
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil((async () => {
  let judul = 'Ada pesanan', isi = 'Buka admin untuk melihatnya.', tag = 'fe';
  try { const r = await fetch('/api/admin/kabar', { cache: 'no-store' }); if (r.ok) { const { pesanan: p } = await r.json(); if (p) { judul = JUDUL[p.status]; isi = `${p.nama}, ${rp(p.total)}\n${p.id}`; tag = p.id + p.status; } else { judul = 'Notifikasi menyala'; isi = 'Pesanan masuk akan muncul di sini.'; } } } catch (x) { /* tidak tersambung, pakai tulisan umum */ }
  for (const c of await self.clients.matchAll({ type: 'window' })) c.postMessage('pesanan');
  await self.registration.showNotification(judul, { body: isi, icon: '/admin/ikon-192.png', tag, renotify: true });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil((async () => { const c = (await self.clients.matchAll({ type: 'window' })).find(x => new URL(x.url).pathname.startsWith('/admin/')); return c ? c.focus() : self.clients.openWindow('/admin/'); })()); });
