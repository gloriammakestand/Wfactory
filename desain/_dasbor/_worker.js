/* Server kecil milik satu toko. Menyajikan isi toko dari database dan melayani dasbor di /kelola/.
   Berjalan di akun Cloudflare pemilik toko. DB = database D1, KUNCI = rahasia dari halaman pesanan Wfactory. */
const JAM = 36e5, LAMA_MASUK = 30 * 24 * JAM, BATAS_ISI = 500000, BATAS_FOTO = 1300000, MAKS_PRODUK = 100;
const TIPE = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };

class Galat extends Error { constructor(status, pesan) { super(pesan); this.status = status; } }
const enc = new TextEncoder();
const json = (d, status = 200, h = {}) => new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...h } });
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const hash = async s => hex(await crypto.subtle.digest('SHA-256', typeof s === 'string' ? enc.encode(s) : s));
const sama = (a, b) => { a = String(a || ''); b = String(b || ''); if (!a || a.length !== b.length) return false; let n = 0; for (let i = 0; i < a.length; i++) n |= a.charCodeAt(i) ^ b.charCodeAt(i); return n === 0; };
const aman = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- Masuk ----------
   Kata sandi diolah dengan PBKDF2 di browser pemilik. Yang sampai ke sini hanya hasilnya, lalu disimpan sebagai hash. */
const ambilSandi = env => env.DB.prepare('SELECT garam, hash FROM sandi WHERE id = 1').first();
const cap = async (env, s, habis) => { const k = await crypto.subtle.importKey('raw', enc.encode(env.KUNCI + s.hash), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, enc.encode('masuk:' + habis))); };
const kue = (isi, umur) => ({ 'Set-Cookie': `kelola=${isi}; Path=/api; Max-Age=${umur}; HttpOnly; Secure; SameSite=Strict` });
const kueMasuk = async (env, s) => { const habis = Date.now() + LAMA_MASUK; return kue(`${habis}.${await cap(env, s, habis)}`, LAMA_MASUK / 1000); };
async function sudahMasuk(req, env, s) {
  const m = (req.headers.get('Cookie') || '').match(/(?:^|; )kelola=(\d{13})\.([0-9a-f]{64})/);
  return !!(s && m && Number(m[1]) > Date.now() && sama(m[2], await cap(env, s, m[1])));
}
async function batasi(req, env) {
  const ip = (await hash('ip' + (req.headers.get('CF-Connecting-IP') || ''))).slice(0, 24), kini = Date.now();
  if ((await env.DB.prepare('SELECT COUNT(*) AS n FROM coba WHERE ip = ? AND waktu > ?').bind(ip, kini - JAM / 4).first()).n >= 10) throw new Galat(429, 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.');
  return () => env.DB.batch([env.DB.prepare('INSERT INTO coba (ip, waktu) VALUES (?, ?)').bind(ip, kini), env.DB.prepare('DELETE FROM coba WHERE waktu < ?').bind(kini - JAM)]);
}
const olahan = v => { if (!/^[0-9a-f]{64}$/.test(v || '')) throw new Galat(400, 'Kata sandi tidak terbaca. Muat ulang halaman lalu coba lagi.'); return v; };

async function masuk(req, env) {
  const b = await badan(req), catat = await batasi(req, env), s = await ambilSandi(env);
  if (!s || !sama(await hash(olahan(b.sandi)), s.hash)) { await catat(); throw new Galat(401, 'Kata sandi salah.'); }
  return json({ ok: true }, 200, await kueMasuk(env, s));
}
/* Kata sandi dibuat atau diganti dengan kunci dari halaman pesanan, atau dengan kata sandi lama */
async function gantiSandi(req, env) {
  const b = await badan(req), catat = await batasi(req, env), s = await ambilSandi(env);
  const boleh = b.kunci ? sama(b.kunci, env.KUNCI) : (await sudahMasuk(req, env, s)) && sama(await hash(olahan(b.lama)), s.hash);
  if (!boleh) { await catat(); throw new Galat(401, b.kunci ? 'Tautan ini sudah tidak berlaku. Buka lagi dasbor dari halaman pesananmu.' : 'Kata sandi lama salah.'); }
  if (!/^[0-9a-f]{32}$/.test(b.garam || '')) throw new Galat(400, 'Kata sandi tidak terbaca. Muat ulang halaman lalu coba lagi.');
  const baru = { garam: b.garam, hash: await hash(olahan(b.sandi)) };
  await env.DB.prepare('INSERT INTO sandi (id, garam, hash) VALUES (1, ?, ?) ON CONFLICT (id) DO UPDATE SET garam = excluded.garam, hash = excluded.hash').bind(baru.garam, baru.hash).run();
  return json({ ok: true }, 200, await kueMasuk(env, baru));
}

/* ---------- Isi toko ---------- */
async function badan(req, batas = 4000) {
  const t = await req.text(); if (t.length > batas) throw new Galat(413, 'Isi toko terlalu besar.');
  try { return JSON.parse(t) || {}; } catch (e) { throw new Galat(400, 'Kiriman tidak terbaca.'); }
}
async function lihatIsi(req, env) {
  const t = await env.DB.prepare('SELECT isi, versi FROM toko WHERE id = 1').first();
  if (t) return json({ isi: JSON.parse(t.isi), versi: t.versi });
  // Belum pernah diubah dari dasbor, jadi pakai isi saat situs diterbitkan
  const awal = await (await env.ASSETS.fetch(new URL('/config.js', req.url))).text();
  return json({ isi: JSON.parse(awal.slice(awal.indexOf('{'), awal.lastIndexOf('}') + 1)), versi: 0 });
}
function periksa(isi) {
  if (!isi || typeof isi !== 'object' || Array.isArray(isi)) throw new Galat(400, 'Isi toko tidak terbaca.');
  if (typeof isi.nama !== 'string' || !isi.nama.trim()) throw new Galat(400, 'Nama toko masih kosong.');
  if (!Array.isArray(isi.produk) || isi.produk.some(p => !p || typeof p !== 'object' || typeof p.nama !== 'string' || !p.nama.trim())) throw new Galat(400, 'Ada produk yang belum diberi nama.');
  if (isi.produk.length > MAKS_PRODUK) throw new Galat(400, `Produk maksimal ${MAKS_PRODUK}.`);
  const s = JSON.stringify(isi); if (s.includes('data:image/')) throw new Galat(400, 'Ada foto yang belum selesai diunggah.');
  if (s.length > BATAS_ISI) throw new Galat(413, 'Isi toko terlalu besar.'); return s;
}
async function simpanIsi(req, env, ctx) {
  const b = await badan(req, BATAS_ISI * 1.1), s = periksa(b.isi), kini = Date.now();
  // Hanya tersimpan kalau belum ada perangkat lain yang menyimpan lebih dulu
  const r = await env.DB.prepare('INSERT INTO toko (id, isi, versi, diubah) VALUES (1, ?1, 1, ?2) ON CONFLICT (id) DO UPDATE SET isi = ?1, versi = versi + 1, diubah = ?2 WHERE versi = ?3 RETURNING versi').bind(s, kini, Number(b.versi) || 0).first();
  if (!r) throw new Galat(409, 'Toko baru saja diubah dari perangkat lain. Muat ulang halaman supaya perubahan itu tidak hilang.');
  ctx.waitUntil(bersihkan(env, s, kini).catch(e => console.error(e)));
  return json({ versi: r.versi });
}
// Foto yang sudah sehari tidak dipakai produk mana pun dihapus
async function bersihkan(env, isi, kini) {
  const l = (await env.DB.prepare('SELECT id FROM foto WHERE dibuat < ?').bind(kini - 24 * JAM).all()).results.filter(f => !isi.includes(f.id)).slice(0, 50);
  if (l.length) await env.DB.batch(l.map(f => env.DB.prepare('DELETE FROM foto WHERE id = ?').bind(f.id)));
}

/* ---------- Foto ---------- */
const jenisFoto = b => b[0] === 0xff && b[1] === 0xd8 ? 'image/jpeg' : b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e ? 'image/png' : String.fromCharCode(...b.subarray(0, 4)) === 'RIFF' && String.fromCharCode(...b.subarray(8, 12)) === 'WEBP' ? 'image/webp' : '';
async function unggahFoto(req, env) {
  if (Number(req.headers.get('Content-Length') || 0) > BATAS_FOTO) throw new Galat(413, 'Foto terlalu besar.');
  const b = new Uint8Array(await req.arrayBuffer()); if (b.length > BATAS_FOTO) throw new Galat(413, 'Foto terlalu besar.');
  const tipe = jenisFoto(b); if (!tipe) throw new Galat(400, 'File itu bukan foto JPG, PNG, atau WebP.');
  let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
  const id = (await hash(b)).slice(0, 32);
  await env.DB.prepare('INSERT INTO foto (id, tipe, isi, dibuat) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (id) DO UPDATE SET dibuat = ?4').bind(id, tipe, btoa(s), Date.now()).run();
  return json({ alamat: `foto/u/${id}.${TIPE[tipe]}` }, 201);
}
async function lihatFoto(req, url, env, ctx) {
  const id = (url.pathname.match(/^\/foto\/u\/([0-9a-f]{32})\.(webp|jpg|png)$/) || [])[1], kosong = () => new Response('Foto tidak ditemukan', { status: 404, headers: { 'Cache-Control': 'no-store' } }); if (!id) return kosong();
  const kunci = new Request(url.origin + url.pathname), ada = await caches.default.match(kunci); if (ada) return ada;
  const f = await env.DB.prepare('SELECT tipe, isi FROM foto WHERE id = ?').bind(id).first(); if (!f) return kosong();
  const r = new Response(Uint8Array.from(atob(f.isi), c => c.charCodeAt(0)), { headers: { 'Content-Type': f.tipe, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
  ctx.waitUntil(caches.default.put(kunci, r.clone())); return r;
}

/* ---------- Halaman depan ----------
   Isi toko ditanam langsung di halaman supaya tampil tanpa permintaan kedua. Kalau database bermasalah, halaman asli tetap tampil. */
async function beranda(url, env) {
  const asli = await env.ASSETS.fetch(new URL('/', url)), t = await env.DB.prepare('SELECT isi FROM toko WHERE id = 1').first().catch(e => { console.error(e); return null; }); if (!t) return asli;
  const C = JSON.parse(t.isi), judul = C.nama + (C.tagline ? ' | ' + C.tagline : ''), ket = (C.hero && C.hero.teks) || C.tagline || C.nama, foto = (C.produk.find(p => !p.sembunyi && /^(foto\/|https:)/.test(p.foto || '')) || {}).foto;
  const meta = `<title>${aman(judul)}</title>\n<meta name="description" content="${aman(ket)}">\n<meta property="og:title" content="${aman(judul)}">\n<meta property="og:description" content="${aman(ket)}">\n<meta property="og:type" content="website">${foto ? `\n<meta property="og:image" content="${aman(new URL(foto, url.origin + '/').href)}">` : ''}`;
  const isi = t.isi.replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' ');
  const html = (await asli.text()).replace(/<meta (?:name="description"|property="og:\w+") content="[^"]*">\n?/g, '').replace(/<title>[^<]*<\/title>/, () => meta).replace('<script src="config.js"></script>', () => `<script>window.TOKO = ${isi}</script>`);
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'strict-origin-when-cross-origin' } });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), rute = req.method + ' ' + url.pathname;
    try {
      if (url.pathname === '/') return await beranda(url, env);
      if (url.pathname.startsWith('/foto/u/')) return await lihatFoto(req, url, env, ctx);
      if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
      if (!env.DB || !env.KUNCI) throw new Galat(503, 'Dasbor belum terpasang lengkap. Terbitkan ulang situs dari halaman pesananmu.');
      const asal = req.headers.get('Origin'); if (req.method !== 'GET' && asal && asal !== url.origin) throw new Galat(403, 'Asal permintaan tidak diizinkan.');
      if (rute === 'POST /api/masuk') return await masuk(req, env);
      if (rute === 'POST /api/sandi') return await gantiSandi(req, env);
      if (rute === 'POST /api/keluar') return json({ ok: true }, 200, kue('', 0));
      const s = await ambilSandi(env), sah = await sudahMasuk(req, env, s);
      if (rute === 'GET /api/keadaan') return json({ siap: !!s, masuk: sah, garam: s ? s.garam : '' });
      if (!sah) throw new Galat(401, 'Sesi masukmu sudah berakhir. Masuk lagi.');
      if (rute === 'GET /api/isi') return await lihatIsi(req, env);
      if (rute === 'PUT /api/isi') return await simpanIsi(req, env, ctx);
      if (rute === 'POST /api/foto') return await unggahFoto(req, env);
      throw new Galat(404, 'Tidak ditemukan.');
    } catch (e) {
      if (!(e instanceof Galat)) console.error(e && e.stack || e);
      return json({ galat: e instanceof Galat ? e.message : 'Ada gangguan di server. Coba lagi sebentar.' }, e instanceof Galat ? e.status : 500);
    }
  }
};
