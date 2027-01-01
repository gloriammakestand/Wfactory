// node --test uji.test.mjs : menguji server memakai SQLite, tanpa jaringan dan tanpa memakai jatah AI
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { existsSync, readFileSync } from 'node:fs';
import server, { bersihkan, fotoDi, hitungDp } from './server.js';

const ISI = { nama: 'Uji', buka: true, hero: {}, kontak: {}, simpanBukti: 90, coba: true, bayar: { qris: '/q.png', dpMode: '', dpNilai: 0 }, ongkir: { rata: 15000 }, berita: [], produk: [
  { id: 'kaos', nama: 'Kaos <b>', harga: 100000, foto: ['/a.webp'], warna: [{ nama: 'Hitam' }], ukuran: ['M', 'L'], tambahan: [{ nama: 'Patch', harga: 10000 }], dpMode: 'persen', dpNilai: 50 },
  { id: 'po', nama: 'Jersey', harga: 200000, foto: [], po: true, dpMode: 'nominal', dpNilai: 50000, kabar: [{ tgl: '2027-01-02', teks: 'Mulai dijahit' }] }] };
function dunia() {
  const db = new DatabaseSync(':memory:'); db.exec(readFileSync(new URL('skema.sql', import.meta.url), 'utf8'));
  const siap = (sql, v = []) => ({ bind: (...x) => siap(sql, x), first: async () => db.prepare(sql).get(...v) ?? null, all: async () => ({ results: db.prepare(sql).all(...v) }), run: async () => db.prepare(sql).run(...v) });
  const DB = { prepare: siap, batch: async l => { db.exec('BEGIN'); try { for (const x of l) await x.run(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } } };
  const berkas = { '/isi-awal.json': JSON.stringify(ISI), '/halaman': '<html lang="en"><head><!--META--></head><!--DATA-->', '/wilayah.json': readFileSync(new URL('../../public/wilayah.json', import.meta.url), 'utf8') };
  const env = { DB, KUNCI: 'k'.repeat(40), AWAL: 'awal-123', ASSETS: { fetch: async a => { const p = new URL(a).pathname; return new Response(berkas[p] ?? '', { status: berkas[p] ? 200 : 404 }); } } };
  const minta = async (m, jalan, isi, { kue, asal = 'https://t.id', ip = '1' } = {}) => {
    const r = await server.fetch(new Request('https://t.id' + jalan, { method: m, headers: { Origin: asal, 'CF-Connecting-IP': ip, ...(kue && { Cookie: kue }) }, body: isi === undefined ? undefined : isi instanceof Uint8Array ? isi : JSON.stringify(isi) }), env, { waitUntil: p => p });
    const t = await r.text(); let d; try { d = JSON.parse(t); } catch { d = t; } return { s: r.status, d, kue: (r.headers.get('Set-Cookie') || '').split(';')[0] };
  };
  db.exec("INSERT INTO stok VALUES ('kaos', 'Hitam', 'M', 2)"); return { db, env, minta, stok: () => db.prepare("SELECT n FROM stok").get().n };
}
const S1 = '1'.repeat(64), S2 = '2'.repeat(64), JPG = new Uint8Array([0xff, 0xd8, 0xff, 1, 2, 3]);
const kaos = { id: 'kaos', warna: 'Hitam', ukuran: 'M', jumlah: 1 }, data = { nama: 'Budi Santoso', wa: '0812345678', email: 'B@x.id', alamat: 'Jl. Satu', tujuan: '330101', layanan: 'rata' };
const admin = async w => (await w.minta('POST', '/api/admin/sandi', { awal: 'awal-123', sandi: S1 })).kue;

test('pesan lunas: harga dari server, stok berkurang, bukti, terima, kirim, selesai', async () => {
  const w = dunia(), a = await admin(w), r = await w.minta('POST', '/api/pesan', { ...data, barang: [{ ...kaos, harga: 1, tambahan: ['Patch'] }] }); assert.equal(r.s, 201, JSON.stringify(r.d)); assert.equal(w.stok(), 1);
  const lihat = `/api/pesanan?id=${r.d.id}&kunci=${r.d.kunci}`, p = (await w.minta('GET', lihat)).d; assert.equal(p.total - p.unik, 125000); assert.ok(p.unik > 0); assert.match(p.alamat, /Kec\./); assert.equal(p.tagihan, p.total);
  assert.equal((await w.minta('GET', `/api/pesanan?id=${r.d.id}&kunci=salah`)).s, 404);
  assert.equal((await w.minta('POST', `/api/bukti?id=${r.d.id}&kunci=${r.d.kunci}`, new TextEncoder().encode('<svg>'))).s, 400);
  assert.equal((await w.minta('POST', `/api/bukti?id=${r.d.id}&kunci=${r.d.kunci}`, JPG)).d.status, 'cek');
  const ubah = b => w.minta('POST', '/api/admin/pesanan', { id: r.d.id, ...b }, { kue: a });
  assert.equal((await ubah({ aksi: 'tolak', alasan: 'Kurang Rp100' })).d.pesanan[0].status, 'baru'); await w.minta('POST', `/api/bukti?id=${r.d.id}&kunci=${r.d.kunci}`, JPG);
  assert.equal((await ubah({ aksi: 'terima' })).d.pesanan[0].status, 'lunas'); assert.equal((await ubah({ aksi: 'terima' })).s, 409); assert.equal((await ubah({ aksi: 'kirim' })).s, 400);
  const k = (await ubah({ aksi: 'kirim', resi: 'JP1' })).d; assert.equal(k.pesanan[0].resi, 'JP1'); assert.equal(k.ringkas.total, p.total); assert.equal((await ubah({ aksi: 'selesai' })).d.pesanan[0].status, 'selesai');
  assert.equal((await w.minta('GET', `/api/admin/bukti?id=${r.d.id}&tahap=1`)).s, 401); assert.equal((await w.minta('GET', `/api/admin/bukti?id=${r.d.id}&tahap=1`, undefined, { kue: a })).s, 200);
  await bersihkan(w.env, Date.now() + 89 * 864e5); assert.equal(w.db.prepare('SELECT COUNT(*) n FROM bukti').get().n, 1);
  await bersihkan(w.env, Date.now() + 91 * 864e5); assert.equal(w.db.prepare('SELECT COUNT(*) n FROM bukti').get().n, 0); const q = w.db.prepare('SELECT status, bukti_dihapus, dibayar FROM pesanan').get(); assert.deepEqual({ ...q }, { status: 'selesai', bukti_dihapus: 1, dibayar: p.total });
});
test('stok tidak bisa dijual lebih, dan kembali setelah batal otomatis', async () => {
  const w = dunia(), a = await admin(w); assert.equal((await w.minta('POST', '/api/pesan', { ...data, barang: [{ ...kaos, jumlah: 3 }] })).s, 409); assert.equal((await w.minta('POST', '/api/pesan', { ...data, barang: [{ ...kaos, jumlah: 2 }, kaos] })).s, 409); assert.equal(w.stok(), 2);
  const r = await w.minta('POST', '/api/pesan', { ...data, barang: [{ ...kaos, jumlah: 2 }] }); assert.equal(w.stok(), 0); assert.throws(() => w.db.exec('UPDATE stok SET n = -1'), /CHECK/);
  await bersihkan(w.env, Date.now() + 36e5); assert.equal(w.stok(), 0); await bersihkan(w.env, Date.now() + 25 * 36e5); assert.equal(w.stok(), 2); await bersihkan(w.env, Date.now() + 26 * 36e5); assert.equal(w.stok(), 2);
  const pulih = () => w.minta('POST', '/api/admin/pesanan', { id: r.d.id, aksi: 'pulihkan' }, { kue: a }); w.db.exec('UPDATE stok SET n = 1'); assert.equal((await pulih()).s, 409); assert.equal(w.db.prepare('SELECT status FROM pesanan').get().status, 'batal');
  w.db.exec('UPDATE stok SET n = 2'); assert.equal((await pulih()).d.pesanan[0].status, 'cek'); assert.equal(w.stok(), 0);
  assert.equal((await w.minta('PUT', '/api/admin/stok', { stok: [{ produk: 'kaos', warna: 'Hitam', ukuran: 'M', n: 9, dari: 2 }] }, { kue: a })).s, 409); assert.equal((await w.minta('PUT', '/api/admin/stok', { stok: [{ produk: 'kaos', warna: 'Hitam', ukuran: 'M', n: 9, dari: 0 }] }, { kue: a })).d.stok['kaos|Hitam|M'], 9);
});
test('DP lalu pelunasan, preorder tanpa stok, bukti yang masih berjalan tidak dihapus', async () => {
  const w = dunia(), a = await admin(w), r = await w.minta('POST', '/api/pesan', { ...data, dp: true, barang: [{ id: 'po', jumlah: 2 }] }), alamat = `id=${r.d.id}&kunci=${r.d.kunci}`; let p = (await w.minta('GET', '/api/pesanan?' + alamat)).d; assert.equal(p.tagihan, 100000 + p.unik);
  await w.minta('POST', '/api/bukti?' + alamat, JPG); p = (await w.minta('POST', '/api/admin/pesanan', { id: r.d.id, aksi: 'terima' }, { kue: a })).d.pesanan[0]; assert.equal(p.status, 'dp'); assert.equal(p.tagihan, 315000);
  await bersihkan(w.env, Date.now() + 200 * 864e5); assert.equal(w.db.prepare('SELECT COUNT(*) n FROM bukti').get().n, 1); assert.equal(w.db.prepare('SELECT status FROM pesanan').get().status, 'dp');
  await w.minta('POST', '/api/bukti?' + alamat, JPG); p = (await w.minta('POST', '/api/admin/pesanan', { id: r.d.id, aksi: 'terima' }, { kue: (await w.minta('POST', '/api/admin/masuk', { sandi: S1 })).kue })).d.pesanan[0]; assert.equal(p.status, 'lunas'); assert.equal(p.dibayar, p.total); assert.deepEqual(p.bukti, [1, 2]);
  const l = (await w.minta('GET', '/api/lacak?id=' + r.d.id.toLowerCase())).d; assert.equal(l.nama, 'B*** S***'); assert.equal(l.alamat, undefined); assert.equal(l.kabar[0].teks, 'Mulai dijahit');
  assert.equal(hitungDp([{ harga: 100, jumlah: 1, dpMode: 'tidak' }], { dpMode: 'persen', dpNilai: 50 }, 100), 0); assert.equal(hitungDp([{ harga: 101, jumlah: 2, dpMode: '' }], { dpMode: 'persen', dpNilai: 50 }, 202), 102);
});
test('hapus pesanan: bukti ikut hilang, stok kembali hanya kalau diminta dan tidak dua kali', async () => {
  const w = dunia(), a = await admin(w), pesan = async () => (await w.minta('POST', '/api/pesan', { ...data, barang: [kaos] })).d, ubah = (id, b) => w.minta('POST', '/api/admin/pesanan', { id, ...b }, { kue: a });
  let r = await pesan(); await w.minta('POST', `/api/bukti?id=${r.id}&kunci=${r.kunci}`, JPG); assert.equal((await w.minta('POST', '/api/admin/pesanan', { id: r.id, aksi: 'hapus' })).s, 401);
  assert.deepEqual((await ubah(r.id, { aksi: 'hapus', stok: true })).d.pesanan, []); assert.equal(w.stok(), 2); assert.equal(w.db.prepare('SELECT COUNT(*) n FROM bukti').get().n, 0); assert.equal((await ubah(r.id, { aksi: 'hapus', stok: true })).s, 404); assert.equal(w.stok(), 2);
  r = await pesan(); await ubah(r.id, { aksi: 'batal' }); assert.equal(w.stok(), 2); await ubah(r.id, { aksi: 'hapus', stok: true }); assert.equal(w.stok(), 2);
  r = await pesan(); await ubah(r.id, { aksi: 'hapus', stok: false }); assert.equal(w.stok(), 1);
});
test('voucher: syarat, kuota, dan kembali saat batal', async () => {
  const w = dunia(), a = await admin(w), v = x => w.minta('PUT', '/api/admin/voucher', { kode: 'hemat', tipe: 'persen', nilai: 10, kuota: 1, min_jumlah: 2, ...x }, { kue: a }); assert.equal((await v({ nilai: 120 })).s, 400); assert.equal((await v()).s, 200);
  const h = b => w.minta('POST', '/api/hitung', { barang: [{ ...kaos, jumlah: 1 }], voucher: 'HEMAT', tujuan: '330101', layanan: 'rata', ...b }); assert.match((await h()).d.galatVoucher, /2 items/);
  const d = (await h({ barang: [{ ...kaos, jumlah: 2 }] })).d; assert.deepEqual([d.diskon, d.total, d.dp], [20000, 195000, 100000]);
  const r = await w.minta('POST', '/api/pesan', { ...data, voucher: 'hemat', barang: [{ ...kaos, jumlah: 2 }] }); assert.equal(r.s, 201); const kuota = () => w.db.prepare('SELECT kuota FROM voucher').get().kuota; assert.equal(kuota(), 0);
  await w.minta('POST', '/api/admin/pesanan', { id: r.d.id, aksi: 'batal' }, { kue: a }); assert.equal(kuota(), 1); assert.equal(w.stok(), 2); assert.equal((await w.minta('POST', '/api/admin/pesanan', { id: r.d.id, aksi: 'batal' }, { kue: a })).s, 409); assert.equal(kuota(), 1);
});
test('akun pembeli, lupa kata sandi lewat admin, dan pemisahan dari admin', async () => {
  const w = dunia(), a = await admin(w), r = await w.minta('POST', '/api/daftar', { nama: 'Ani', email: 'ani@x.id', sandi: S1 }); assert.equal(r.s, 201); assert.equal((await w.minta('POST', '/api/daftar', { nama: 'Ani', email: 'ANI@x.id', sandi: S2 })).s, 409);
  await w.minta('POST', '/api/pesan', { ...data, barang: [kaos] }, { kue: r.kue }); await w.minta('POST', '/api/pesan', { ...data, barang: [kaos] }); assert.equal((await w.minta('GET', '/api/akun', undefined, { kue: r.kue })).d.pesanan.length, 1);
  assert.equal((await w.minta('GET', '/api/admin/pesanan', undefined, { kue: r.kue.replace('pembeli=', 'kelola=') })).s, 401); assert.equal((await w.minta('GET', '/api/akun')).s, 401);
  const o = (await w.minta('GET', '/api/admin/pembeli', undefined, { kue: a })).d; assert.equal(o.akun[0].pesanan, 1); assert.equal(o.tamu[0].pesanan, 1);
  const [id, token] = (await w.minta('POST', '/api/admin/reset', { id: o.akun[0].id }, { kue: a })).d.tautan.split('#')[1].split('.'); assert.equal((await w.minta('POST', '/api/reset', { id, token: 'x', sandi: S2 })).s, 400); assert.equal((await w.minta('POST', '/api/reset', { id, token, sandi: S2 })).s, 200); assert.equal((await w.minta('POST', '/api/reset', { id, token, sandi: S1 })).s, 400);
  assert.equal((await w.minta('GET', '/api/akun', undefined, { kue: r.kue })).s, 401); assert.equal((await w.minta('POST', '/api/masuk', { email: 'ani@x.id', sandi: S1 })).s, 401); assert.equal((await w.minta('POST', '/api/masuk', { email: 'ani@x.id', sandi: S2 })).s, 200);
});
test('pengaman: kode awal sekali pakai, asal lain, percobaan berulang, isi halaman, simpan bentrok', async () => {
  const w = dunia(); assert.equal((await w.minta('POST', '/api/admin/sandi', { awal: 'salah', sandi: S1 })).s, 401); const a = await admin(w); assert.equal((await w.minta('POST', '/api/admin/sandi', { awal: 'awal-123', sandi: S2 })).s, 401);
  assert.equal((await w.minta('POST', '/api/pesan', { ...data, barang: [kaos] }, { asal: 'https://lain.id' })).s, 403); for (let i = 0; i < 10; i++) await w.minta('POST', '/api/admin/masuk', { sandi: S2 }, { ip: '9' }); assert.equal((await w.minta('POST', '/api/admin/masuk', { sandi: S1 }, { ip: '9' })).s, 429);
  const h = (await w.minta('GET', '/products/kaos')).d; assert.match(h, /<title>Kaos &lt;b&gt; \| Uji/); assert.ok(!h.includes('Kaos <b>')); const simpan = versi => w.minta('PUT', '/api/admin/isi', { isi: { ...ISI, nama: 'Baru' }, versi }, { kue: a }); assert.equal((await simpan(0)).s, 200); assert.equal((await simpan(0)).s, 409); assert.equal((await simpan(1)).s, 200);
  const u = 'https://res.cloudinary.com/c1/image/upload/v12/foreverandever/produk/a-b.jpg'; assert.deepEqual([...fotoDi(JSON.stringify({ a: u, b: u.replace('foreverandever', 'gloriam'), c: u.replace('c1', 'c2') }), 'c1')], ['image:foreverandever/produk/a-b']);
});
test('coba kaos: ditolak saat ditutup dan saat jatah harian habis', async () => {
  const w = dunia(); assert.equal((await w.minta('POST', '/api/coba?id=kaos', JPG)).s, 403); const isi = structuredClone(ISI); isi.produk[0].coba = true; w.db.prepare('INSERT INTO toko VALUES (1, ?, 1, 1)').run(JSON.stringify(isi)); w.db.prepare('INSERT INTO pakai VALUES (?, 8950)').run('ai:' + new Date().toISOString().slice(0, 10));
  const r = await server.fetch(new Request('https://t.id/api/coba?id=kaos', { method: 'POST', headers: { Origin: 'https://t.id', 'content-length': '6' }, body: JPG }), w.env, { waitUntil() {} }); assert.equal(r.status, 429);
});
test('Midtrans: kunci dikenali, DP lalu lunas otomatis, kabar palsu dan ganda tidak dihitung', async t => {
  const w = dunia(), a = await admin(w), asli = globalThis.fetch, K = 'Mid-server-abcdefghijkl', S = {}; let snap; t.after(() => { globalThis.fetch = asli; });
  globalThis.fetch = async (u, o) => { u = String(u); if (!u.includes('.midtrans.com')) throw new Error('jaringan ' + u); const kenal = u.includes('sandbox') === false && o.headers.Authorization === 'Basic ' + btoa(K + ':'); if (!kenal) return Response.json({ status_code: '401' }, { status: 401 });
    if (u.endsWith('/snap/v1/transactions')) { snap = { ...JSON.parse(o.body), h: o.headers }; return Response.json({ redirect_url: 'https://app.midtrans.com/snap/' + snap.transaction_details.order_id }); } const id = u.split('/')[4]; return Response.json(S[id] ? { order_id: id, status_code: '200', ...S[id] } : { status_code: '404' }); };
  const pasang = k => w.minta('PUT', '/api/admin/kunci/midtrans', { kunci: k }, { kue: a }); assert.equal((await pasang('abc')).s, 400); assert.equal((await pasang('Mid-server-salahsalah')).s, 400); assert.equal((await pasang(K)).d.midtrans, 'asli'); assert.ok(!JSON.stringify(w.db.prepare('SELECT * FROM rahasia').all()).includes(K));
  const r = (await w.minta('POST', '/api/pesan', { ...data, dp: true, barang: [{ id: 'po', jumlah: 1 }] })).d, alamat = `?id=${r.id}&kunci=${r.kunci}`, lihat = async () => (await w.minta('GET', '/api/pesanan' + alamat)).d, bayar = () => w.minta('POST', '/api/midtrans' + alamat, {});
  let p = await lihat(); assert.deepEqual([p.unik, p.tagihan, p.otomatis], [0, 50000, true]); assert.equal((await w.minta('POST', `/api/midtrans?id=${r.id}&kunci=x`, {})).s, 404);
  const satu = (await bayar()).d.tautan; assert.equal(snap.transaction_details.gross_amount, 50000); assert.equal(snap.h['X-Override-Notification'], 'https://t.id/api/midtrans/kabar'); assert.ok(snap.expiry.duration <= 1435); assert.equal((await bayar()).d.tautan, satu);
  const { createHash } = await import('node:crypto'), kabar = (id, g, kunci = K) => w.minta('POST', '/api/midtrans/kabar', { order_id: id, status_code: '200', gross_amount: g, transaction_status: 'settlement', signature_key: createHash('sha512').update(id + '200' + g + kunci).digest('hex') }, { asal: '' }), i1 = r.id + '-1', i2 = r.id + '-2';
  assert.equal((await kabar(i1, '50000.00', 'salah')).s, 403); S[i1] = { transaction_status: 'pending', gross_amount: '50000.00' }; await kabar(i1, '50000.00'); assert.equal((await lihat()).status, 'baru');
  S[i1] = { transaction_status: 'settlement', gross_amount: '1.00' }; await kabar(i1, '1.00'); assert.equal((await lihat()).status, 'baru');
  S[i1] = { transaction_status: 'settlement', gross_amount: '50000.00' }; await kabar(i1, '50000.00'); await kabar(i1, '50000.00'); p = await lihat(); assert.deepEqual([p.status, p.dibayar, p.tagihan], ['dp', 50000, 165000]);
  assert.match((await bayar()).d.tautan, new RegExp(i2)); S[i2] = { transaction_status: 'settlement', gross_amount: '165000.00' }; p = await lihat(); assert.deepEqual([p.status, p.dibayar], ['lunas', p.total]); assert.equal((await bayar()).s, 409); // tercatat walau kabarnya tidak pernah datang
  // Yang sudah dibayar tidak dibatalkan otomatis, dan uang yang masuk setelah batal tetap tercatat
  const x = (await w.minta('POST', '/api/pesan', { ...data, barang: [kaos] })).d; await w.minta('POST', `/api/midtrans?id=${x.id}&kunci=${x.kunci}`, {}); S[x.id + '-1'] = { transaction_status: 'settlement', gross_amount: '115000.00' }; await bersihkan(w.env, Date.now() + 25 * 36e5); assert.equal(w.db.prepare('SELECT status FROM pesanan WHERE id = ?').get(x.id).status, 'lunas');
  const y = (await w.minta('POST', '/api/pesan', { ...data, barang: [kaos] })).d; await w.minta('POST', `/api/midtrans?id=${y.id}&kunci=${y.kunci}`, {}); await w.minta('POST', '/api/admin/pesanan', { id: y.id, aksi: 'batal' }, { kue: a }); assert.equal(w.stok(), 1); S[y.id + '-1'] = { transaction_status: 'settlement', gross_amount: '115000.00' }; await kabar(y.id + '-1', '115000.00');
  const o = (await w.minta('GET', '/api/admin/pesanan', undefined, { kue: a })).d.pesanan.find(z => z.id === y.id); assert.deepEqual([o.status, o.dibayar, o.online], ['batal', 115000, true]); assert.match(o.alasan, /setelah pesanan ini batal/); assert.equal((await w.minta('POST', '/api/admin/pesanan', { id: y.id, aksi: 'pulihkan' }, { kue: a })).d.pesanan.find(z => z.id === y.id).status, 'lunas');
  await w.minta('PUT', '/api/admin/kunci/midtrans', { hapus: true }, { kue: a }); assert.equal((await lihat()).otomatis, false);
});
test('notifikasi admin: hanya alamat layanan resmi, tanda tangan sah, terkirim saat pesanan dan bukti masuk, langganan mati dibuang', async t => {
  const w = dunia(), a = await admin(w), asli = globalThis.fetch, kirim = []; let status = 201; t.after(() => { globalThis.fetch = asli; }); globalThis.fetch = async (u, o) => { kirim.push([String(u), o]); return new Response(null, { status }); };
  const U = 'https://fcm.googleapis.com/fcm/send/abc', ujung = (u, m = 'PUT', kue = a) => w.minta(m, '/api/admin/kabar', { ujung: u }, { kue }); assert.equal((await ujung(U, 'PUT', '')).s, 401); assert.equal((await ujung('https://jahat.id/x')).s, 400); assert.equal((await ujung(U)).d.terkirim, 1);
  const [, jwt, kunci] = kirim[0][1].headers.Authorization.match(/^vapid t=(\S+), k=(\S+)$/), [h, i, c] = jwt.split('.'), dari = s => Buffer.from(s, 'base64url'), pk = await crypto.subtle.importKey('raw', dari(kunci), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  assert.ok(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pk, dari(c), Buffer.from(`${h}.${i}`))); assert.equal(JSON.parse(dari(i)).aud, 'https://fcm.googleapis.com'); assert.equal(kirim[0][1].body, undefined);
  const tunggu = () => new Promise(r => setTimeout(r, 50)), r = (await w.minta('POST', '/api/pesan', { ...data, barang: [kaos] })).d; await tunggu(); assert.equal(kirim.length, 2); let k = (await w.minta('GET', '/api/admin/kabar', undefined, { kue: a })).d; assert.equal(k.kunci, kunci); assert.deepEqual([k.pesanan.id, k.pesanan.status], [r.id, 'baru']);
  status = 410; await w.minta('POST', `/api/bukti?id=${r.id}&kunci=${r.kunci}`, JPG); await tunggu(); assert.equal(kirim.length, 3); assert.equal(w.db.prepare('SELECT COUNT(*) n FROM kabar').get().n, 0); assert.equal((await w.minta('GET', '/api/admin/kabar')).s, 401);
});
test('cari ukuran: makin tinggi atau makin berat tidak pernah turun ukuran', () => {
  const hitung = new Function(readFileSync(new URL('publik/ukuran.js', import.meta.url), 'utf8') + '; return hitungUkuran')(), T = [['S', 47, 65], ['M', 49, 69], ['L', 51, 71], ['XL', 54, 74]].map(([u, l, p]) => ({ u, l, p })), u = (t, b, longgar) => { const h = hitung({ t, b, longgar }, T); return h.lewat ? 'lewat' : T[h.i].u; };
  assert.equal(u(170, 62), 'M'); assert.equal(u(170, 62, true), 'L'); assert.equal(u(170, 200), 'lewat'); assert.equal(u(130, 30), 'S');
  for (let t = 130; t <= 210; t++) for (let b = 30, lalu = -1; b <= 200; b++) { const h = hitung({ t, b }, T); if (h.lewat) break; assert.ok(h.i >= lalu); lalu = h.i; }
});

test('tema dari admin dan pesan pembeli berbahasa Inggris', async () => {
  const w = dunia(); assert.ok(!(await w.minta('GET', '/')).d.includes('data-tema'));
  w.db.prepare('INSERT INTO toko (id, isi, versi, diubah) VALUES (1, ?, 1, 1)').run(JSON.stringify({ ...ISI, tema: 'putih' })); assert.match((await w.minta('GET', '/')).d, /<html lang="en" data-tema="putih">/);
  assert.equal((await w.minta('GET', '/api/tidak-ada')).d.galat, 'Not found.'); assert.equal((await w.minta('GET', '/api/lacak?id=X')).d.galat, "We can't find that order number.");
  assert.match((await w.minta('GET', '/api/admin/pesanan')).d.galat, /Sesi masukmu/);
});
