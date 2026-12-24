// Menyusun dist/ untuk Cloudflare Pages: toko, demo tiap desain beserta contoh dasbornya, dan isi paket untuk server.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
const DESAIN = ['kapas', 'blok', 'sisi', 'bingkai', 'lari', 'pahat', 'senja', 'katalog', 'serat', 'gulung', 'kerah', 'lengkung', 'motif', 'mungil', 'dahan', 'majalah', 'etalase', 'lembar', 'gantungan', 'rilis'], baca = p => readFileSync(new URL(p, import.meta.url), 'utf8');
process.chdir(new URL('.', import.meta.url).pathname);
rmSync('dist', { recursive: true, force: true }); mkdirSync('dist/demo', { recursive: true }); cpSync('public', 'dist', { recursive: true });
const teks = map => Object.fromEntries(readdirSync(map).filter(f => /\.(html|css|js)$/.test(f) && f !== 'config.js').map(f => [f, baca(`${map}/${f}`)])), isi = {}, TANPA_INDEKS = '<meta name="robots" content="noindex">';
for (const id of DESAIN) {
  const D = `dist/demo/${id}`; cpSync(`desain/${id}`, D, { recursive: true }); cpSync('desain/_inti', D, { recursive: true }); cpSync('desain/_dasbor/kelola', `${D}/kelola`, { recursive: true });
  writeFileSync(`${D}/index.html`, baca(`desain/${id}/index.html`).replace('<!--META-->', TANPA_INDEKS).replace('<script src="config.js"></script>', '$&<script src="/contoh-ongkir.js"></script>'));
  writeFileSync(`${D}/kelola/index.html`, baca('desain/_dasbor/kelola/index.html').replace('<!--CONTOH-->', '<script>window.CONTOH = true; window.WILAYAH = "/wilayah.json";</script>'));
  isi[id] = teks(`desain/${id}`);
}
const dasbor = Object.fromEntries(Object.entries(teks('desain/_dasbor/kelola')).map(([k, v]) => ['kelola/' + k, v.replace('<!--CONTOH-->', '')]));
writeFileSync('server/_isi.js', `// Dibuat oleh build.mjs, jangan diubah langsung\nexport const DESAIN = ${JSON.stringify(isi)};\nexport const INTI = ${JSON.stringify(teks('desain/_inti'))};\nexport const DASBOR = ${JSON.stringify({ berkas: dasbor, server: baca('desain/_dasbor/_worker.js') })};\n`);
console.log('dist siap:', DESAIN.join(', '));
