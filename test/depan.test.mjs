// Menguji halaman depan: pengelompokan desain dan tombol tanya di kartu paket
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const baca = p => readFileSync(new URL(p, import.meta.url), 'utf8'), WF = (() => { const w = {}; new Function('window', baca('../public/data.js'))(w); return w.WF; })();

test('tiap desain ada di tepat satu jenis usaha', () => {
  const isi = WF.usaha.flatMap(u => u.desain); assert.deepEqual([...isi].sort(), WF.desain.map(d => d.id).sort());
  assert.equal(new Set(WF.usaha.map(u => u.id)).size, WF.usaha.length); for (const u of WF.usaha) { assert.ok(u.nama && u.desain.length >= 2, u.id); assert.ok(!['', 'semua', 'gerak', 'lain'].includes(u.id)); }
});
test('kartu paket: tombol WhatsApp hanya tampil kalau nomornya terisi', () => {
  for (const p of WF.paket) {
    for (const kosong of [undefined, '', '0', 'abc', '" onclick="x']) { const k = WF.kartu(p, {}, 70000, kosong); assert.doesNotMatch(k, /wa\.me|WhatsApp|undefined/); assert.match(k, /Pilih desain/); }
    const k = WF.kartu(p, {}, 70000, '620000000000'), u = new URL(k.match(/href="(https:\/\/wa\.me[^"]+)"/)[1]); assert.equal(u.pathname, '/620000000000'); assert.equal(u.searchParams.get('text'), `Halo Wfactory, saya mau tanya soal paket ${p.nama}.`);
  }
  assert.doesNotMatch(baca('../dist/index.html'), /wa\.me/); for (const p of WF.paket) assert.ok(baca('../dist/index.html').includes(`data-paket="${p.id}"`));
});
test('harga paket tidak berubah', () => { assert.deepEqual(Object.fromEntries(WF.paket.map(p => [p.id, p.harga])), { ongkir: 80000, plus: 150000, siap: 55000, template: 49000, prompt: 15000 }); });
