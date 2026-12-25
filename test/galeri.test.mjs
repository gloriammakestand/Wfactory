// Menguji foto produk: contoh di tiap desain, panduan foto, dan file situs yang dihasilkan
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const AKAR = new URL('../desain/', import.meta.url), baca = p => readFileSync(new URL(p, AKAR), 'utf8');
const DESAIN = readdirSync(AKAR).filter(d => !d.startsWith('_') && existsSync(new URL(d + '/config.js', AKAR)));
const isi = id => { const w = {}; new Function('window', baca(id + '/config.js'))(w); return w.TOKO; };
const Panduan = (() => { const w = {}; new Function('window', baca('_dasbor/kelola/panduan.js'))(w); return w.Panduan; })();
const susun = async (desain, C) => {
  const w = {}, f = globalThis.fetch, minta = []; globalThis.fetch = async u => { minta.push(u); return new Response('x'); };
  try { new Function('window', readFileSync(new URL('../public/situs.js', import.meta.url), 'utf8'))(w); const h = await w.Situs.susun({ desain, berkas: { 'index.html': '<title>Toko</title><!--META-->' }, isi: C }), t = {}; new Function('window', new TextDecoder().decode(h['config.js']))(t); return { h, C: t.TOKO, minta }; } finally { globalThis.fetch = f; }
};

test('foto contoh lengkap: berkasnya ada, tidak kembar, dan paling banyak lima', () => {
  const satu = []; for (const id of DESAIN) isi(id).produk.forEach(p => {
    if (!p.foto) return assert.ok(!p.galeri, `${id}/${p.nama}: galeri tanpa foto utama`);
    const l = [p.foto, ...(p.galeri || [])]; assert.equal(new Set(l).size, l.length, `${id}/${p.nama}`); assert.ok(l.length <= 5, `${id}/${p.nama}`); if (l.length < 2) satu.push(`${id}/${p.nama}`);
    for (const f of l) { assert.match(f, /^foto\/[\w-]+\.webp$/); assert.ok(existsSync(new URL(`${id}/${f}`, AKAR)), `${id}/${f}`); }
  });
  assert.ok(satu.length <= 1, 'hanya satu foto: ' + satu.join(', '));
});
test('panduan foto ada untuk semua desain dan sesuai foto yang benar-benar dipakai', () => {
  assert.deepEqual(Object.keys(Panduan.ISI).sort(), [...DESAIN].sort());
  for (const id of DESAIN) {
    const kode = baca(id + '/index.html') + baca(id + '/gaya.js'), d = Panduan.ISI[id];
    for (const [k, pola] of [['sampul', /hero\.foto|G\.awal\(/], ['spanduk', /banner\.foto/], ['tentang', /tentang\.foto/]]) assert.equal(!!d[k], pola.test(kode), `${id}: ${k}`);
    for (const t of ['editor', 'dasbor']) { const h = Panduan.isi(id, t); assert.ok(h.length > 1500 && !/undefined|NaN|\u2014/.test(h), id); }
  }
});
test('saran foto: kecil, melebar, dan latar', () => {
  assert.deepEqual([].concat(Panduan.periksa('katalog', 1200, 1500, false)), []);
  assert.ok([].concat(Panduan.periksa('katalog', 400, 500, false)).length); assert.ok([].concat(Panduan.periksa('katalog', 2000, 1200, false)).length); assert.ok([].concat(Panduan.periksa('kibar', 1200, 1500, false)).length); assert.equal([].concat(Panduan.periksa('kibar', 1200, 1500, true)).length, 0);
});
test('semua foto galeri ikut menjadi file situs', async () => {
  const u = n => 'data:image/webp;base64,' + Buffer.from('foto' + n).toString('base64'), r = await susun('kapas', { nama: 'Uji', produk: [{ nama: 'A', harga: 1, foto: u(1), galeri: [u(2), u(3)] }, { nama: 'B', harga: 1, foto: '/demo/kapas/foto/a.webp', galeri: ['/demo/kapas/foto/a-dekat.webp'] }] });
  const [a, b] = r.C.produk; assert.deepEqual([a.foto, ...a.galeri], ['foto/1.webp', 'foto/2.webp', 'foto/3.webp']); assert.equal(Buffer.from(r.h['foto/3.webp']).toString(), 'foto3');
  for (const f of [b.foto, ...b.galeri]) assert.ok(r.h[f], f);
});
test('pesanan lama dengan satu foto tidak berubah', async () => {
  const r = await susun('kapas', { nama: 'Lama', produk: [{ nama: 'A', harga: 1, foto: 'data:image/png;base64,AAAA' }] }); assert.deepEqual(r.C.produk, [{ nama: 'A', harga: 1, foto: 'foto/1.png' }]);
});
