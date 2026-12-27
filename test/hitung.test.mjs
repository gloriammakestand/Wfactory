// Menguji hitungan pengunjung di browser: asal, satu kali per kunjungan, dan tidak ada data pribadi yang dikirim
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const baca = p => readFileSync(new URL(p, import.meta.url), 'utf8'), kode = baca('../public/hitung.js');
const buka = (href, referrer = '', userAgent = '', simpan = new Map(), bingkai = false) => {
  const w = {}, kirim = [], u = new URL(href); w.window = w; w.parent = bingkai ? {} : w;
  new Function('window', 'parent', 'location', 'document', 'navigator', 'sessionStorage', 'fetch', kode)(w, w.parent, u, { referrer }, { userAgent }, { getItem: k => simpan.get(k) ?? null, setItem: (k, v) => simpan.set(k, v) }, async (a, o) => { kirim.push([a, o.body]); });
  return { WF: w.WF, kirim, simpan, apa: () => kirim.map(k => JSON.parse(k[1]).apa) };
};
const S = 'https://web.contoh.my.id/', IG = 'Mozilla/5.0 (Linux; Android 14) Chrome/120 Mobile Instagram 330.0', HP = 'Mozilla/5.0 (Linux; Android 14) Chrome/120 Mobile Safari/537.36';

test('asal pengunjung dikenali dan hanya nama golongannya yang dikirim', () => {
  for (const [mau, url, rujukan, ua] of [
    ['instagram', S, 'https://l.instagram.com/?u=x', HP], ['instagram', S, '', IG], ['instagram', S + '?utm_source=ig&utm_medium=social', '', HP], ['whatsapp', S + '?dari=wa', '', HP], ['whatsapp', S, 'android-app://com.whatsapp/', HP], ['whatsapp', S, 'https://web.whatsapp.com/', HP],
    ['facebook', S, 'https://lm.facebook.com/', HP], ['facebook', S, '', HP + ' [FBAN/FB4A]'], ['tiktok', S, 'https://www.tiktok.com/', HP], ['tiktok', S, '', HP + ' musical_ly_2023'], ['cari', S, 'https://www.google.co.id/', HP], ['cari', S, 'https://duckduckgo.com/', HP], ['cari', S, 'android-app://com.google.android.googlequicksearchbox/', HP],
    ['saudara', S, 'https://contoh.my.id/', HP], ['saudara', S, 'https://game.contoh.my.id/', HP], ['lain', S, 'https://blog.orang.uji/tulisan?nama=Budi', HP], ['lain', S + '?dari=08123456789', '', HP], ['lain', S, 'https://google.com.penipu.uji/', HP], ['lain', S, 'https://bukaninstagram.com/', HP], ['langsung', S, '', HP], ['langsung', S, 'rusak', HP]
  ]) assert.deepEqual(buka(url, rujukan, ua).kirim, [['/api/lihat', JSON.stringify({ apa: 'asal:' + mau })]], url + ' ' + rujukan);
});
test('asal dihitung sekali per kunjungan, bukan dari pindah halaman, pratinjau, atau pesanan yang disunting', () => {
  const a = buka(S, 'https://l.instagram.com/', HP); assert.deepEqual(buka(S + 'atur/', '', HP, a.simpan).kirim, []); assert.deepEqual(buka(S + 'atur/?desain=kapas', S, HP).kirim, []); assert.deepEqual(buka(S + 'demo/kapas/', '', HP, new Map(), true).kirim, []); assert.deepEqual(buka(S + 'atur/?k=rahasia', '', HP).kirim, []);
  a.WF.lihat('isi'); a.WF.lihat('isi'); a.WF.lihat('beli'); assert.deepEqual(a.apa(), ['asal:instagram', 'isi', 'beli']); assert.doesNotThrow(() => new Function('window', 'parent', 'location', 'document', 'navigator', 'sessionStorage', kode)({}, {}, new URL(S), { referrer: '' }, {}, null));
});
test('golongan asal sama di browser, server, dan admin', () => {
  const server = baca('../server/api.js').match(/const ASAL = \[(.*?)\]/)[1].match(/\w+/g).sort(), admin = [...baca('../public/admin/admin.js').match(/const ASAL = \{(.*?)\};/)[1].matchAll(/(\w+): '/g)].map(x => x[1]).sort(); assert.deepEqual(server, admin);
  for (const g of server) assert.ok(kode.includes(`'${g}'`), g); for (const h of ['index.html', 'atur/index.html', 'demo/kapas/index.html']) assert.match(baca('../dist/' + h), /<script src="\/hitung\.js[?"]/);
});
