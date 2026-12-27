import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { tangani } from '../server/api.js';
import { d1, dunia, tanda, KUNCI, GERBANG } from './palsu.mjs';

const ASAL = 'https://toko.uji', contoh = id => { const w = {}; new Function('window', readFileSync(new URL(`../desain/${id}/config.js`, import.meta.url), 'utf8'))(w); return JSON.parse(JSON.stringify(w.TOKO)); };
function siapkan(env = {}) {
  const w = dunia(), e = { DB: d1(), MIDTRANS_SERVER_KEY: KUNCI, SITUS: ASAL, ...env }; globalThis.fetch = w.fetch;
  const panggil = async (m, jalur, isi, h = {}) => { const r = await tangani(new Request(ASAL + '/api' + jalur, { method: m, headers: h, body: isi === undefined ? undefined : JSON.stringify(isi) }), e), t = await r.text(); let d = t; try { d = JSON.parse(t); } catch { /* teks biasa */ } return { s: r.status, d, h: r.headers }; };
  const beli = async (paket = 'siap', desain = 'etalase', x = {}) => (await panggil('POST', '/pesanan', { desain, paket, nama: 'Budi', email: 'Budi@Contoh.id', isi: contoh(desain), ...x }));
  const lunas = async (paket, desain) => { const p = (await beli(paket, desain)).d; w.status[p.kode] = { transaction_status: 'settlement', gross_amount: `${{ siap: 55000, template: 49000, prompt: 15000 }[paket]}.00` }; await panggil('POST', '/notif', tanda({ order_id: p.kode, status_code: '200', gross_amount: w.status[p.kode].gross_amount })); return p; };
  return { w, e, panggil, beli, lunas };
}
const isiContoh = db => { for (const [k, v] of [['_umum', '{{nama}} {{tagline}} {{judul}} {{pembuka}} {{tombol}} {{pengumuman}} {{tentang}} {{cerita}} {{ukuran}} {{kontak}} {{produk}} {{latar}} {{teks}} {{aksen}} {{kedua}} {{huruf}} {{gerak}} {{desain}}'], ...['etalase', 'lembar', 'gantungan', 'rilis'].map(d => [d, '# Desain: ' + d])]) db.asli.prepare('INSERT INTO atur VALUES (?, ?)').run('prompt:' + k, v); };
const cookie = r => (r.h.get('Set-Cookie') || '').split(';')[0];

test('pesanan baru memakai harga server dan kabar pembayaran sendiri', async () => {
  const { w, beli, e } = siapkan(), r = await beli('template', 'lembar', { harga: 1 }); assert.equal(r.s, 201);
  const { b, h } = w.transaksi[0]; assert.equal(b.transaction_details.gross_amount, 49000); assert.equal(b.item_details[0].price, 49000); assert.equal(b.transaction_details.order_id, r.d.kode);
  assert.equal(h.get('X-Override-Notification'), ASAL + '/api/notif'); assert.equal(b.callbacks.finish, `${ASAL}/pesanan/?k=${r.d.k}`); assert.equal(e.DB.asli.prepare('SELECT status FROM pesanan').get().status, 'tunggu');
});
test('lewat pintu pembayaran toko baju: pesanan, status, dan kabar tanpa server key di sini', async () => {
  const { w, e, beli, panggil } = siapkan({ MIDTRANS_SERVER_KEY: undefined, ...GERBANG }), r = await beli('template', 'lembar', { harga: 1 }); assert.equal(r.s, 201); assert.equal(r.d.bayar, 'https://app.midtrans.com/snap/v4/' + r.d.kode);
  assert.deepEqual(w.gerbang[0], { kode: r.d.kode, jumlah: 49000, barang: 'Wfactory Template, lembar', nama: 'Budi', email: 'budi@contoh.id', selesai: `${ASAL}/pesanan/?k=${r.d.k}` }); assert.match(r.d.kode, /^WF-[0-9A-F]{10}$/); assert.equal(w.transaksi.length, 0);
  const status = () => e.DB.asli.prepare('SELECT status FROM pesanan').get().status, kabar = () => { e.DB.asli.exec('UPDATE pesanan SET dicek = 0'); return panggil('POST', '/notif', { order_id: r.d.kode, status_code: '200', gross_amount: '49000.00', signature_key: 'x' }); };
  await kabar(); assert.equal(status(), 'tunggu');
  w.status[r.d.kode] = { transaction_status: 'settlement', gross_amount: '1000.00' }; await kabar(); assert.equal(status(), 'tunggu');
  w.status[r.d.kode] = { transaction_status: 'settlement', gross_amount: '49000.00' }; await kabar(); assert.equal(status(), 'lunas');
});
test('pintu pembayaran yang sedang mati memberi pesan jelas', async () => { const { w, beli } = siapkan({ MIDTRANS_SERVER_KEY: undefined, ...GERBANG }); w.gerbangMati = true; const r = await beli(); assert.equal(r.s, 502); assert.match(JSON.stringify(r.d), /Coba beberapa menit lagi/); });
test('harga bisa diganti dari database', async () => {
  const { w, beli, e, panggil } = siapkan(); e.DB.asli.exec("INSERT INTO atur VALUES ('harga:prompt', '20000'), ('prompt:etalase', 'x')"); await beli('prompt'); assert.equal(w.transaksi[0].b.transaction_details.gross_amount, 20000); assert.equal((await panggil('GET', '/harga')).d.prompt, 20000);
});
test('pesanan yang tidak lengkap ditolak tanpa memanggil Midtrans', async () => {
  const { w, beli } = siapkan(); for (const x of [{ email: 'salah' }, { nama: ' ' }, { paket: 'gratis' }, { desain: '__proto__' }, { paket: 'constructor' }, { isi: null }, { isi: { nama: 'A', produk: Array(41).fill({}) } }]) assert.equal((await beli('siap', 'etalase', x)).s, 400, JSON.stringify(x).slice(0, 60)); assert.equal(w.transaksi.length, 0);
});
test('foto terlalu besar ditolak', async () => { const { beli } = siapkan(), i = contoh('etalase'); i.logo = 'data:image/png;base64,' + 'A'.repeat(1.8e6); assert.equal((await beli('siap', 'etalase', { isi: i })).s, 413); });
test('pesanan baru dibatasi per jaringan', async () => { const { beli } = siapkan(); let s; for (let i = 0; i < 13; i++) s = (await beli()).s; assert.equal(s, 429); });
test('isi paket tertutup sebelum lunas', async () => {
  const { beli, panggil } = siapkan(), p = (await beli('template')).d; for (const j of ['/berkas', '/prompt', '/pesanan?isi=1', '/terbit/mulai']) assert.equal((await panggil('GET', `${j}${j.includes('?') ? '&' : '?'}k=${p.k}`)).s, 402, j);
  assert.equal((await panggil('PUT', '/pesanan?k=' + p.k, { isi: contoh('etalase') })).s, 402); assert.equal((await panggil('GET', '/berkas?k=' + '0'.repeat(40))).s, 404);
});
test('kabar palsu dan jumlah yang tidak cocok tidak membuat lunas', async () => {
  const { w, beli, panggil } = siapkan(), p = (await beli('siap')).d, status = async () => (await panggil('GET', '/pesanan?k=' + p.k)).d.status, kabar = { order_id: p.kode, status_code: '200', gross_amount: '55000.00', transaction_status: 'settlement' };
  assert.equal((await panggil('POST', '/notif', { ...kabar, signature_key: 'x'.repeat(128) })).s, 200); assert.equal((await panggil('POST', '/notif', kabar)).s, 429); assert.equal(await status(), 'tunggu');
  assert.equal((await panggil('POST', '/notif', tanda(kabar))).s, 200); assert.equal(await status(), 'tunggu');
  w.status[p.kode] = { transaction_status: 'settlement', gross_amount: '1000.00' }; await panggil('POST', '/notif', tanda(kabar)); assert.equal(await status(), 'tunggu');
  w.status[p.kode] = { transaction_status: 'capture', fraud_status: 'challenge', gross_amount: '55000.00' }; await panggil('POST', '/notif', tanda(kabar)); assert.equal(await status(), 'tunggu');
  w.status[p.kode] = { transaction_status: 'settlement', gross_amount: '55000.00' }; await panggil('POST', '/notif', tanda(kabar)); assert.equal(await status(), 'lunas');
  w.status[p.kode].transaction_status = 'expire'; await panggil('POST', '/notif', tanda(kabar)); assert.equal(await status(), 'lunas');
  w.status[p.kode].transaction_status = 'refund'; await panggil('POST', '/notif', tanda(kabar)); assert.equal(await status(), 'kembali'); assert.equal((await panggil('GET', '/berkas?k=' + p.k)).s, 402);
});
test('kabar yang ditandatangani dengan Signature Secret Key lain tetap dicek ke Midtrans', async () => {
  const { e, w, beli, panggil } = siapkan(), p = (await beli('siap')).d; w.status[p.kode] = { transaction_status: 'settlement', gross_amount: '55000.00' };
  assert.equal((await panggil('POST', '/notif', { order_id: p.kode, status_code: '200', gross_amount: '55000.00', signature_key: 'a'.repeat(128) })).s, 200);
  assert.equal(e.DB.asli.prepare('SELECT status FROM pesanan').get().status, 'lunas'); assert.equal((await panggil('POST', '/notif', { order_id: 'WF-TIDAKADA' })).s, 200);
});
test('halaman pesanan mengecek sendiri saat kabar terlambat', async () => { const { w, beli, panggil } = siapkan(), p = (await beli('siap')).d; w.status[p.kode] = { transaction_status: 'settlement', gross_amount: '55000.00' }; const r = (await panggil('GET', '/pesanan?k=' + p.k)).d; assert.equal(r.status, 'lunas'); assert.equal(r.bayar, ''); assert.equal(r.email, undefined); });
test('tiap paket hanya membuka bagiannya', async () => {
  const { lunas, panggil, e } = siapkan(); isiContoh(e.DB); const t = await lunas('template', 'rilis'), r = await lunas('prompt', 'gantungan'), s = await lunas('siap', 'lembar'), g = async (j, p) => (await panggil('GET', `${j}?k=${p.k}`)).s;
  assert.deepEqual([await g('/berkas', t), await g('/prompt', t), await g('/terbit/mulai', t)], [200, 403, 403]); assert.deepEqual([await g('/berkas', r), await g('/prompt', r)], [403, 200]); assert.deepEqual([await g('/berkas', s), await g('/prompt', s), await g('/terbit/mulai', s)], [200, 403, 503]);
  const b = (await panggil('GET', '/berkas?k=' + t.k)).d; assert.deepEqual(Object.keys(b.berkas).sort(), ['gaya.css', 'gaya.js', 'index.html', 'inti.css', 'inti.js']); assert.equal(b.isi.nama, contoh('rilis').nama);
  const m = await lunas('template', 'kibar'); assert.ok((await panggil('GET', '/berkas?k=' + m.k)).d.berkas['gerak.js']);
});
test('prompt terisi penuh untuk semua desain', async () => {
  const { lunas, panggil, e } = siapkan(); isiContoh(e.DB); const kosong = await lunas('prompt', 'etalase'); e.DB.asli.exec("DELETE FROM atur WHERE kunci LIKE 'prompt:%'"); assert.equal((await panggil('GET', '/prompt?k=' + kosong.k)).s, 503); isiContoh(e.DB); for (const d of ['etalase', 'lembar', 'gantungan', 'rilis']) { const p = await lunas('prompt', d), t = (await panggil('GET', '/prompt?k=' + p.k)).d, c = contoh(d); assert.doesNotMatch(t, /\{\{|undefined|null|NaN/); assert.ok(t.includes(c.nama) && c.produk.every(x => t.includes(x.nama)) && t.includes(c.warna.aksen) && t.includes('# Desain: ' + d), d); }
});
test('isi bisa diubah setelah lunas dan pesanan bisa dicari', async () => {
  const { lunas, panggil } = siapkan(), p = await lunas('siap', 'etalase'), i = contoh('etalase'); i.nama = 'Nama Baru'; assert.equal((await panggil('PUT', '/pesanan?k=' + p.k, { isi: i })).s, 200); assert.equal((await panggil('GET', '/pesanan?isi=1&k=' + p.k)).d.isi.nama, 'Nama Baru');
  assert.equal((await panggil('POST', '/cari', { kode: p.kode.toLowerCase(), email: 'budi@contoh.id' })).d.k, p.k); assert.equal((await panggil('POST', '/cari', { kode: p.kode, email: 'lain@contoh.id' })).s, 404);
});
test('Midtrans yang tidak menjawab tidak merusak halaman pesanan', async () => { const { beli, panggil } = siapkan(), p = (await beli('siap')).d; globalThis.fetch = async () => { throw new TypeError('putus'); }; assert.equal((await panggil('GET', '/pesanan?k=' + p.k)).d.status, 'tunggu'); assert.equal((await beli('siap')).s, 502); });
test('situs lain tidak bisa mengirim permintaan', async () => { const { panggil, lunas } = siapkan(), p = await lunas('siap', 'etalase'); assert.equal((await panggil('PUT', '/pesanan?k=' + p.k, { isi: contoh('etalase') }, { Origin: 'https://jahat.uji' })).s, 403); });

const siapUnggah = async (panggil, p, c) => {
  const pr = await panggil('POST', '/terbit/proyek?k=' + p.k, {}, { Cookie: c }); if (pr.s !== 200) return pr; const f = { key: 'a'.repeat(32), value: 'PGgxPg==', metadata: { contentType: 'text/html' }, base64: true }, u = (l, d) => panggil('POST', `/terbit/unggah?langkah=${l}&k=${p.k}`, d, { 'X-Unggah': pr.d.jwt });
  assert.deepEqual((await u('cek', { hashes: [f.key] })).d.result, [f.key]); assert.equal((await u('unggah', [f])).s, 200); assert.equal((await u('catat', { hashes: [f.key] })).s, 200); return panggil('POST', '/terbit/rilis?k=' + p.k, { manifest: { '/index.html': f.key } }, { Cookie: c });
};
test('terbit lewat tombol izin Cloudflare', async () => {
  const { lunas, panggil, w, e } = siapkan({ CF_CLIENT_ID: 'id', CF_CLIENT_SECRET: 'rahasia' }), p = await lunas('siap', 'etalase'), lain = await lunas('siap', 'etalase');
  const m = await panggil('GET', '/terbit/mulai?k=' + p.k), u = new URL(m.h.get('Location')), st = u.searchParams.get('state'); assert.equal(u.searchParams.get('scope'), 'account-settings.read page.read page.write d1.read d1.write'); assert.equal(u.searchParams.get('redirect_uri'), ASAL + '/api/terbit/kembali');
  const basi = r => { assert.equal(r.s, 302); assert.equal(r.h.get('Location'), ASAL + '/pesanan/?izin=basi'); assert.equal(r.h.get('Set-Cookie'), null); };
  basi(await panggil('GET', `/terbit/kembali?code=kode-baik&state=${st}`)); basi(await panggil('GET', `/terbit/kembali?code=kode-baik&state=${st}`, undefined, { Cookie: 'wf_state=' + '0'.repeat(32) }));
  const r = await panggil('GET', `/terbit/kembali?code=kode-baik&state=${st}`, undefined, { Cookie: cookie(m) }); assert.equal(r.h.get('Location'), `${ASAL}/pesanan/?k=${p.k}&izin=ok`); const c = cookie(r); assert.match(r.h.get('Set-Cookie'), /HttpOnly; Secure/); assert.ok(!c.includes(w.token[0]));
  basi(await panggil('GET', `/terbit/kembali?code=kode-baik&state=${st}`, undefined, { Cookie: cookie(m) }));
  assert.equal((await panggil('POST', '/terbit/proyek?k=' + lain.k, {}, { Cookie: c })).s, 401); assert.equal((await panggil('POST', '/terbit/proyek?k=' + p.k, {})).s, 401);
  const h = await siapUnggah(panggil, p, c); assert.equal(h.s, 200, JSON.stringify(h.d)); assert.match(h.d.alamat, /^https:\/\/[a-z0-9-]+\.pages\.dev$/); assert.equal((await panggil('GET', '/pesanan?k=' + p.k)).d.alamat, h.d.alamat); assert.equal(w.rilis[0].branch, 'main');
  const pr = Object.values(w.proyek)[0], r0 = w.rilis[0], lihat = (await panggil('GET', '/pesanan?k=' + p.k)).d; assert.equal(r0.meta.main_module, '_worker.js'); assert.match(r0.server, /export default/); assert.deepEqual(r0.rute.include, ['/', '/api/*', '/foto/u/*']); assert.equal(pr.setelan.d1_databases.DB.id, 'basis-1'); assert.equal(pr.setelan.env_vars.KUNCI.type, 'secret_text'); assert.equal(lihat.dasbor, `${h.d.alamat}/kelola/#kunci=${pr.setelan.env_vars.KUNCI.value}`); assert.ok(!lihat.dasbor.includes(p.k)); assert.equal((await panggil('PUT', '/pesanan?k=' + p.k, { isi: contoh('etalase') })).s, 409);
  await siapUnggah(panggil, p, c).catch(() => {}); assert.equal(Object.keys(w.proyek).length, 1); assert.equal(Object.keys(w.basis).length, 1); assert.ok(!JSON.stringify(e.DB.asli.prepare('SELECT * FROM pesanan').all()).includes(w.token[0]));
});
test('izin yang dibatalkan atau gagal kembali ke halaman pesanan', async () => {
  const { lunas, panggil } = siapkan({ CF_CLIENT_ID: 'id', CF_CLIENT_SECRET: 'rahasia' }), p = await lunas('siap', 'etalase'); for (const [q, hasil] of [['error=access_denied', 'batal'], ['code=basi', 'gagal']]) { const m = await panggil('GET', '/terbit/mulai?k=' + p.k), st = new URL(m.h.get('Location')).searchParams.get('state'); assert.equal((await panggil('GET', `/terbit/kembali?${q}&state=${st}`, undefined, { Cookie: cookie(m) })).h.get('Location'), `${ASAL}/pesanan/?k=${p.k}&izin=${hasil}`); }
});
test('tombol izin baru tampil kalau ID dan secret terisi, dan spasi tempelan dari HP dibuang', async () => {
  for (const [env, ada] of [[{}, false], [{ CF_CLIENT_ID: 'id' }, false], [{ CF_CLIENT_ID: 'id', CF_CLIENT_SECRET: '  ' }, false], [{ CF_CLIENT_ID: ' id\n', CF_CLIENT_SECRET: ' rahasia\n' }, true]]) {
    const { lunas, panggil, w } = siapkan(env), p = await lunas('siap', 'etalase'), m = await panggil('GET', '/terbit/mulai?k=' + p.k); assert.equal((await panggil('GET', '/pesanan?k=' + p.k)).d.tombolIzin, ada); assert.equal(m.s, ada ? 302 : 503); if (!ada) continue;
    const u = new URL(m.h.get('Location')), f = w.fetch; let kirim = ''; assert.equal(u.searchParams.get('client_id'), 'id'); globalThis.fetch = (a, o) => { if (String(a).endsWith('/oauth2/token')) kirim = o.headers.Authorization; return f(a, o); };
    const r = await panggil('GET', '/terbit/kembali?code=kode-baik&state=' + u.searchParams.get('state'), undefined, { Cookie: cookie(m) }); assert.match(r.h.get('Location'), /&izin=ok$/); assert.equal(atob(kirim.replace('Basic ', '')), 'id:rahasia'); assert.ok(!JSON.stringify((await panggil('GET', '/pesanan?k=' + p.k)).d).includes('rahasia'));
  }
});
test('terbit dengan token tempelan, nama proyek yang sudah dipakai diberi akhiran', async () => {
  const { lunas, panggil, w } = siapkan(), p = await lunas('siap', 'etalase'); assert.equal((await panggil('POST', '/terbit/token?k=' + p.k, { token: 'b'.repeat(40) })).s, 400); assert.equal((await panggil('POST', '/terbit/token?k=' + p.k, { token: 'pendek' })).s, 400);
  const t = await panggil('POST', '/terbit/token?k=' + p.k, { token: ` ${w.token[0]} ` }); assert.equal(t.s, 200); const nama = contoh('etalase').nama.toLowerCase().replace(/[^a-z0-9]+/g, '-'); w.terpakai.push(nama);
  const h = await siapUnggah(panggil, p, cookie(t)); assert.equal(h.s, 200, JSON.stringify(h.d)); assert.match(h.d.alamat, new RegExp(`^https://${nama}-[0-9a-f]{4}\\.pages\\.dev$`));
});

test('admin: masuk, batas percobaan, harga, dan desain yang disembunyikan', async () => {
  const S = 'sandi-admin-uji', { panggil, beli, lunas, w } = siapkan({ SANDI_ADMIN: S }); assert.equal((await panggil('GET', '/admin/data')).s, 401); assert.equal((await siapkan().panggil('POST', '/admin/masuk', { sandi: '' })).s, 503); globalThis.fetch = w.fetch;
  assert.equal((await panggil('POST', '/admin/masuk', { sandi: 'salah' })).s, 401); const m = await panggil('POST', '/admin/masuk', { sandi: S }), c = { Cookie: cookie(m) }; assert.equal(m.s, 200); assert.match(m.h.get('Set-Cookie'), /HttpOnly; Secure; SameSite=Strict/);
  await lunas('siap', 'etalase'); await beli('template', 'lembar'); const d = (await panggil('GET', '/admin/data', undefined, c)).d; assert.equal(d.pesanan.length, 2); assert.deepEqual({ ...d.hitung }, { n: 1, total: 55000, bulan: 55000, nbulan: 1 }); assert.equal(d.uji, true);
  assert.equal((await panggil('PUT', '/admin/atur', { harga: { prompt: 20000 } })).s, 401); assert.equal((await panggil('PUT', '/admin/atur', { harga: { prompt: 5 } }, c)).s, 400); assert.equal((await panggil('PUT', '/admin/atur', { harga: { lain: 5000 } }, c)).s, 400);
  assert.equal((await panggil('PUT', '/admin/atur', { harga: { prompt: 20000 }, sembunyi: ['rilis', 'ngawur'], bantuan: '0812-3456-789', instagram: 'https://www.instagram.com/toko.uji/?igsh=x' }, c)).s, 200); assert.equal((await panggil('PUT', '/admin/atur', { instagram: '"><script>' }, c)).s, 400); assert.equal((await panggil('PUT', '/admin/atur', { kuota: 5 }, c)).s, 400); assert.deepEqual((await panggil('GET', '/info')).d, { harga: { siap: 55000, ongkir: 80000, plus: 150000, template: 49000, prompt: 20000, langganan: 70000 }, sembunyi: ['rilis'], bantuan: '628123456789', instagram: 'toko.uji', langganan: false }); assert.equal((await beli('siap', 'rilis')).s, 400);
  assert.equal((await panggil('GET', '/admin/data', undefined, { Cookie: cookie(m).slice(0, -1) + (cookie(m).endsWith('0') ? '1' : '0') })).s, 401); for (let i = 0; i < 7; i++) await panggil('POST', '/admin/masuk', { sandi: 'x' }); assert.equal((await panggil('POST', '/admin/masuk', { sandi: S })).s, 429);
});

/* ---------- Naik paket dan langganan ongkir ---------- */
async function bayarNaik(x, p, ke) {
  const r = await x.panggil('POST', '/naik?k=' + p.k, { ke }); if (r.s !== 201) return r; const t = x.e.DB.asli.prepare('SELECT * FROM tambahan ORDER BY rowid DESC').get(); x.w.status[t.kode] = { transaction_status: 'settlement', gross_amount: t.harga + '.00' };
  await x.panggil('POST', '/notif', tanda({ order_id: t.kode, status_code: '200', gross_amount: t.harga + '.00' })); return { ...r, t };
}
test('naik paket membayar selisih, berlaku setelah lunas, dan tidak bisa turun', async () => {
  const x = siapkan(), p = await x.lunas('template', 'lembar'), lihat = async () => (await x.panggil('GET', '/pesanan?k=' + p.k)).d; assert.deepEqual((await lihat()).naik, [{ ke: 'siap', harga: 6000 }, { ke: 'ongkir', harga: 31000 }]);
  const a = await x.panggil('POST', '/naik?k=' + p.k, { ke: 'siap' }); assert.equal(a.s, 201); assert.equal((await x.panggil('POST', '/naik?k=' + p.k, { ke: 'siap' })).d.bayar, a.d.bayar); assert.equal(x.w.transaksi.at(-1).b.transaction_details.gross_amount, 6000); assert.equal((await lihat()).paket, 'template'); assert.equal((await lihat()).tunggu.ke, 'siap'); assert.equal((await x.panggil('GET', '/terbit/mulai?k=' + p.k)).s, 403);
  const no = x.e.DB.asli.prepare('SELECT kode FROM tambahan').get().kode; x.w.status[no] = { transaction_status: 'settlement', gross_amount: '6000.00' }; x.e.DB.asli.exec('UPDATE tambahan SET dicek = 0'); const d = await lihat(); assert.equal(d.paket, 'siap'); assert.equal(d.tunggu, null); assert.deepEqual(d.naik, [{ ke: 'ongkir', harga: 25000 }]);
  assert.equal((await bayarNaik(x, p, 'ongkir')).t.harga, 25000); const akhir = await lihat(); assert.equal(akhir.paket, 'ongkir'); assert.equal(akhir.harga, 80000); for (const ke of ['siap', 'ongkir', 'lain', '']) assert.equal((await x.panggil('POST', '/naik?k=' + p.k, { ke })).s, 400);
  assert.equal((await x.panggil('POST', '/naik?k=' + (await x.beli('siap')).d.k, { ke: 'ongkir' })).s, 402); assert.ok(Object.keys((await x.panggil('GET', '/berkas?k=' + p.k)).d.dasbor).length > 0);
});
test('naik paket yang dikembalikan uangnya kembali ke paket lama', async () => { const x = siapkan(), p = await x.lunas('siap', 'lembar'), { t } = await bayarNaik(x, p, 'ongkir'); x.w.status[t.kode].transaction_status = 'refund'; await x.panggil('POST', '/notif', tanda({ order_id: t.kode, status_code: '200', gross_amount: '25000.00' })); assert.equal((await x.panggil('GET', '/pesanan?k=' + p.k)).d.paket, 'siap'); });
test('admin: ganti kata sandi memutus sesi lama, dan SANDI_ADMIN baru membatalkannya', async () => {
  const S = 'sandi-admin-uji', x = siapkan({ SANDI_ADMIN: S }), masuk = s => x.panggil('POST', '/admin/masuk', { sandi: s }), c = async s => ({ Cookie: cookie(await masuk(s)) }), lama = await c(S), data = h => x.panggil('GET', '/admin/data', undefined, h); assert.equal((await data(lama)).d.sandiAwal, true);
  assert.equal((await x.panggil('POST', '/admin/sandi', { lama: S, baru: 'Baru-sekali-77' })).s, 401); assert.equal((await x.panggil('POST', '/admin/sandi', { lama: 'salah', baru: 'Baru-sekali-77' }, lama)).s, 401); for (const baru of ['pendek', 'password-toko', 'aaaaaaaaaaaa']) assert.equal((await x.panggil('POST', '/admin/sandi', { lama: S, baru }, lama)).s, 400);
  const g = await x.panggil('POST', '/admin/sandi', { lama: S, baru: 'Baru-sekali-77' }, lama); assert.equal(g.s, 200); assert.equal((await data(lama)).s, 401); assert.equal((await data({ Cookie: cookie(g) })).d.sandiAwal, false); assert.equal((await masuk(S)).s, 401); assert.equal((await masuk('Baru-sekali-77')).s, 200);
  assert.ok(!JSON.stringify(x.e.DB.asli.prepare('SELECT * FROM atur').all()).includes('Baru-sekali')); x.e.SANDI_ADMIN = 'sandi-cadangan-1'; assert.equal((await masuk('Baru-sekali-77')).s, 401); assert.equal((await masuk('sandi-cadangan-1')).s, 200);
});
test('paket prompt ditolak selama teksnya belum ada', async () => {
  const x = siapkan(), r = await x.beli('prompt', 'cermin'); assert.equal(r.s, 409); assert.match(r.d.galat, /belum tersedia/); assert.equal(x.w.transaksi.length, 0); assert.equal((await x.beli('siap', 'cermin')).s, 201);
  isiContoh(x.e.DB); assert.equal((await x.beli('prompt', 'cermin')).s, 409); assert.equal((await x.beli('prompt', 'etalase')).s, 201);
});
test('admin: kunjungan, catatan, cek pembayaran, dan kabar ke HP', async () => {
  const x = siapkan({ SANDI_ADMIN: 'sandi-admin-uji' }), h = { Cookie: cookie(await x.panggil('POST', '/admin/masuk', { sandi: 'sandi-admin-uji' })) }, A = (m, j, d) => x.panggil(m, '/admin' + j, d, h), ujung = 'https://fcm.googleapis.com/fcm/send/uji', kirim = [];
  for (const apa of ['depan', 'depan', 'desain:kapas', 'demo:kapas', 'beli', 'paket:siap', 'bayar:ongkir', 'wa', 'ig']) assert.equal((await x.panggil('POST', '/lihat', { apa })).s, 204); for (const apa of ['desain:ngawur', 'demo:', 'paket:langganan', 'paket:siap:lagi', 'bayar', 'beli:siap', 'constructor']) assert.equal((await x.panggil('POST', '/lihat', { apa })).s, 400);
  assert.equal((await A('POST', '/kabar', { ujung: 'https://jahat.uji/x' })).s, 400); assert.equal((await A('POST', '/kabar', { ujung })).s, 200); const umum = (await A('GET', '/kabar/kunci')).d.kunci; assert.equal(Buffer.from(umum, 'base64url').length, 65); assert.equal((await A('GET', '/kabar/kunci')).d.kunci, umum);
  const asli = x.w.fetch; globalThis.fetch = x.w.fetch = async (u, o) => { if (String(u) !== ujung) return asli(u, o); kirim.push(o.headers.Authorization); return new Response(null, { status: 201 }); };
  x.e.DB.asli.exec("INSERT INTO atur VALUES ('prompt:kapas', 'x')"); const p = (await x.beli('prompt', 'kapas')).d; x.w.status[p.kode] = { transaction_status: 'settlement', gross_amount: '15000.00' }; assert.equal((await x.panggil('POST', '/admin/cek', { kode: p.kode })).s, 401); assert.equal((await A('POST', '/cek', { kode: p.kode })).d.status, 'lunas'); assert.equal(kirim.length, 1);
  const [, t, k] = kirim[0].match(/^vapid t=(\S+), k=(\S+)$/), [a, b, c] = t.split('.'), kunci = await crypto.subtle.importKey('raw', Buffer.from(k, 'base64url'), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']); assert.equal(k, umum); assert.ok(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, kunci, Buffer.from(c, 'base64url'), Buffer.from(`${a}.${b}`))); assert.equal(JSON.parse(Buffer.from(b, 'base64url')).aud, 'https://fcm.googleapis.com');
  assert.equal((await A('PUT', '/catatan', { kode: p.kode, catatan: ' Teman lama ' })).s, 200); const d = (await A('GET', '/data')).d; assert.equal(d.pesanan[0].catatan, 'Teman lama'); assert.deepEqual(d.kunjung.map(v => [v.apa, v.n]).sort(), [['bayar:ongkir', 1], ['beli', 1], ['demo:kapas', 1], ['depan', 2], ['desain:kapas', 1], ['ig', 1], ['paket:siap', 1], ['wa', 1]]); assert.equal((await A('GET', '/kabar')).d.pesanan.harga, 15000); assert.equal((await x.panggil('GET', '/admin/kabar')).s, 401);
});
test('langganan ongkir: dibuka admin, tidak terhitung dua kali, diperpanjang, dan dibatasi', async () => {
  const x = siapkan({ ...GERBANG, MIDTRANS_SERVER_KEY: undefined }), p = (await x.beli('ongkir', 'lembar')).d, DB = x.e.DB.asli, sampai = () => DB.prepare('SELECT langganan FROM pesanan').get().langganan || 0; assert.equal(x.w.gerbang[0].jumlah, 80000); x.w.status[p.kode] = { transaction_status: 'settlement', gross_amount: '80000.00' }; await x.panggil('POST', '/notif', { order_id: p.kode });
  assert.equal((await x.panggil('POST', '/naik?k=' + p.k, { ke: 'langganan' })).s, 409); DB.exec("INSERT INTO atur VALUES ('langganan', '1')");
  const { t } = await bayarNaik(x, p, 'langganan'), h = 30 * 864e5, a = sampai(); assert.equal(t.harga, 70000); assert.ok(Math.abs(a - Date.now() - h) < 5000); DB.exec('UPDATE tambahan SET dicek = 0'); await x.panggil('POST', '/notif', { order_id: t.kode }); assert.equal(sampai(), a); await bayarNaik(x, p, 'langganan'); assert.equal(sampai(), a + h);
  const kunci = createHash('sha256').update('wf-dasbor:' + p.k).digest('hex'), T = { 'X-Toko': `${p.kode}.${kunci}` }, B = { asal: '340411', tujuan: '327302', gram: 500 }; for (const s of ['', p.kode, `${p.kode}.${'0'.repeat(64)}`, `WF-0000000000.${kunci}`]) assert.equal((await x.panggil('GET', '/toko/hak', undefined, { 'X-Toko': s })).s, 403);
  const hak = (await x.panggil('GET', '/toko/hak', undefined, T)).d; assert.equal(hak.ongkir, true); assert.equal(hak.sampai, a + h); assert.equal(hak.harga.ongkir, 25000);
  const r = await x.panggil('POST', '/toko/tarif', B, T); assert.equal(r.s, 200); assert.equal(r.d.rates[0].normal_price, 11000); assert.deepEqual(x.w.ongkir[0], { kode: p.kode, ...B }); assert.equal((await x.panggil('POST', '/toko/tarif', { ...B, tujuan: '1' }, T)).s, 400); assert.equal((await x.panggil('GET', '/toko/hak', undefined, T)).d.terpakai, 1);
  DB.exec('UPDATE pakai SET n = 10000'); assert.equal((await x.panggil('POST', '/toko/tarif', B, T)).s, 429); DB.exec('UPDATE pakai SET n = 0; UPDATE pesanan SET langganan = 1'); assert.equal((await x.panggil('POST', '/toko/tarif', B, T)).s, 402); assert.equal(x.w.ongkir.length, 1);
});
test('paket Plus: bulan pertama termasuk, tidak dihitung dua kali, diperpanjang, dan kuota toko baju disisakan', async () => {
  const x = siapkan({ ...GERBANG, MIDTRANS_SERVER_KEY: undefined }), DB = x.e.DB.asli, h = 30 * 864e5, baris = () => DB.prepare('SELECT paket, langganan FROM pesanan').get(), kabar = kode => x.panggil('POST', '/notif', { order_id: kode });
  assert.equal((await x.beli('plus', 'lembar')).s, 409); DB.exec("INSERT INTO atur VALUES ('langganan', '1')"); const p = (await x.beli('plus', 'lembar')).d; assert.equal(x.w.gerbang[0].jumlah, 150000); assert.equal(baris().langganan || 0, 0);
  x.w.status[p.kode] = { transaction_status: 'settlement', gross_amount: '150000.00' }; await kabar(p.kode); const a = baris(); assert.equal(a.paket, 'plus'); assert.ok(Math.abs(a.langganan - Date.now() - h) < 5000); DB.exec('UPDATE pesanan SET dicek = 0'); await kabar(p.kode); assert.equal(baris().langganan, a.langganan);
  const lihat = (await x.panggil('GET', '/pesanan?k=' + p.k)).d; assert.deepEqual(lihat.naik, []); assert.equal(lihat.langganan.harga, 70000); assert.equal(lihat.langganan.sampai, a.langganan); assert.equal((await bayarNaik(x, p, 'langganan')).t.harga, 70000); assert.equal(baris().langganan, a.langganan + h);
  const T = { 'X-Toko': `${p.kode}.${createHash('sha256').update('wf-dasbor:' + p.k).digest('hex')}` }, B = { asal: '340411', tujuan: '327302', gram: 500 }, tarif = async () => (await x.panggil('POST', '/toko/tarif', B, T)).s; assert.equal((await x.panggil('GET', '/toko/hak', undefined, T)).d.ongkir, true); assert.equal(await tarif(), 200);
  DB.exec("INSERT INTO pakai (untuk, bulan, n) SELECT 'WF-LAIN', bulan, 499 FROM pakai"); assert.equal(await tarif(), 429); DB.exec("INSERT INTO atur VALUES ('kuota', '10000')"); assert.equal(await tarif(), 200);
});
test('naik ke Plus dari Siap pakai, lalu uangnya dikembalikan', async () => {
  const x = siapkan(), DB = x.e.DB.asli; DB.exec("INSERT INTO atur VALUES ('langganan', '1')"); const p = await x.lunas('siap', 'lembar'), lihat = async () => (await x.panggil('GET', '/pesanan?k=' + p.k)).d; assert.deepEqual((await lihat()).naik, [{ ke: 'ongkir', harga: 25000 }, { ke: 'plus', harga: 95000 }]);
  const { t } = await bayarNaik(x, p, 'plus'), d = await lihat(); assert.equal(d.paket, 'plus'); assert.equal(d.harga, 150000); assert.ok(d.langganan.sampai > Date.now() + 29 * 864e5);
  x.w.status[t.kode].transaction_status = 'refund'; await x.panggil('POST', '/notif', tanda({ order_id: t.kode, status_code: '200', gross_amount: '95000.00' })); const b = DB.prepare('SELECT paket, langganan FROM pesanan').get(); assert.equal(b.paket, 'siap'); assert.ok(b.langganan <= Date.now());
  const o = siapkan(); o.e.DB.asli.exec("INSERT INTO atur VALUES ('langganan', '1')"); const q = await o.lunas('siap', 'lembar'); await bayarNaik(o, q, 'ongkir'); assert.deepEqual((await o.panggil('GET', '/pesanan?k=' + q.k)).d.naik, []); assert.equal((await o.panggil('POST', '/naik?k=' + q.k, { ke: 'plus' })).s, 400);
});
