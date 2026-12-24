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
