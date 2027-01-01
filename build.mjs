// Menyusun dist/ untuk Cloudflare Pages: toko, demo tiap desain beserta contoh dasbornya, dan isi paket untuk server.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
const DESAIN = ['kapas', 'blok', 'sisi', 'bingkai', 'lari', 'pahat', 'senja', 'katalog', 'serat', 'gulung', 'kerah', 'lengkung', 'motif', 'mungil', 'dahan', 'majalah', 'etalase', 'lembar', 'gantungan', 'rilis', 'tirai', 'putar', 'warna', 'kibar', 'cair', 'lorong', 'mosaik', 'aksara', 'lensa', 'jatuh', 'lipat', 'hampar', 'kubus', 'dinding', 'kipas', 'titik', 'jejak', 'pilin', 'buku', 'benang', 'resleting', 'sablon', 'kaca', 'roda', 'susun', 'papan', 'kolase', 'selam', 'sehari', 'tenun', 'cermin', 'kuas', 'klise', 'arus'], baca = p => readFileSync(new URL(p, import.meta.url), 'utf8');
process.chdir(new URL('.', import.meta.url).pathname);
rmSync('dist', { recursive: true, force: true }); mkdirSync('dist/demo', { recursive: true }); cpSync('public', 'dist', { recursive: true }); cpSync('desain/_dasbor/kelola/panduan.js', 'dist/panduan.js');
// Harga dan paket ikut di HTML, supaya terbaca mesin pencari dan pembaca teks sebelum JS jalan
const w = {}; new Function('window', baca('public/data.js'))(w); writeFileSync('dist/index.html', baca('public/index.html').replace('<!--MULAI-->', () => w.WF.rp(w.WF.paket.find(p => p.id === 'siap').harga)).replace('<!--PAKET-->', () => w.WF.paket.map(p => w.WF.kartu(p)).join('')));
const teks = map => Object.fromEntries(readdirSync(map).filter(f => /\.(html|css|js)$/.test(f) && f !== 'config.js').map(f => [f, baca(`${map}/${f}`)])), isi = {}, TANPA_INDEKS = '<meta name="robots" content="noindex">';
for (const id of DESAIN) {
  const D = `dist/demo/${id}`; cpSync(`desain/${id}`, D, { recursive: true }); cpSync('desain/_inti', D, { recursive: true }); cpSync('desain/_dasbor/kelola', `${D}/kelola`, { recursive: true });
  writeFileSync(`${D}/index.html`, baca(`desain/${id}/index.html`).replace('<!--META-->', TANPA_INDEKS).replace('<script src="config.js"></script>', '$&<script src="/contoh-ongkir.js"></script><script src="/demo.js"></script><script src="/hitung.js" defer></script>'));
  writeFileSync(`${D}/kelola/index.html`, baca('desain/_dasbor/kelola/index.html').replace('<!--CONTOH-->', '<script>window.CONTOH = true; window.WILAYAH = "/wilayah.json";</script>'));
  isi[id] = teks(`desain/${id}`);
}
const dasbor = Object.fromEntries(Object.entries(teks('desain/_dasbor/kelola')).map(([k, v]) => ['kelola/' + k, v.replace('<!--CONTOH-->', '')]));
writeFileSync('server/_isi.js', `// Dibuat oleh build.mjs, jangan diubah langsung\nexport const DESAIN = ${JSON.stringify(isi)};\nexport const INTI = ${JSON.stringify(teks('desain/_inti'))};\nexport const DASBOR = ${JSON.stringify({ berkas: dasbor, server: baca('desain/_dasbor/_worker.js') })};\n`);
// Cap isi pada alamat CSS dan JS. Tanpa ini domain sendiri menahan berkas lama di HP pengunjung sampai empat jam setelah ada perubahan.
const cap = {}, sidik = p => cap[p] ||= readFileSync(p).reduce((h, x) => Math.imul(h ^ x, 16777619), 2166136261) >>> 0;
for (const h of readdirSync('dist', { recursive: true }).filter(f => f.endsWith('.html'))) {
  const akar = 'https://x/' + h.replaceAll('\\', '/');
  writeFileSync('dist/' + h, readFileSync('dist/' + h, 'utf8').replace(/(src|href)="([\w/.-]+\.(?:css|js))"/g, (m, a, u) => { const p = [u, '../' + u].map(x => 'dist' + new URL(x, akar).pathname).find(x => existsSync(x)); return p ? `${a}="${u}?v=${sidik(p).toString(36)}"` : m; }));
}
console.log('dist siap:', DESAIN.join(', '));
