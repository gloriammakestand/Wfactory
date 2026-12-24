// Menguji server kecil milik toko pembeli: masuk, simpan produk, foto, dan halaman depan
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import toko from '../desain/_dasbor/_worker.js';
import { d1 } from './palsu.mjs';

const ASAL = 'https://toko.uji', KUNCI = 'c'.repeat(64), skema = readFileSync(new URL('../server/api.js', import.meta.url), 'utf8').match(/SKEMA_TOKO = `([^`]+)`/)[1];
const AWAL = { desain: 'kapas', nama: 'Awal', hero: {}, produk: [{ nama: 'Kaos', harga: 1000, foto: 'foto/1.webp' }] }, HTML = '<!DOCTYPE html><title>Awal</title>\n<meta name="description" content="lama">\n<meta property="og:title" content="lama">\n<body><script src="config.js"></script><script src="inti.js"></script>';
const WEBP = n => { const b = new Uint8Array(200).fill(n); b.set([...'RIFF'].map(c => c.charCodeAt(0))); b.set([...'WEBP'].map(c => c.charCodeAt(0)), 8); return b; };
function siapkan(env = {}) {
  const db = new DatabaseSync(':memory:'); db.exec(skema); const tunggu = [], simpanan = new Map(); globalThis.caches = { default: { match: async r => simpanan.get(r.url)?.clone(), put: async (r, x) => { simpanan.set(r.url, x); } } };
  const e = { DB: d1(db), KUNCI, ASSETS: { fetch: async u => { const p = new URL(u.url || u).pathname; return p === '/' ? new Response(HTML, { headers: { ETag: '"a"' } }) : p === '/config.js' ? new Response('// catatan {\nwindow.TOKO = '.replace('{', '') + JSON.stringify(AWAL, null, 2) + ';\n') : new Response('', { status: 404 }); } }, ...env };
  const panggil = async (m, jalur, isi, h = {}) => { const mentah = isi instanceof Uint8Array, r = await toko.fetch(new Request(ASAL + jalur, { method: m, headers: h, body: isi === undefined ? undefined : mentah ? isi : JSON.stringify(isi) }), e, { waitUntil: p => tunggu.push(p) }), t = await r.clone().text(); let d = t; try { d = JSON.parse(t); } catch { /* bukan json */ } return { s: r.status, d, h: r.headers, r }; };
  const masuk = async (sandi = 'a'.repeat(64)) => { const r = await panggil('POST', '/api/sandi', { kunci: KUNCI, garam: 'f'.repeat(32), sandi }); return { Cookie: (r.h.get('Set-Cookie') || '').split(';')[0] }; };
  return { db, e, panggil, masuk, tunggu };
}

test('kata sandi pertama hanya bisa dibuat dengan kunci dari halaman pesanan', async () => {
  const { panggil, masuk } = siapkan(); assert.deepEqual((await panggil('GET', '/api/keadaan')).d, { siap: false, masuk: false, garam: '' });
  for (const b of [{}, { kunci: 'd'.repeat(64) }, { lama: 'a'.repeat(64) }]) assert.equal((await panggil('POST', '/api/sandi', { ...b, garam: 'f'.repeat(32), sandi: 'a'.repeat(64) })).s, 401); assert.equal((await panggil('POST', '/api/masuk', { sandi: 'a'.repeat(64) })).s, 401);
  const c = await masuk(); assert.deepEqual((await panggil('GET', '/api/keadaan', undefined, c)).d, { siap: true, masuk: true, garam: 'f'.repeat(32) });
});
test('semua bagian dasbor tertutup tanpa masuk', async () => { const { panggil, masuk } = siapkan(); await masuk(); for (const [m, j, b] of [['GET', '/api/isi'], ['PUT', '/api/isi', { isi: AWAL, versi: 0 }], ['POST', '/api/foto', WEBP(1)]]) { assert.equal((await panggil(m, j, b)).s, 401, j); assert.equal((await panggil(m, j, b, { Cookie: `kelola=${Date.now() + 9e5}.${'0'.repeat(64)}` })).s, 401, j); } });
test('kata sandi salah dibatasi dan ganti sandi memutus sesi lama', async () => {
  const { panggil, masuk } = siapkan(), c = await masuk(), baru = { garam: 'e'.repeat(32), sandi: 'b'.repeat(64) }; assert.equal((await panggil('POST', '/api/sandi', { lama: 'x', ...baru }, c)).s, 400); assert.equal((await panggil('POST', '/api/sandi', { lama: 'c'.repeat(64), ...baru }, c)).s, 401);
  const r = await panggil('POST', '/api/sandi', { lama: 'a'.repeat(64), ...baru }, c); assert.equal(r.s, 200); assert.equal((await panggil('GET', '/api/isi', undefined, c)).s, 401); assert.equal((await panggil('GET', '/api/isi', undefined, { Cookie: r.h.get('Set-Cookie').split(';')[0] })).s, 200);
  for (let i = 0; i < 9; i++) assert.equal((await panggil('POST', '/api/masuk', { sandi: 'd'.repeat(64) })).s, 401); assert.equal((await panggil('POST', '/api/masuk', { sandi: 'b'.repeat(64) })).s, 429);
});
test('situs lain tidak bisa menyimpan', async () => { const { panggil, masuk } = siapkan(), c = await masuk(); assert.equal((await panggil('PUT', '/api/isi', { isi: AWAL, versi: 0 }, { ...c, Origin: 'https://jahat.uji' })).s, 403); });
test('isi awal dari berkas, lalu tersimpan di database, dan dua perangkat tidak saling menimpa', async () => {
  const { panggil, masuk } = siapkan(), c = await masuk(); assert.deepEqual((await panggil('GET', '/api/isi', undefined, c)).d, { isi: AWAL, versi: 0 }); assert.equal((await panggil('GET', '/')).d, HTML);
  const b = { ...AWAL, nama: 'Baru </script><b>', produk: [...AWAL.produk, { nama: 'Hoodie $&', harga: 2 }] }; assert.equal((await panggil('PUT', '/api/isi', { isi: b, versi: 0 }, c)).d.versi, 1); assert.equal((await panggil('PUT', '/api/isi', { isi: b, versi: 0 }, c)).s, 409); assert.equal((await panggil('PUT', '/api/isi', { isi: b, versi: 1 }, c)).d.versi, 2);
  const h = (await panggil('GET', '/')).d; assert.equal(h.match(/<\/script>/g).length, 2); assert.ok(h.includes('<title>Baru &lt;/script&gt;&lt;b&gt;</title>')); assert.ok(!h.includes('content="lama"') && !h.includes('src="config.js"') && h.includes('src="inti.js"')); assert.ok(h.includes(`property="og:image" content="${ASAL}/foto/1.webp"`));
  const w = {}; new Function('window', h.match(/<script>(window\.TOKO = .*?)<\/script>/s)[1])(w); assert.deepEqual(w.TOKO, b);
});
test('isi yang rusak ditolak', async () => { const { panggil, masuk } = siapkan(), c = await masuk(); for (const isi of [null, [], { nama: '' , produk: [] }, { nama: 'A' }, { nama: 'A', produk: [{ nama: ' ' }] }, { nama: 'A', produk: Array(101).fill({ nama: 'x' }) }, { nama: 'A', produk: [{ nama: 'x', foto: 'data:image/png;base64,AAAA' }] }]) assert.equal((await panggil('PUT', '/api/isi', { isi, versi: 0 }, c)).s, 400); });
test('foto diunggah, tampil, dan yang tidak terpakai dibersihkan', async () => {
  const { panggil, masuk, db, tunggu } = siapkan(), c = await masuk(); assert.equal((await panggil('POST', '/api/foto', new TextEncoder().encode('<svg onload=alert(1)>'), c)).s, 400); assert.equal((await panggil('POST', '/api/foto', new Uint8Array(1400000).fill(255), c)).s, 413);
  const a = (await panggil('POST', '/api/foto', WEBP(1), c)).d.alamat, b = (await panggil('POST', '/api/foto', WEBP(2), c)).d.alamat; assert.match(a, /^foto\/u\/[0-9a-f]{32}\.webp$/);
  for (let i = 0; i < 2; i++) { const r = await panggil('GET', '/' + a); assert.equal(r.s, 200); assert.equal(r.h.get('Content-Type'), 'image/webp'); assert.deepEqual(new Uint8Array(await r.r.arrayBuffer()), WEBP(1)); } assert.equal((await panggil('GET', '/foto/u/zzz.webp')).s, 404);
  db.exec('UPDATE foto SET dibuat = 0'); await panggil('PUT', '/api/isi', { isi: { ...AWAL, produk: [{ nama: 'Kaos', foto: a }] }, versi: 0 }, c); await Promise.all(tunggu); assert.equal(db.prepare('SELECT COUNT(*) AS n FROM foto').get().n, 1); assert.equal((await panggil('GET', '/' + b)).s, 404);
});
test('database yang bermasalah tidak mematikan toko', async () => { const { panggil } = siapkan({ DB: { prepare: () => ({ first: async () => { throw new Error('mati'); } }) } }); const r = await panggil('GET', '/'); assert.equal(r.s, 200); assert.equal(r.d, HTML); });

/* ---------- Pesanan dan pembayaran ---------- */
const JUAL = { ...AWAL, produk: [{ nama: 'Kaos', harga: 100000 }, { nama: 'Topi', harga: 50000, habis: true }, { nama: 'Rahasia', harga: 1, sembunyi: true }], bayar: { qris: 'foto/qris.png', rekening: [{ bank: 'BCA', nomor: '123', nama: 'Budi' }], ongkir: 15000 } };
const BELI = { nama: 'Sari', wa: '0812-3456-7890', alamat: 'Jl. Mawar 1', barang: [{ nama: 'Kaos', ukuran: 'M', jumlah: 2, harga: 5 }] };
async function buka(isi = JUAL) { const x = siapkan(), c = await x.masuk(); assert.equal((await x.panggil('PUT', '/api/isi', { isi, versi: 0 }, c)).s, 200); return { ...x, c }; }

test('pesanan memakai harga toko, ongkir, dan kode unik yang tidak kembar', async () => {
  const { panggil, c } = await buka(), r = await panggil('POST', '/api/pesan', BELI); assert.equal(r.s, 201); assert.equal(r.d.subtotal, 200000); assert.equal(r.d.ongkir, 15000); assert.ok(r.d.unik >= 1 && r.d.unik <= 999); assert.equal(r.d.total, 215000 + r.d.unik); assert.match(r.d.id, /^[A-Z2-9]{6}$/);
  const l = [r.d.total]; for (let i = 0; i < 9; i++) l.push((await panggil('POST', '/api/pesan', BELI)).d.total); assert.equal(new Set(l).size, 10);
  const d = (await panggil('GET', '/api/pesanan', undefined, c)).d.pesanan; assert.equal(d.length, 10); assert.equal(d[0].wa, '6281234567890'); assert.deepEqual(d[0].barang, [{ nama: 'Kaos', ukuran: 'M', jumlah: 2, harga: 100000 }]); assert.ok(!('kunci' in d[0]) && !('ip' in d[0]));
});
test('pesanan yang tidak masuk akal ditolak', async () => {
  const { panggil } = await buka(), b = x => ({ ...BELI, ...x }), barang = x => b({ barang: [{ nama: 'Kaos', jumlah: 1, ...x }] });
  for (const [x, s] of [[b({ nama: ' ' }), 400], [b({ alamat: '' }), 400], [b({ wa: '12' }), 400], [b({ barang: [] }), 400], [b({ barang: 'x' }), 400], [barang({ jumlah: 0 }), 400], [barang({ jumlah: -3 }), 400], [barang({ jumlah: 1e9 }), 400], [barang({ nama: 'Topi' }), 409], [barang({ nama: 'Rahasia' }), 409], [barang({ nama: 'Tidak ada' }), 409], [b({ barang: [null] }), 409], [b({ cara: 'midtrans' }), 409]]) assert.equal((await panggil('POST', '/api/pesan', x)).s, s, JSON.stringify(x));
  assert.equal((await panggil('POST', '/api/pesan', BELI, { Origin: 'https://jahat.uji' })).s, 403); const { panggil: p2 } = await buka({ ...JUAL, bayar: {} }); assert.equal((await p2('POST', '/api/pesan', BELI)).s, 409);
});
test('toko tanpa cara bayar tetap mencatat pesanan lewat WhatsApp, dan cara bayar pilihan pembeli ikut tercatat', async () => {
  const { panggil, c } = await buka({ ...JUAL, bayar: {} }), r = await panggil('POST', '/api/pesan', { ...BELI, cara: 'wa', lewat: 'WhatsApp' }); assert.equal(r.s, 201); assert.equal(r.d.unik, 0); assert.equal(r.d.total, 200000); const w = (await panggil('GET', '/api/pesanan', undefined, c)).d.pesanan[0]; assert.equal(w.cara, 'wa'); assert.equal(w.status, 'baru');
  const b = await buka(); await b.panggil('POST', '/api/pesan', { ...BELI, lewat: 'BCA' }); await b.panggil('POST', '/api/pesan', { ...BELI, cara: 'aneh', lewat: 'x'.repeat(99) }); const l = (await b.panggil('GET', '/api/pesanan', undefined, b.c)).d.pesanan; assert.deepEqual(l.map(x => [x.cara, x.lewat.length]).sort((x, y) => x[1] - y[1]), [['transfer', 3], ['transfer', 40]]);
});
test('pesanan dari satu perangkat dibatasi', async () => { const { panggil } = await buka(); for (let i = 0; i < 12; i++) assert.equal((await panggil('POST', '/api/pesan', BELI)).s, 201); assert.equal((await panggil('POST', '/api/pesan', BELI)).s, 429); });
test('bukti bayar dikirim pembeli, dilihat pemilik, lalu ditandai lunas', async () => {
  const { panggil, c } = await buka(), p = (await panggil('POST', '/api/pesan', BELI)).d, q = `?id=${p.id}&kunci=${p.kunci}`;
  for (const x of ['', `?id=${p.id}`, `?id=${p.id}&kunci=${'0'.repeat(32)}`, `?kunci=${p.kunci}`]) { assert.equal((await panggil('GET', '/api/pesan' + x)).s, 404); assert.equal((await panggil('POST', '/api/pesan/bukti' + x, WEBP(1))).s, 404); }
  assert.equal((await panggil('GET', '/api/pesan' + q)).d.status, 'baru'); assert.equal((await panggil('POST', '/api/pesan/bukti' + q, new TextEncoder().encode('<svg>'))).s, 400); assert.equal((await panggil('POST', '/api/pesan/bukti' + q, WEBP(7))).d.status, 'cek');
  assert.equal((await panggil('GET', '/api/bukti/' + p.id)).s, 401); assert.equal((await panggil('GET', '/api/pesanan')).s, 401); assert.equal((await panggil('POST', '/api/pesanan', { id: p.id, status: 'lunas' })).s, 401);
  const f = await panggil('GET', '/api/bukti/' + p.id, undefined, c); assert.equal(f.h.get('Content-Type'), 'image/webp'); assert.match(f.h.get('Cache-Control'), /private/); assert.deepEqual(new Uint8Array(await f.r.arrayBuffer()), WEBP(7)); assert.equal((await panggil('GET', '/api/pesanan', undefined, c)).d.pesanan[0].bukti, true);
  assert.equal((await panggil('POST', '/api/pesanan', { id: p.id, status: 'aneh' }, c)).s, 400); assert.equal((await panggil('POST', '/api/pesanan', { id: 'ZZZZZZ', status: 'lunas' }, c)).s, 404); assert.equal((await panggil('POST', '/api/pesanan', { id: p.id, status: 'lunas' }, c)).s, 200);
  const s = (await panggil('POST', '/api/pesan/bukti' + q, WEBP(9))).d; assert.equal(s.status, 'lunas'); assert.ok(!('kunci' in s)); assert.deepEqual(new Uint8Array(await (await panggil('GET', '/api/bukti/' + p.id, undefined, c)).r.arrayBuffer()), WEBP(7));
});
test('Midtrans milik toko: kunci diperiksa, disimpan terenkripsi, dan lunas hanya setelah dicek ke Midtrans', async t => {
  const BENAR = 'Mid-server-toko-uji-1234', asli = globalThis.fetch, status = {}, transaksi = []; t.after(() => { globalThis.fetch = asli; });
  globalThis.fetch = async (u, o = {}) => { u = new URL(u); const sah = new Headers(o.headers).get('Authorization') === 'Basic ' + btoa(BENAR + ':') && u.host.includes('sandbox'), j = (d, s = 200) => new Response(JSON.stringify(d), { status: s }); if (!sah) return j({ status_code: '401' }, 401); if (u.pathname.endsWith('/transactions')) { const b = JSON.parse(o.body); transaksi.push({ b, h: new Headers(o.headers) }); return j({ redirect_url: 'https://app.sandbox.midtrans.com/snap/' + b.transaction_details.order_id }, 201); } const id = u.pathname.split('/')[2]; return j(status[id] ? { order_id: id, ...status[id] } : { status_code: '404' }); };
  const { panggil, c, db } = await buka(); assert.equal((await panggil('PUT', '/api/midtrans', { kunci: BENAR })).s, 401); for (const kunci of ['pendek', 'Mid-client-toko-uji-1234', 'Mid-server-salah-salah-99']) assert.equal((await panggil('PUT', '/api/midtrans', { kunci }, c)).s, 400);
  assert.deepEqual((await panggil('PUT', '/api/midtrans', { kunci: BENAR }, c)).d, { aktif: true, uji: true }); assert.ok(!db.prepare('SELECT isi FROM rahasia').get().isi.includes('Mid')); assert.deepEqual((await panggil('GET', '/api/midtrans', undefined, c)).d, { aktif: true, uji: true });
  const p = (await panggil('POST', '/api/pesan', { ...BELI, cara: 'midtrans' })).d, no = transaksi[0].b.transaction_details.order_id, q = `?id=${p.id}&kunci=${p.kunci}`; assert.equal(p.total, 215000); assert.match(p.bayar, /^https:\/\/app\.sandbox/); assert.equal(transaksi[0].h.get('X-Override-Notification'), ASAL + '/api/midtrans');
  const kabar = () => panggil('POST', '/api/midtrans', { order_id: no, transaction_status: 'settlement', gross_amount: '215000.00' }), lihat = async () => { db.exec('UPDATE pesanan SET dicek = 0'); return (await panggil('GET', '/api/pesan' + q)).d.status; };
  assert.equal((await kabar()).s, 200); assert.equal(await lihat(), 'baru'); status[no] = { transaction_status: 'settlement', gross_amount: '1.00' }; await kabar(); assert.equal(await lihat(), 'baru'); status[no] = { transaction_status: 'settlement', gross_amount: '215000.00' }; await kabar(); assert.equal(await lihat(), 'lunas');
  assert.equal((await panggil('POST', '/api/pesan/bukti' + q, WEBP(1))).d.status, 'lunas'); assert.deepEqual((await panggil('PUT', '/api/midtrans', { kunci: '' }, c)).d, { aktif: false }); assert.equal((await panggil('POST', '/api/pesan', { ...BELI, cara: 'midtrans' })).s, 409);
});

/* ---------- Ongkir otomatis ---------- */
const DAERAH = { provinces: { '': [['34', 'DI Yogyakarta'], ['32', 'Jawa Barat']] }, regencies: { 32: [['32.73', 'Kota Bandung']], 34: [['34.04', 'Kabupaten Sleman']] }, districts: { '32.73': [['32.73.02', 'Coblong']], '34.04': [['34.04.11', 'Ngaglik']] } };
const RATES = [{ courier_name: 'JNT Cargo', service_code: 'EZ', normal_price: 1000 }, { courier_name: 'JNT Express', service_code: 'EZ', price: 9000, normal_price: 12000, etd: '2-3 days' }, { courier_name: 'JNE Express', service_code: 'REG', price: 10000, etd: '1-2' }, { courier_name: 'Kurir Baru', service_code: 'X', price: 5 }];
async function bukaOngkir(t, env = { ONGKIR: '1' }, isi = {}) {
  const asli = globalThis.fetch, L = { api: [], wf: [], status: 200, hak: null, rates: RATES }; t.after(() => { globalThis.fetch = asli; });
  globalThis.fetch = async (u, o = {}) => {
    u = new URL(u); const h = new Headers(o.headers), j = (d, s = 200) => new Response(JSON.stringify(d), { status: s });
    if (u.host === 'wf.uji') { L.wf.push(u.pathname); if (!L.hak || h.get('X-Toko') !== `WF-1.${KUNCI}`) return j({}, 403); return u.pathname.endsWith('/hak') ? j(L.hak) : j({ rates: [{ courier_name: 'SiCepat', service_code: 'REG', normal_price: 7000 }] }); }
    if (u.pathname.includes('/locations/')) return j({}, h.get('x-api-co-id') === 'kunci-ongkir-uji' ? 200 : 401); L.api.push(u.search); return j({ is_success: L.status === 200, data: { rates: L.rates } }, L.status);
  };
  const x = siapkan(env), dasar = x.e.ASSETS.fetch; x.e.ASSETS = { fetch: async u => new URL(u.url || u).pathname === '/wilayah.json' ? new Response(JSON.stringify(DAERAH)) : dasar(u) }; const c = await x.masuk();
  const bayar = { ...JUAL.bayar, ongkir: 0, otomatis: true, asal: { kode: '340411', nama: 'Kec. Ngaglik' }, ...isi }; await x.panggil('PUT', '/api/isi', { isi: { ...JUAL, produk: [{ nama: 'Kaos', harga: 100000, berat: 300 }], bayar }, versi: 0 }, c);
  return { ...x, c, L, tarif: (b = {}) => x.panggil('POST', '/api/tarif', { tujuan: '32.73.02', barang: BELI.barang, ...b }), pesan: (b = {}) => x.panggil('POST', '/api/pesan', { ...BELI, tujuan: '327302', layanan: 'jne.REG', ...b }) };
}
test('ongkir otomatis: kunci diperiksa, tarif resmi dipakai, disimpan sehari, dan dicatat di pesanan', async t => {
  const { panggil, c, L, tarif, pesan, db } = await bukaOngkir(t); assert.equal((await panggil('PUT', '/api/ongkir', { kunci: 'kunci-ongkir-uji' })).s, 401); for (const kunci of ['x', 'kunci-salah-uji-1']) assert.equal((await panggil('PUT', '/api/ongkir', { kunci }, c)).s, 400);
  assert.equal((await tarif()).s, 503); assert.equal((await panggil('PUT', '/api/ongkir', { kunci: 'kunci-ongkir-uji' }, c)).d.aktif, true); assert.ok(!JSON.stringify(db.prepare('SELECT isi FROM rahasia').all()).includes('kunci-ongkir'));
  const r = await tarif(); assert.deepEqual(r.d.layanan, [{ id: 'jne.REG', nama: 'JNE REG', lama: '1 sampai 2', harga: 10000 }, { id: 'jnt.EZ', nama: 'J&T Express EZ', lama: '2 sampai 3', harga: 12000 }]); assert.match(L.api[0], /origin_district_code=340411&destination_district_code=327302&weight=0\.6$/);
  const p = await pesan({ ongkir: 1 }); assert.equal(p.s, 201); assert.equal(p.d.ongkir, 10000); assert.equal(p.d.total, 210000 + p.d.unik); assert.equal(L.api.length, 1); const d = (await panggil('GET', '/api/pesanan', undefined, c)).d.pesanan[0]; assert.equal(d.kurir, 'JNE REG'); assert.equal(d.alamat, 'Jl. Mawar 1\nKec. Coblong, Kota Bandung, Jawa Barat'); assert.equal((await panggil('GET', '/api/ongkir', undefined, c)).d.terpakai, 1);
  assert.equal((await pesan({ layanan: 'rata' })).s, 409); assert.equal((await pesan({ layanan: 'jntcargo.EZ' })).s, 409); assert.equal((await pesan({ tujuan: '' })).s, 400); assert.equal((await pesan({ tujuan: '999999' })).s, 400); assert.equal((await tarif({ tujuan: '1' })).s, 400);
});
test('ongkir saat layanan gangguan: tarif lama, lalu ongkir cadangan, lalu pesan yang jelas', async t => {
  const { panggil, c, L, tarif, db } = await bukaOngkir(t), berat = n => ({ barang: [{ nama: 'Kaos', jumlah: n }] }); await panggil('PUT', '/api/ongkir', { kunci: 'kunci-ongkir-uji' }, c); await tarif(berat(1)); L.status = 429; db.exec('UPDATE tarif SET dibuat = dibuat - 172800000');
  assert.equal((await tarif(berat(1))).d.layanan[0].harga, 10000); assert.equal((await tarif(berat(3))).s, 503); const v = (await panggil('GET', '/api/isi', undefined, c)).d; v.isi.bayar.ongkir = 20000; await panggil('PUT', '/api/isi', v, c); assert.deepEqual((await tarif(berat(3))).d.layanan, [{ id: 'rata', nama: 'Ongkir toko', lama: '', harga: 20000 }]);
  L.status = 200; L.rates = []; assert.equal((await tarif(berat(4))).d.layanan[0].id, 'rata'); L.rates = RATES; assert.equal((await tarif(berat(4))).d.layanan[0].id, 'jne.REG'); assert.equal((await panggil('GET', '/api/ongkir', undefined, c)).d.terpakai, 3);
});
test('paket tanpa ongkir memakai ongkir rata, lalu naik paket tanpa menerbitkan ulang', async t => {
  const { panggil, c, L, tarif, pesan, db } = await bukaOngkir(t, { ONGKIR: '', KODE: 'WF-1', WFACTORY: 'https://wf.uji' }, { ongkir: 15000 }); assert.equal((await tarif()).s, 409); assert.equal((await pesan()).d.ongkir, 15000); assert.equal((await panggil('PUT', '/api/ongkir', { kunci: 'kunci-ongkir-uji' }, c)).s, 403); const n = L.wf.length; await tarif(); assert.equal(L.wf.length, n);
  L.hak = { ongkir: true, sampai: Date.now() + 9e5, terpakai: 7, batas: 10000, harga: {}, pesanan: 'https://wf.uji/pesanan/?k=1' }; db.exec("DELETE FROM rahasia WHERE id = 'hak'"); const o = (await panggil('GET', '/api/ongkir', undefined, c)).d; assert.deepEqual([o.tersedia, o.aktif, o.langgan, o.terpakai], [true, true, true, 7]);
  assert.deepEqual((await tarif()).d.layanan, [{ id: 'sicepat.REG', nama: 'SiCepat REG', lama: '', harga: 7000 }]); assert.equal(L.api.length, 0); L.hak = null; assert.equal((await pesan({ layanan: 'sicepat.REG' })).d.ongkir, 7000);
});
