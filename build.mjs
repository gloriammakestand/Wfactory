// Menyusun dist/ untuk Cloudflare Pages: toko, demo tiap desain, dan isi paket untuk server.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
const DESAIN = ['etalase', 'lembar', 'gantungan', 'rilis'], baca = p => readFileSync(new URL(p, import.meta.url), 'utf8');
process.chdir(new URL('.', import.meta.url).pathname);
rmSync('dist', { recursive: true, force: true }); mkdirSync('dist/demo', { recursive: true }); cpSync('public', 'dist', { recursive: true });
const isi = {};
for (const id of DESAIN) {
  cpSync(`desain/${id}`, `dist/demo/${id}`, { recursive: true }); cpSync('desain/_inti', `dist/demo/${id}`, { recursive: true });
  writeFileSync(`dist/demo/${id}/index.html`, baca(`desain/${id}/index.html`).replace('<!--META-->', '<meta name="robots" content="noindex">'));
  isi[id] = Object.fromEntries([...readdirSync(`desain/${id}`).filter(f => f !== 'config.js').map(f => [f, baca(`desain/${id}/${f}`)]), ...readdirSync('desain/_inti').map(f => [f, baca(`desain/_inti/${f}`)])]);
}
mkdirSync('server', { recursive: true });
writeFileSync('server/_isi.js', `// Dibuat oleh build.mjs, jangan diubah langsung\nexport const DESAIN = ${JSON.stringify(isi)};\n`);
console.log('dist siap:', DESAIN.join(', '));
