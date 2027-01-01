/* Server toko Forever and Ever, berjalan di akun Cloudflare pelanggan.
   DB = D1, AI = Workers AI, KUNCI = rahasia server, AWAL = kode sekali pakai untuk membuat kata sandi admin pertama. */
import { cobaFoto } from './coba.js';
const JAM = 36e5, HARI = 24 * JAM, LAMA_MASUK = 30 * HARI, BATAS_ISI = 500000, BATAS_BUKTI = 900000, FOLDER = 'foreverandever';

export class Galat extends Error { constructor(status, pesan) { super(pesan); this.status = status; } }
const enc = new TextEncoder();
export const json = (d, status = 200, h = {}) => new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...h } });
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const hash = async (s, jenis = 'SHA-256') => hex(await crypto.subtle.digest(jenis, enc.encode(s)));
const acakHex = n => hex(crypto.getRandomValues(new Uint8Array(n))), acak = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const sama = (a, b) => { a = String(a || ''); b = String(b || ''); if (!a || a.length !== b.length) return false; let n = 0; for (let i = 0; i < a.length; i++) n |= a.charCodeAt(i) ^ b.charCodeAt(i); return n === 0; };
const aman = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tulisan = (v, n) => String(v ?? '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, n), uang = v => Math.max(0, Math.round(Number(v) || 0));
const q = (env, sql, ...isi) => env.DB.prepare(sql).bind(...isi);
const semua = async (env, sql, ...isi) => (await q(env, sql, ...isi).all()).results;

async function badan(req, batas = 12000) {
  const t = await req.text(); if (t.length > batas) throw new Galat(413, 'Kiriman terlalu besar.');
  try { const d = JSON.parse(t); if (d && typeof d === 'object') return d; } catch (e) { /* dijawab di bawah */ }
  throw new Galat(400, 'Kiriman tidak terbaca.');
}
// Rem per perangkat: paling banyak `maks` kali dalam `lama`. Mengembalikan pencatatnya.
async function rem(req, env, jenis, maks, lama) {
  const apa = `${jenis}:${(await hash('ip' + (req.headers.get('CF-Connecting-IP') || '') + env.KUNCI)).slice(0, 24)}`, kini = Date.now();
  if ((await q(env, 'SELECT COUNT(*) AS n FROM coba WHERE apa = ? AND waktu > ?', apa, kini - lama).first()).n >= maks) throw new Galat(429, 'Terlalu banyak percobaan. Coba lagi beberapa saat lagi.');
  return () => q(env, 'INSERT INTO coba (apa, waktu) VALUES (?, ?)', apa, kini).run();
}

/* ---------- Masuk ----------
   Kata sandi diolah PBKDF2 di browser, yang sampai ke sini hasilnya saja, lalu disimpan sebagai hash. */
const garam = async (env, siapa) => { const k = await crypto.subtle.importKey('raw', enc.encode(env.KUNCI), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, enc.encode('garam:' + siapa))).slice(0, 32); };
const olahan = v => { if (!/^[0-9a-f]{64}$/.test(v || '')) throw new Galat(400, 'Kata sandi tidak terbaca. Muat ulang halaman lalu coba lagi.'); return hash(v); };
const bacaEmail = v => { const s = tulisan(v, 120).toLowerCase(); if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(s)) throw new Galat(400, 'Email belum benar.'); return s; };
const bacaWa = v => { const s = tulisan(v, 24).replace(/\D/g, '').replace(/^0/, '62'); if (s.length < 9 || s.length > 15) throw new Galat(400, "That WhatsApp number isn't right."); return s; };
const kue = (nama, isi, umur) => ({ 'Set-Cookie': `${nama}=${isi}; Path=/api; Max-Age=${umur}; HttpOnly; Secure; SameSite=Strict` });
async function bukaSesi(env, nama, siapa) { const t = acakHex(32); await q(env, 'INSERT INTO sesi (id, siapa, habis) VALUES (?, ?, ?)', await hash(t), siapa, Date.now() + LAMA_MASUK).run(); return kue(nama, t, LAMA_MASUK / 1000); }
async function sesi(req, env, nama) {
  const t = ((req.headers.get('Cookie') || '').match(new RegExp(`(?:^|; )${nama}=([0-9a-f]{64})(?:;|$)`)) || [])[1]; if (!t) return null;
  const s = await q(env, 'SELECT siapa FROM sesi WHERE id = ? AND habis > ?', await hash(t), Date.now()).first(); return s && (s.siapa === 'admin') === (nama === 'kelola') ? s.siapa : null;
}
async function keluar(req, env, nama) { const t = ((req.headers.get('Cookie') || '').match(new RegExp(`(?:^|; )${nama}=([0-9a-f]{64})`)) || [])[1]; if (t) await q(env, 'DELETE FROM sesi WHERE id = ?', await hash(t)).run(); return json({ ok: true }, 200, kue(nama, '', 0)); }

/* ---------- Akun pembeli ---------- */
const profil = p => ({ nama: p.nama, email: p.email, wa: p.wa, alamat: JSON.parse(p.alamat) });
const bacaAlamat = a => { a = a && typeof a === 'object' ? a : {}; return { jalan: tulisan(a.jalan, 400), kec: kodeKec(a.kec), pos: tulisan(a.pos, 5).replace(/\D/g, '') }; };
async function daftar(req, env) {
  const b = await badan(req), catat = await rem(req, env, 'daftar', 8, JAM), email = bacaEmail(b.email), nama = tulisan(b.nama, 80); if (!nama) throw new Galat(400, 'Enter your name.');
  const p = { id: acakHex(8), hash: await olahan(b.sandi), wa: b.wa ? bacaWa(b.wa) : '' }; await catat();
  if (!await q(env, 'INSERT INTO pembeli (id, email, hash, nama, wa, dibuat) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (email) DO NOTHING RETURNING id', p.id, email, p.hash, nama, p.wa, Date.now()).first()) throw new Galat(409, 'That email already has an account. Sign in, or reset your password.');
  return json({ nama, email, wa: p.wa, alamat: {} }, 201, await bukaSesi(env, 'pembeli', p.id));
}
async function masuk(req, env) {
  const b = await badan(req), catat = await rem(req, env, 'masuk', 10, JAM / 4), p = await q(env, 'SELECT * FROM pembeli WHERE email = ?', bacaEmail(b.email)).first();
  if (!sama(await olahan(b.sandi), p && p.hash)) { await catat(); throw new Galat(401, 'Wrong email or password.'); }
  return json(profil(p), 200, await bukaSesi(env, 'pembeli', p.id));
}
async function akun(req, env, id) {
  if (req.method === 'PUT') { const b = await badan(req), nama = tulisan(b.nama, 80); if (!nama) throw new Galat(400, 'Enter your name.'); await q(env, 'UPDATE pembeli SET nama = ?, wa = ?, alamat = ? WHERE id = ?', nama, b.wa ? bacaWa(b.wa) : '', JSON.stringify(bacaAlamat(b.alamat)), id).run(); }
  const p = await q(env, 'SELECT * FROM pembeli WHERE id = ?', id).first(); if (!p) throw new Galat(401, 'Sign in first.');
  return json({ ...profil(p), pesanan: (await semua(env, 'SELECT id, kunci, status, total, dibuat, barang FROM pesanan WHERE pembeli = ? ORDER BY dibuat DESC LIMIT 50', id)).map(x => ({ ...x, barang: JSON.parse(x.barang) })) });
}
async function tautanReset(env, url, id) { const t = acakHex(24); await q(env, 'INSERT INTO rahasia (id, isi) VALUES (?1, ?2) ON CONFLICT (id) DO UPDATE SET isi = ?2', 'reset:' + id, `${await hash(t)}.${Date.now() + JAM}`).run(); return `${url.origin}/reset#${id}.${t}`; }
async function lupa(req, url, env, ctx) {
  const b = await badan(req), catat = await rem(req, env, 'lupa', 5, JAM), email = bacaEmail(b.email); await catat();
  if (!await bacaRahasia(env, 'resend')) throw new Galat(409, "We can't send reset emails yet. Message us on WhatsApp to reset your password.");
  const p = await q(env, 'SELECT id, nama FROM pembeli WHERE email = ?', email).first();
  if (p) ctx.waitUntil(tautanReset(env, url, p.id).then(t => kirimEmail(env, email, 'Reset your password', `Hi ${p.nama},\n\nOpen this link to set a new password. It works for 1 hour.\n\n${t}\n\nIgnore this email if you didn't ask for it.`)));
  return json({ ok: true }); // jawabannya sama walau emailnya tidak terdaftar
}
async function emailReset(env, b) {
  const id = tulisan(b.id, 20), r = await q(env, 'SELECT isi FROM rahasia WHERE id = ?', 'reset:' + id).first(), [h, habis] = (r ? r.isi : '').split('.');
  if (!sama(await hash(String(b.token || '')), h) || Number(habis) < Date.now()) throw new Galat(400, 'This link has expired. Request a new one.');
  return q(env, 'SELECT id, email FROM pembeli WHERE id = ?', id).first();
}
async function reset(req, env) {
  const b = await badan(req), catat = await rem(req, env, 'reset', 10, JAM); await catat(); const p = await emailReset(env, b); if (!p) throw new Galat(404, 'Akun tidak ditemukan.');
  if (!b.sandi) return json({ garam: await garam(env, p.email) });
  await env.DB.batch([q(env, 'UPDATE pembeli SET hash = ? WHERE id = ?', await olahan(b.sandi), p.id), q(env, 'DELETE FROM sesi WHERE siapa = ?', p.id), q(env, 'DELETE FROM rahasia WHERE id = ?', 'reset:' + p.id)]); return json({ ok: true });
}

/* ---------- Isi toko ---------- */
async function isiToko(env) {
  const t = await q(env, 'SELECT isi, versi FROM toko WHERE id = 1').first(); if (t) return { isi: JSON.parse(t.isi), versi: t.versi };
  return { isi: await (await env.ASSETS.fetch('https://aset/isi-awal.json')).json(), versi: 0 };
}
const kunciStok = (p, w, u) => `${p}|${w}|${u}`;
const stokToko = async env => Object.fromEntries((await semua(env, 'SELECT produk, warna, ukuran, n FROM stok')).map(s => [kunciStok(s.produk, s.warna, s.ukuran), s.n]));
function periksa(isi) {
  if (!isi || typeof isi !== 'object' || !tulisan(isi.nama, 60)) throw new Galat(400, 'Nama toko masih kosong.');
  for (const [l, apa] of [[isi.produk, 'Produk'], [isi.berita, 'Berita']]) {
    if (!Array.isArray(l) || l.length > 300) throw new Galat(400, `${apa} tidak terbaca atau lebih dari 300.`); const id = new Set();
    for (const x of l) { if (!x || !/^[a-z0-9-]{1,60}$/.test(x.id || '') || id.has(x.id)) throw new Galat(400, `${apa} punya alamat yang kosong atau kembar.`); id.add(x.id); if (!tulisan(x.nama || x.judul, 120)) throw new Galat(400, `Ada ${apa.toLowerCase()} yang belum diberi nama.`); }
  }
  for (const k of ['hero', 'bayar', 'ongkir', 'kontak']) if (!isi[k] || typeof isi[k] !== 'object') throw new Galat(400, 'Isi toko tidak lengkap.');
  const s = JSON.stringify(isi); if (s.length > BATAS_ISI) throw new Galat(413, 'Isi toko terlalu besar.'); return s;
}
async function simpanIsi(req, env, ctx) {
  const b = await badan(req, BATAS_ISI * 1.1), s = periksa(b.isi), lama = await q(env, 'SELECT isi FROM toko WHERE id = 1').first();
  const r = await q(env, 'INSERT INTO toko (id, isi, versi, diubah) VALUES (1, ?1, 1, ?2) ON CONFLICT (id) DO UPDATE SET isi = ?1, versi = versi + 1, diubah = ?2 WHERE versi = ?3 RETURNING versi', s, Date.now(), Number(b.versi) || 0).first();
  if (!r) throw new Galat(409, 'Toko baru saja diubah dari perangkat lain. Muat ulang halaman supaya perubahan itu tidak hilang.');
  if (lama) ctx.waitUntil(buangFoto(env, lama.isi, s).catch(e => console.error('buang foto', e.message)));
  return json({ versi: r.versi });
}
async function simpanStok(req, env) {
  const b = await badan(req, 60000), l = Array.isArray(b.stok) ? b.stok.slice(0, 500) : [];
  for (const s of l) {
    const v = [tulisan(s.produk, 60), tulisan(s.warna, 40), tulisan(s.ukuran, 20)], n = Math.min(99999, uang(s.n)), dari = uang(s.dari);
    // Ditolak kalau stoknya baru saja berubah karena ada pesanan masuk
    const r = await q(env, 'INSERT INTO stok (produk, warna, ukuran, n) VALUES (?1, ?2, ?3, ?4) ON CONFLICT DO UPDATE SET n = ?4 WHERE n = ?5 RETURNING n', ...v, n, dari).first();
    if (!r) throw new Galat(409, `Stok ${v.slice(1).filter(Boolean).join(' ') || 'barang ini'} baru saja berubah karena ada pesanan. Muat ulang lalu isi lagi.`);
  }
  return json({ stok: await stokToko(env) });
}

/* ---------- Kunci layanan: disimpan terenkripsi, tidak pernah dikirim kembali ke browser ---------- */
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), dari64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const aes = async env => crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', enc.encode('rahasia:' + env.KUNCI)), 'AES-GCM', false, ['encrypt', 'decrypt']);
async function simpanRahasia(env, id, d) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(env), enc.encode(JSON.stringify(d))); await q(env, 'INSERT INTO rahasia (id, isi) VALUES (?1, ?2) ON CONFLICT (id) DO UPDATE SET isi = ?2', id, `${b64(iv)}.${b64(c)}`).run(); }
async function bacaRahasia(env, id) {
  const r = await q(env, 'SELECT isi FROM rahasia WHERE id = ?', id).first(); if (!r) return null; const [iv, c] = r.isi.split('.');
  try { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: dari64(iv) }, await aes(env), dari64(c)))); } catch (e) { console.error('rahasia', id, 'tidak terbaca'); return null; }
}
const tanya = (alamat, o) => fetch(alamat, { ...o, signal: AbortSignal.timeout(8000) }).catch(() => null);
const tanyaMidtrans = (M, jalan, o = {}) => tanya(`https://${jalan.startsWith('/snap') ? 'app' : 'api'}${M.uji ? '.sandbox' : ''}.midtrans.com${jalan}`, { ...o, headers: { Authorization: 'Basic ' + btoa(M.kunci + ':'), Accept: 'application/json', 'Content-Type': 'application/json', ...o.headers } });
const KUNCI_LAYANAN = {
  cloudinary: async b => {
    const d = { cloud: tulisan(b.cloud, 60), key: tulisan(b.key, 40), secret: tulisan(b.secret, 80) }; if (!/^[\w-]+$/.test(d.cloud) || !/^\d{8,}$/.test(d.key) || !/^[\w-]{15,}$/.test(d.secret)) throw new Galat(400, 'Cloud name, API Key, atau API Secret belum benar.');
    return [d, await tanya(`https://api.cloudinary.com/v1_1/${d.cloud}/ping`, { headers: { Authorization: 'Basic ' + btoa(`${d.key}:${d.secret}`) } }), 'Cloudinary'];
  },
  ongkir: async b => {
    const d = { kunci: tulisan(b.kunci, 200) }; if (!/^[\w.-]{12,200}$/.test(d.kunci)) throw new Galat(400, 'Itu bukan API key api.co.id.');
    return [d, await tanya(APICOID + '/v1/locations/provinces', { headers: { 'x-api-co-id': d.kunci, Accept: 'application/json' } }), 'api.co.id']; // daftar provinsi tidak memotong jatah
  },
  midtrans: async b => { // mode asli atau percobaan dikenali dari server mana yang menerima kuncinya
    const kunci = tulisan(b.kunci, 120); if (!/^(SB-)?Mid-server-[\w-]{10,}$/.test(kunci)) throw new Galat(400, 'Itu bukan Server Key Midtrans. Awalannya Mid-server-.'); let r;
    for (const uji of [false, true]) { r = await tanyaMidtrans({ kunci, uji }, '/v2/cek-kunci/status'); if (r && String((await r.clone().json().catch(() => ({}))).status_code) === '404') return [{ kunci, uji }, new Response(), 'Midtrans']; }
    return [null, r && r.status < 500 ? new Response(null, { status: 401 }) : null, 'Midtrans'];
  },
  resend: async b => {
    const d = { kunci: tulisan(b.kunci, 200), dari: bacaEmail(b.dari) }; if (!/^re_[\w-]{10,}$/.test(d.kunci)) throw new Galat(400, 'Itu bukan API key Resend.');
    // Kunci yang hanya boleh mengirim menjawab 401 dengan nama restricted_api_key, dan itu kunci yang benar
    const r = await tanya('https://api.resend.com/domains', { headers: { Authorization: 'Bearer ' + d.kunci } }); return [d, r && r.status === 401 && (await r.clone().text()).includes('restricted') ? new Response() : r, 'Resend'];
  }
};
async function pasangKunci(req, env, id) {
  if (!Object.hasOwn(KUNCI_LAYANAN, id)) throw new Galat(404, 'Tidak ditemukan.'); const b = await badan(req);
  if (b.hapus) { await q(env, 'DELETE FROM rahasia WHERE id = ?', id).run(); return json(await keadaanKunci(env)); }
  const [d, r, nama] = await KUNCI_LAYANAN[id](b); if (!r || r.status >= 500) throw new Galat(502, `${nama} tidak menjawab. Coba lagi sebentar.`); if (!r.ok) throw new Galat(400, `${nama} menolak kunci itu. Periksa lagi.`);
  await simpanRahasia(env, id, d); return json(await keadaanKunci(env));
}
async function keadaanKunci(env) {
  const [c, o, r, m] = await Promise.all(['cloudinary', 'ongkir', 'resend', 'midtrans'].map(x => bacaRahasia(env, x))), n = async apa => ((await q(env, 'SELECT n FROM pakai WHERE apa = ?', apa).first()) || { n: 0 }).n;
  return { cloudinary: c ? c.cloud : '', ongkir: !!o, resend: r ? r.dari : '', midtrans: m ? m.uji ? 'uji' : 'asli' : '', cekOngkir: await n('ongkir:' + bulanIni()) };
}
const sha1 = s => hash(s, 'SHA-1');
async function tandaUnggah(req, env) {
  const c = await bacaRahasia(env, 'cloudinary'), b = await badan(req); if (!c) throw new Galat(409, 'Sambungkan Cloudinary dulu di Pengaturan.');
  const folder = `${FOLDER}/${['produk', 'slider', 'berita', 'video', 'galeri'].includes(b.jenis) ? b.jenis : 'toko'}`, timestamp = Math.floor(Date.now() / 1000);
  return json({ alamat: `https://api.cloudinary.com/v1_1/${c.cloud}/${b.jenis === 'video' ? 'video' : 'image'}/upload`, folder, timestamp, api_key: c.key, signature: await sha1(`folder=${folder}&timestamp=${timestamp}${c.secret}`) });
}
// Foto dan video yang tidak dipakai lagi di mana pun dihapus dari Cloudinary, hanya di folder toko ini
export const fotoDi = (s, cloud) => new Set([...s.matchAll(/https:\/\/res\.cloudinary\.com\/([\w-]+)\/(image|video)\/upload\/v\d+\/([\w/.-]+?)\.\w+(?=")/g)].filter(m => m[1] === cloud && m[3].startsWith(FOLDER + '/')).map(m => `${m[2]}:${m[3]}`));
async function buangFoto(env, lama, baru) {
  const c = await bacaRahasia(env, 'cloudinary'); if (!c) return; const ada = fotoDi(baru, c.cloud);
  for (const x of [...fotoDi(lama, c.cloud)].filter(x => !ada.has(x)).slice(0, 40)) {
    const [jenis, id] = x.split(':'), timestamp = Math.floor(Date.now() / 1000);
    await tanya(`https://api.cloudinary.com/v1_1/${c.cloud}/${jenis}/destroy`, { method: 'POST', body: new URLSearchParams({ public_id: id, timestamp, api_key: c.key, signature: await sha1(`public_id=${id}&timestamp=${timestamp}${c.secret}`) }) });
  }
}
async function kirimEmail(env, ke, judul, teks) {
  const r = await bacaRahasia(env, 'resend'); if (!r || !ke) return; const { isi: C } = await isiToko(env);
  const j = await tanya('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + r.kunci, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: `${C.nama.replace(/[<>",]/g, '')} <${r.dari}>`, to: [ke], subject: `${judul} | ${C.nama}`, text: `${teks}\n\n${C.nama}` }) });
  if (!j || !j.ok) console.error('email', j && j.status);
}

/* ---------- Notifikasi ke HP admin ----------
   Web Push tanpa isi: HP hanya dibangunkan, lalu publik/admin/sw.js mengambil isinya dari sini memakai sesi yang sudah masuk.
   Jadi data pembeli tidak pernah lewat server pihak lain. */
const LAYANAN_PUSH = /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[\w.-]+\.push\.apple\.com|[\w.-]+\.notify\.windows\.com)\//, ES = { name: 'ECDSA', namedCurve: 'P-256' };
const b64url = b => b64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), teks64 = o => b64url(enc.encode(JSON.stringify(o)));
async function kunciPush(env) {
  const a = await bacaRahasia(env, 'push'); if (a) return a; const k = await crypto.subtle.generateKey(ES, true, ['sign', 'verify']);
  await simpanRahasia(env, 'push', { rahasia: await crypto.subtle.exportKey('jwk', k.privateKey), umum: b64url(await crypto.subtle.exportKey('raw', k.publicKey)) }); return bacaRahasia(env, 'push');
}
async function beritahu(env) {
  const l = await semua(env, 'SELECT ujung FROM kabar'); if (!l.length) return 0; const k = await kunciPush(env), kunci = await crypto.subtle.importKey('jwk', k.rahasia, ES, false, ['sign']);
  return (await Promise.all(l.map(async ({ ujung }) => {
    const isi = `${teks64({ typ: 'JWT', alg: 'ES256' })}.${teks64({ aud: new URL(ujung).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'https://foreverandever.my.id' })}`, cap = b64url(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, kunci, enc.encode(isi)));
    const r = await tanya(ujung, { method: 'POST', headers: { TTL: '86400', Urgency: 'high', 'Content-Length': '0', Authorization: `vapid t=${isi}.${cap}, k=${k.umum}` } });
    if (r && [404, 410].includes(r.status)) await q(env, 'DELETE FROM kabar WHERE ujung = ?', ujung).run(); return r && r.ok;
  }))).filter(Boolean).length;
}
const kabari = (env, ctx) => ctx.waitUntil(beritahu(env).catch(e => console.error('push', e.message)));
async function pasangPush(req, env) {
  const ujung = String((await badan(req)).ujung || ''); if (req.method === 'DELETE') { await q(env, 'DELETE FROM kabar WHERE ujung = ?', ujung).run(); return json({ ok: true }); }
  if (!LAYANAN_PUSH.test(ujung) || ujung.length > 1000) throw new Galat(400, 'Browser ini belum mendukung notifikasi. Coba lewat Chrome.');
  await env.DB.batch([q(env, 'INSERT INTO kabar (ujung, dibuat) VALUES (?1, ?2) ON CONFLICT (ujung) DO UPDATE SET dibuat = ?2', ujung, Date.now()), q(env, 'DELETE FROM kabar WHERE ujung NOT IN (SELECT ujung FROM kabar ORDER BY dibuat DESC LIMIT 10)')]); return json({ terkirim: await beritahu(env) });
}

/* ---------- Ongkir dari api.co.id ----------
   Tarif alamat dan berat yang sama disimpan sehari. Kalau layanannya gangguan dipakai tarif lama, lalu ongkir rata dari admin. */
const APICOID = 'https://use.api.co.id/courier', BERAT = 250;
const KURIR = { jne: 'JNE', jnt: 'J&T Express', jntcargo: 'J&T Cargo', sicepat: 'SiCepat', anteraja: 'AnterAja', ninja: 'Ninja Xpress', idexpress: 'ID Express', lion: 'Lion Parcel', sap: 'SAP Express', paxel: 'Paxel' };
const kenali = n => { const s = String(n || '').toLowerCase().replace(/[^a-z]/g, ''); return /^jn?t/.test(s) ? (s.includes('cargo') ? 'jntcargo' : 'jnt') : s.startsWith('idx') ? 'idexpress' : Object.keys(KURIR).find(k => s.startsWith(k)) || ''; };
const bulanIni = () => new Date(Date.now() + 7 * JAM).toISOString().slice(0, 7), kodeKec = v => { const s = String(v || '').replace(/\D/g, ''); return s.length === 6 ? s : ''; };
let WILAYAH = null;
async function namaWilayah(env, kode) {
  if (!WILAYAH) WILAYAH = await (await env.ASSETS.fetch('https://aset/wilayah.json')).json(); const cari = (l, id) => ((l || []).find(x => x[0].replace(/\D/g, '') === id) || [])[1], p = kode.slice(0, 2), t = kode.slice(0, 4);
  const kec = cari(WILAYAH.districts[`${p}.${t.slice(2)}`], kode); return kec ? `Kec. ${kec}, ${cari(WILAYAH.regencies[p], t)}, ${cari(WILAYAH.provinces[''], p)}` : '';
}
async function mintaTarif(env, asal, tujuan, gram) {
  const r = await bacaRahasia(env, 'ongkir'); if (!r) throw new Error('kunci belum dipasang');
  const j = await fetch(`${APICOID}/v2/rates?origin_district_code=${asal}&destination_district_code=${tujuan}&weight=${gram / 1000}`, { headers: { 'x-api-co-id': r.kunci, Accept: 'application/json' }, signal: AbortSignal.timeout(8000) }), d = await j.json().catch(() => ({}));
  if (!j.ok || d.is_success === false) throw new Error(`api.co.id ${j.status}`); await q(env, 'INSERT INTO pakai (apa, n) VALUES (?, 1) ON CONFLICT (apa) DO UPDATE SET n = n + 1', 'ongkir:' + bulanIni()).run();
  // normal_price adalah tarif resmi kurir, price bisa berupa harga potongan mitra
  return ((d.data && d.data.rates) || []).map(x => ({ kurir: kenali(x.courier_name || x.courier_code), layanan: tulisan(x.service_code || x.service_name, 20), lama: String(x.etd || '').match(/\d+/g)?.slice(0, 2).join('-') || '', harga: uang(x.normal_price) || uang(x.price) })).filter(x => x.kurir && x.layanan && x.harga);
}
async function daftarTarif(req, env, C, barang, tujuan) {
  const O = C.ongkir, asal = kodeKec(O.asal), kini = Date.now(), pilih = Array.isArray(O.kurir) && O.kurir.length ? O.kurir : Object.keys(KURIR).filter(k => k !== 'jntcargo'), rata = uang(O.rata); let l = [];
  if (asal && await bacaRahasia(env, 'ongkir')) {
    const gram = Math.min(50000, Math.max(1, Math.ceil(barang.reduce((a, x) => a + x.berat * x.jumlah, 0) / 100)) * 100), id = `${asal}.${tujuan}.${gram}`, ada = await q(env, 'SELECT isi, dibuat FROM tarif WHERE id = ?', id).first();
    if (ada && kini - ada.dibuat < HARI) l = JSON.parse(ada.isi);
    else {
      const catat = await rem(req, env, 'ongkir', 30, JAM); await catat();
      try { l = await mintaTarif(env, asal, tujuan, gram); if (!l.length) throw new Error('tidak ada kurir'); await q(env, 'INSERT INTO tarif (id, isi, dibuat) VALUES (?1, ?2, ?3) ON CONFLICT (id) DO UPDATE SET isi = ?2, dibuat = ?3', id, JSON.stringify(l), kini).run(); }
      catch (e) { console.error('ongkir', e.message); l = ada ? JSON.parse(ada.isi) : []; }
    }
  }
  const t = l.filter(x => pilih.includes(x.kurir)).map(x => ({ id: `${x.kurir}.${x.layanan}`, nama: `${KURIR[x.kurir]} ${x.layanan}`, lama: x.lama, harga: x.harga })).sort((a, b) => a.harga - b.harga);
  return t.length ? t : rata ? [{ id: 'rata', nama: 'Regular', lama: '', harga: rata }] : [];
}

/* ---------- Pesanan ----------
   Pembayarannya QRIS statis atau transfer. Pembeli mengirim bukti, admin mencocokkannya dengan uang masuk. */
// Harga, berat, dan aturan DP selalu dibaca dari isi toko, bukan dari kiriman pembeli
function bacaBarang(b, C) {
  if (!Array.isArray(b.barang) || !b.barang.length || b.barang.length > 40) throw new Galat(400, 'Your cart is empty.');
  return b.barang.map(x => {
    const p = C.produk.find(p => p.id === (x && x.id) && !p.sembunyi), n = Number(x && x.jumlah); if (!p || p.habis) throw new Galat(409, `${p ? p.nama : 'One of your items'} is no longer available. Remove it from your cart.`);
    const warna = (p.warna || []).length ? tulisan(x.warna, 40) : '', ukuran = (p.ukuran || []).length ? tulisan(x.ukuran, 20) : '';
    if (((p.warna || []).length && !p.warna.some(w => w.nama === warna)) || ((p.ukuran || []).length && !p.ukuran.includes(ukuran))) throw new Galat(409, `The options for ${p.nama} have changed. Choose the color and size again.`);
    if (!Number.isInteger(n) || n < 1 || n > 99) throw new Galat(400, "That quantity isn't right."); if (!uang(p.harga)) throw new Galat(409, `${p.nama} doesn't have a price yet.`);
    const nama = [...new Set(Array.isArray(x.tambahan) ? x.tambahan : [])], tambahan = (p.tambahan || []).filter(t => nama.includes(t.nama)); if (tambahan.length !== nama.length) throw new Galat(409, `The add-ons for ${p.nama} have changed. Choose them again.`);
    return { id: p.id, nama: p.nama, warna, ukuran, tambahan: tambahan.map(t => t.nama), jumlah: n, harga: uang(p.harga) + tambahan.reduce((a, t) => a + uang(t.harga), 0), berat: uang(p.berat) || BERAT, po: !!p.po, dpMode: p.dpMode || '', dpNilai: uang(p.dpNilai) };
  });
}
export function hitungDp(barang, B, total) {
  let n = 0;
  for (const x of barang) { const mode = x.dpMode || B.dpMode || '', nilai = x.dpMode ? x.dpNilai : uang(B.dpNilai); if (!['persen', 'nominal'].includes(mode) || !nilai) return 0; n += Math.min(x.harga, mode === 'persen' ? Math.ceil(x.harga * nilai / 100) : nilai) * x.jumlah; }
  return n > 0 && n < total ? n : 0;
}
async function bacaVoucher(req, env, kode, barang, subtotal) {
  kode = tulisan(kode, 40).toUpperCase(); if (!kode) return { kode: null, diskon: 0 }; const catat = await rem(req, env, 'voucher', 20, JAM / 6), v = await q(env, 'SELECT * FROM voucher WHERE kode = ?', kode).first();
  if (!v || (v.habis && v.habis < Date.now())) { await catat(); throw new Galat(404, "That voucher code doesn't exist or has expired."); } if (!v.kuota) throw new Galat(409, 'This voucher has been fully used.');
  if (barang.reduce((a, x) => a + x.jumlah, 0) < v.min_jumlah) throw new Galat(409, `This voucher needs at least ${v.min_jumlah} items.`); if (subtotal < v.min_belanja) throw new Galat(409, `This voucher needs a minimum spend of IDR ${v.min_belanja.toLocaleString('id-ID')}.`);
  return { kode, diskon: Math.min(subtotal, v.tipe === 'persen' ? Math.floor(subtotal * v.nilai / 100) : v.nilai) };
}
const jumlahkan = l => l.reduce((a, x) => a + x.harga * x.jumlah, 0);
async function hitung(req, env) { // ringkasan untuk halaman data pembeli: ongkir, voucher, dan DP sekaligus
  const b = await badan(req), { isi: C } = await isiToko(env), barang = bacaBarang(b, C), subtotal = jumlahkan(barang), tujuan = kodeKec(b.tujuan); let v = { kode: null, diskon: 0 }, galatVoucher = '';
  try { v = await bacaVoucher(req, env, b.voucher, barang, subtotal); } catch (e) { if (!(e instanceof Galat)) throw e; galatVoucher = e.message; }
  const layanan = tujuan ? await daftarTarif(req, env, C, barang, tujuan) : [], pilih = layanan.find(x => x.id === b.layanan) || null, total = subtotal - v.diskon + (pilih ? pilih.harga : 0);
  return json({ subtotal, diskon: v.diskon, voucher: v.kode, galatVoucher, layanan, ongkir: pilih && pilih.harga, total, dp: hitungDp(barang, C.bayar, total), otomatis: !!await bacaRahasia(env, 'midtrans') });
}
const geserStok = (env, barang, arah) => barang.filter(x => !x.po).map(x => q(env, 'UPDATE stok SET n = n + ? WHERE produk = ? AND warna = ? AND ukuran = ?', arah * x.jumlah, x.id, x.warna, x.ukuran));
const geserVoucher = (env, kode, arah) => kode ? [q(env, 'UPDATE voucher SET kuota = kuota + ? WHERE kode = ?', arah, kode)] : [];
async function cekStok(env, barang) {
  const S = await stokToko(env), butuh = {}; for (const x of barang) if (!x.po) { const k = kunciStok(x.id, x.warna, x.ukuran); butuh[k] = (butuh[k] || 0) + x.jumlah; if ((S[k] || 0) < butuh[k]) throw new Galat(409, `Only ${S[k] || 0} left of ${[x.nama, x.warna, x.ukuran].filter(Boolean).join(' ')}.`); }
}
const adaBayar = B => !!(B.qris || (B.rekening || []).some(r => r && r.nomor));
// Yang harus dibayar sekarang: DP atau lunas di tahap pertama, lalu sisanya
export const tagihan = p => p.dibayar ? p.total - p.dibayar : p.dp ? p.dp + p.unik : p.total;
const ringkas = p => ({ id: p.id, status: p.status, nama: p.nama, wa: p.wa, email: p.email, alamat: p.alamat, barang: JSON.parse(p.barang).map(({ berat, dpMode, dpNilai, ...x }) => x), subtotal: p.subtotal, diskon: p.diskon, voucher: p.voucher, ongkir: p.ongkir, kurir: p.kurir, unik: p.unik, total: p.total, dp: p.dp, dibayar: p.dibayar, tagihan: tagihan(p), resi: p.resi, alasan: p.alasan, dibuat: p.dibuat });
async function buatPesanan(req, env, ctx, url) {
  const b = await badan(req), { isi: C } = await isiToko(env), kini = Date.now(); if (!C.buka) throw new Galat(409, 'The shop is closed right now.'); const M = await bacaRahasia(env, 'midtrans'); if (!M && !adaBayar(C.bayar)) throw new Galat(409, "Payment isn't set up yet. Message us on WhatsApp.");
  const nama = tulisan(b.nama, 80), jalan = tulisan(b.alamat, 400), pos = tulisan(b.pos, 5).replace(/\D/g, ''), tujuan = kodeKec(b.tujuan); if (!nama || !jalan) throw new Galat(400, 'Enter your name and address.');
  const wa = bacaWa(b.wa), email = bacaEmail(b.email), daerah = tujuan && await namaWilayah(env, tujuan); if (!daerah) throw new Galat(400, 'Choose your district.');
  const barang = bacaBarang(b, C), catat = await rem(req, env, 'pesan', 12, JAM); await cekStok(env, barang);
  const subtotal = jumlahkan(barang), v = await bacaVoucher(req, env, b.voucher, barang, subtotal), t = (await daftarTarif(req, env, C, barang, tujuan)).find(x => x.id === b.layanan); if (!t) throw new Galat(409, 'The shipping options have changed. Choose shipping again.');
  const dasar = subtotal - v.diskon + t.harga, dp = b.dp ? hitungDp(barang, C.bayar, dasar) : 0; if (b.dp && !dp) throw new Galat(409, "This order can't be paid with a deposit. Choose full payment.");
  // Jumlah transfer pesanan yang belum lunas dibuat berbeda supaya mudah dicocokkan dengan uang masuk
  const bayar = dp || dasar, pakai = new Set((await semua(env, "SELECT CASE WHEN dp > 0 THEN dp + unik ELSE total END AS n FROM pesanan WHERE status IN ('baru', 'cek') AND dibayar = 0")).map(x => x.n)); let unik = 1 + acak(499); for (let i = 0; i < 998 && pakai.has(bayar + unik); i++) unik = unik % 999 + 1; if (M) unik = 0;
  const hari = new Date(kini + 7 * JAM).toISOString().slice(2, 10).replace(/-/g, ''), p = { id: `FE-${hari}-${Array.from({ length: 6 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[acak(31)]).join('')}`, kunci: acakHex(16) };
  const isi = [p.id, p.kunci, await sesi(req, env, 'pembeli'), nama, wa, email, `${jalan}\n${daerah}${pos ? ' ' + pos : ''}`, tulisan(b.catatan, 300), JSON.stringify(barang), subtotal, v.diskon, v.kode, t.harga, t.nama, unik, dasar + unik, dp, kini, kini];
  try { await env.DB.batch([...geserStok(env, barang, -1), ...geserVoucher(env, v.kode, -1), q(env, `INSERT INTO pesanan (id, kunci, pembeli, nama, wa, email, alamat, catatan, barang, subtotal, diskon, voucher, ongkir, kurir, unik, total, dp, dibuat, diubah, status) VALUES (${isi.map(() => '?').join(', ')}, 'baru')`, ...isi)]); }
  catch (e) { if (/CHECK/i.test(e.message)) throw new Galat(409, 'An item or your voucher just ran out. Check your cart again.'); throw e; }
  await catat(); kabari(env, ctx); ctx.waitUntil(kirimEmail(env, email, `Order ${p.id}`, `Hi ${nama},\n\nWe've received your order. Pay IDR ${(bayar + unik).toLocaleString('id-ID')} ${M ? '' : 'and upload your receipt '}here:\n${url.origin}/order/${p.id}#${p.kunci}\n\nThe order is cancelled automatically if it isn't paid within 24 hours.`));
  return json(p, 201);
}
async function pesananPembeli(url, env) { const p = await q(env, 'SELECT * FROM pesanan WHERE id = ?', url.searchParams.get('id') || '').first(); if (!p || !sama(p.kunci, url.searchParams.get('kunci'))) throw new Galat(404, 'Pesanan itu tidak ditemukan.'); return p; }
/* ---------- Midtrans, hanya dipakai kalau Server Key-nya sudah diisi di admin ---------- */
async function bayarMidtrans(url, env) {
  const p = await pesananPembeli(url, env), M = await bacaRahasia(env, 'midtrans'), kini = Date.now(); if (!M) throw new Galat(409, 'Online payment is off right now. Reload this page.');
  if (await cekMidtrans(env, p)) throw new Galat(409, "We've already received your payment. Reload this page."); if (!['baru', 'dp'].includes(p.status)) throw new Galat(409, "This order isn't waiting for payment.");
  const lama = await semua(env, 'SELECT * FROM midtrans WHERE pesanan = ?', p.id), jumlah = tagihan(p), hidup = lama.find(m => m.status === 'tunggu' && m.jumlah === jumlah && m.uji === Number(M.uji) && m.habis > kini); if (hidup) return json({ tautan: hidup.tautan });
  // Pembayaran ditutup sebelum pesanannya dibatalkan otomatis, yaitu 24 jam setelah perubahan terakhir
  const habis = p.status === 'baru' ? p.diubah + HARI : kini + HARI, menit = Math.floor((habis - kini) / 6e4) - 5; if (menit < 15) throw new Galat(409, 'The time to pay for this order is almost up. Place a new order.');
  const id = `${p.id}-${lama.length + 1}`, r = await tanyaMidtrans(M, '/snap/v1/transactions', { method: 'POST', headers: { 'X-Override-Notification': url.origin + '/api/midtrans/kabar' }, body: JSON.stringify({
    transaction_details: { order_id: id, gross_amount: jumlah }, item_details: [{ id: p.id, price: jumlah, quantity: 1, name: `${p.dibayar ? 'Balance' : p.dp ? 'Deposit' : 'Order'} ${p.id}` }], customer_details: { first_name: p.nama, email: p.email, phone: '+' + p.wa },
    expiry: { start_time: new Date(kini + 7 * JAM).toISOString().slice(0, 19).replace('T', ' ') + ' +0700', unit: 'minute', duration: menit }, callbacks: { finish: `${url.origin}/order/${p.id}#${p.kunci}` } }) });
  const d = r ? await r.json().catch(() => ({})) : {}; if (!d.redirect_url) { console.error('midtrans', r && r.status, JSON.stringify(d.error_messages || '')); throw new Galat(502, "Midtrans isn't responding. Try again in a moment."); }
  await q(env, "INSERT INTO midtrans (id, pesanan, jumlah, uji, tautan, habis, status) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'tunggu') ON CONFLICT (id) DO UPDATE SET tautan = ?5", id, p.id, jumlah, Number(M.uji), d.redirect_url, kini + menit * 6e4).run(); return json({ tautan: d.redirect_url });
}
async function catatMidtrans(env, m, d) { // true kalau uangnya masuk. Satu transaksi hanya dicatat sekali walau kabarnya datang berkali-kali
  const t = d.transaction_status; if (d.order_id !== m.id) return false;
  if (!(t === 'settlement' || (t === 'capture' && (d.fraud_status || 'accept') === 'accept')) || Math.round(Number(d.gross_amount)) !== m.jumlah) { if (['expire', 'cancel'].includes(t)) await q(env, "UPDATE midtrans SET status = 'gagal' WHERE id = ? AND status = 'tunggu'", m.id).run(); return false; }
  await env.DB.batch([q(env, `UPDATE pesanan SET dibayar = dibayar + ?1, diubah = ?2,
      alasan = CASE WHEN status IN ('baru', 'cek', 'dp') THEN '' ELSE 'Ada pembayaran Midtrans yang masuk setelah pesanan ini ' || CASE status WHEN 'batal' THEN 'batal.' ELSE 'lunas.' END END,
      status = CASE WHEN status NOT IN ('baru', 'cek', 'dp') THEN status WHEN dibayar + ?1 >= total THEN 'lunas' ELSE 'dp' END
    WHERE id = ?3 AND EXISTS (SELECT 1 FROM midtrans WHERE id = ?4 AND status <> 'lunas')`, m.jumlah, Date.now(), m.pesanan, m.id), q(env, "UPDATE midtrans SET status = 'lunas' WHERE id = ?", m.id)]); if (m.status !== 'lunas') await beritahu(env).catch(e => console.error('push', e.message)); return true;
}
async function cekMidtrans(env, p) { // tanya langsung, supaya pembayaran tetap tercatat walau kabar dari Midtrans tidak sampai
  const M = await bacaRahasia(env, 'midtrans'); if (!M) return false; let masuk = false;
  for (const m of await semua(env, "SELECT * FROM midtrans WHERE pesanan = ? AND status = 'tunggu' AND uji = ?", p.id, Number(M.uji))) { const r = await tanyaMidtrans(M, `/v2/${m.id}/status`); if (r && await catatMidtrans(env, m, await r.json().catch(() => ({})))) masuk = true; } return masuk;
}
async function kabarMidtrans(req, env, ctx, url) {
  const b = await badan(req), M = await bacaRahasia(env, 'midtrans'); if (!M || !sama(await hash(`${b.order_id}${b.status_code}${b.gross_amount}${M.kunci}`, 'SHA-512'), String(b.signature_key || ''))) throw new Galat(403, 'Tanda tangan tidak cocok.');
  const m = await q(env, 'SELECT * FROM midtrans WHERE id = ?', String(b.order_id)).first(); if (!m) return json({ ok: true }); // notifikasi percobaan dari dasbor Midtrans
  const r = await tanyaMidtrans(M, `/v2/${m.id}/status`), d = r && await r.json().catch(() => null); if (!d || !d.transaction_status) throw new Galat(502, 'Status belum bisa dicek.'); // Midtrans akan mengirim ulang
  if (await catatMidtrans(env, m, d) && m.status !== 'lunas') { const p = await q(env, 'SELECT * FROM pesanan WHERE id = ?', m.pesanan).first(); if (p && ['dp', 'lunas'].includes(p.status)) { const [judul, teks] = KABAR[p.status](p); ctx.waitUntil(kirimEmail(env, p.email, judul, `Hi ${p.nama},\n\n${teks}\n\n${url.origin}/order/${p.id}#${p.kunci}`)); } } return json({ ok: true });
}
const jenisFoto = b => b[0] === 0xff && b[1] === 0xd8 ? 'image/jpeg' : b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e ? 'image/png' : String.fromCharCode(...b.subarray(0, 4)) === 'RIFF' && String.fromCharCode(...b.subarray(8, 12)) === 'WEBP' ? 'image/webp' : '';
async function kirimBukti(req, url, env, ctx) {
  const p = await pesananPembeli(url, env); if (!['baru', 'cek', 'dp'].includes(p.status)) throw new Galat(409, "This order isn't waiting for payment.");
  if (Number(req.headers.get('Content-Length') || 0) > BATAS_BUKTI) throw new Galat(413, 'That photo is too large.'); const b = new Uint8Array(await req.arrayBuffer()); if (b.length > BATAS_BUKTI) throw new Galat(413, 'That photo is too large.');
  const tipe = jenisFoto(b), kini = Date.now(); if (!tipe) throw new Galat(400, 'The receipt must be a JPG, PNG or WebP photo.'); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
  await env.DB.batch([q(env, 'INSERT INTO bukti (id, tahap, tipe, isi, dibuat) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT (id, tahap) DO UPDATE SET tipe = ?3, isi = ?4, dibuat = ?5', p.id, p.dibayar ? 2 : 1, tipe, btoa(s), kini), q(env, "UPDATE pesanan SET status = 'cek', alasan = '', diubah = ? WHERE id = ? AND status IN ('baru', 'cek', 'dp')", kini, p.id)]); kabari(env, ctx);
  return json(ringkas(await pesananPembeli(url, env)));
}
// Lacak memakai nomor pesanan saja, jadi nama disamarkan dan alamat tidak ikut
async function lacak(req, url, env) {
  const catat = await rem(req, env, 'lacak', 40, JAM / 4); await catat(); const p = await q(env, 'SELECT id, status, nama, barang, kurir, resi, dp, dibayar, total, dibuat FROM pesanan WHERE id = ?', tulisan(url.searchParams.get('id'), 30).toUpperCase()).first(); if (!p) throw new Galat(404, "We can't find that order number.");
  const { isi: C } = await isiToko(env), barang = JSON.parse(p.barang);
  return json({ id: p.id, status: p.status, nama: p.nama.split(/\s+/).map(x => x[0] + '***').join(' '), kurir: p.kurir, resi: p.resi, dibayar: p.dibayar > 0, dibuat: p.dibuat, barang: barang.map(x => ({ nama: x.nama, warna: x.warna, ukuran: x.ukuran, jumlah: x.jumlah, po: x.po })), kabar: C.produk.filter(x => barang.some(y => y.id === x.id && y.po)).flatMap(x => (x.kabar || []).map(k => ({ ...k, nama: x.nama }))) });
}

/* ---------- Admin ---------- */
async function masukAdmin(req, env) {
  const b = await badan(req), catat = await rem(req, env, 'admin', 10, JAM / 4), s = await q(env, 'SELECT hash FROM sandi WHERE id = 1').first();
  if (!sama(await olahan(b.sandi), s && s.hash)) { await catat(); throw new Galat(401, 'Kata sandi salah.'); } return json({ ok: true }, 200, await bukaSesi(env, 'kelola', 'admin'));
}
async function sandiAdmin(req, env) { // pertama kali memakai kode awal, sesudahnya kata sandi lama
  const b = await badan(req), catat = await rem(req, env, 'admin', 10, JAM / 4), s = await q(env, 'SELECT hash FROM sandi WHERE id = 1').first();
  if (!(s ? await sesi(req, env, 'kelola') && sama(await olahan(b.lama), s.hash) : sama(b.awal, env.AWAL))) { await catat(); throw new Galat(401, s ? 'Kata sandi lama salah.' : 'Kode awal salah.'); }
  await env.DB.batch([q(env, 'INSERT INTO sandi (id, hash) VALUES (1, ?1) ON CONFLICT (id) DO UPDATE SET hash = ?1', await olahan(b.sandi)), q(env, "DELETE FROM sesi WHERE siapa = 'admin'")]); return json({ ok: true }, 200, await bukaSesi(env, 'kelola', 'admin'));
}
async function daftarPesanan(env) {
  const [o, l, b, r] = await Promise.all([semua(env, "SELECT pesanan FROM midtrans WHERE status = 'lunas'"), semua(env, 'SELECT * FROM pesanan ORDER BY dibuat DESC LIMIT 500'), semua(env, 'SELECT id, tahap FROM bukti'), q(env, "SELECT COUNT(*) AS n, COALESCE(SUM(dibayar), 0) AS total, COALESCE(SUM(CASE WHEN strftime('%Y-%m', dibuat / 1000, 'unixepoch', '+7 hours') = ? THEN dibayar END), 0) AS bulan FROM pesanan WHERE dibayar > 0 AND status <> 'batal'", bulanIni()).first()]);
  return json({ ringkas: r, pesanan: l.map(({ kunci, pembeli, ...p }) => ({ ...ringkas(p), catatan: p.catatan, kunci, online: o.some(x => x.pesanan === p.id), buktiDihapus: !!p.bukti_dihapus, bukti: b.filter(x => x.id === p.id).map(x => x.tahap) })) });
}
const KABAR = { dp: p => ['Deposit received', `We've received the deposit for order ${p.id}. The balance left to pay is IDR ${(p.total - p.dibayar).toLocaleString('id-ID')}.`], lunas: p => ['Payment received', `We've received your payment for order ${p.id}. We're getting it ready.`], kirim: p => ['Order shipped', `Order ${p.id} has shipped with ${p.kurir}. Tracking number: ${p.resi}`], batal: p => ['Order cancelled', `Order ${p.id} was cancelled.${p.alasan ? ' ' + p.alasan : ''}`], tolak: p => ['Receipt not accepted', `We couldn't accept the receipt for order ${p.id}.${p.alasan ? ' ' + p.alasan : ''} Upload it again from your order page.`] };
async function batalkan(env, p, alasan) { // stok dan voucher dikembalikan sekali saja, oleh yang berhasil mengubah statusnya
  if (!await q(env, "UPDATE pesanan SET status = 'batal', alasan = ?, diubah = ? WHERE id = ? AND status = ? RETURNING id", alasan, Date.now(), p.id, p.status).first()) return false;
  const l = [...geserStok(env, JSON.parse(p.barang), 1), ...geserVoucher(env, p.voucher, 1)]; if (l.length) await env.DB.batch(l); return true;
}
async function ubahPesanan(req, env, ctx, url) {
  const b = await badan(req), p = await q(env, 'SELECT * FROM pesanan WHERE id = ?', String(b.id || '')).first(), kini = Date.now(), alasan = tulisan(b.alasan, 200); if (!p) throw new Galat(404, 'Pesanan itu tidak ditemukan.');
  const ganti = async (dari, ke, set = '', ...isi) => { if (!dari.includes(p.status) || !await q(env, `UPDATE pesanan SET status = ?, diubah = ?${set} WHERE id = ? AND status = ? RETURNING id`, ke, kini, ...isi, p.id, p.status).first()) throw new Galat(409, 'Status pesanan ini sudah berubah. Muat ulang dulu.'); };
  let kabar = '';
  if (b.aksi === 'terima') { const dibayar = p.dibayar + tagihan(p), ke = dibayar < p.total ? 'dp' : 'lunas'; await ganti(['baru', 'cek', 'dp'], ke, ", alasan = '', dibayar = ?", dibayar); kabar = ke; }
  else if (b.aksi === 'tolak') { await ganti(['cek'], p.dibayar ? 'dp' : 'baru', ', alasan = ?', alasan || "We couldn't match your receipt to a payment."); kabar = 'tolak'; } // pembeli mendapat 24 jam lagi
  else if (b.aksi === 'kirim') { const resi = tulisan(b.resi, 60), kurir = tulisan(b.kurir, 60) || p.kurir; if (!resi) throw new Galat(400, 'Nomor resi belum diisi.'); await ganti(['lunas', 'kirim'], 'kirim', ', resi = ?, kurir = ?', resi, kurir); kabar = 'kirim'; }
  else if (b.aksi === 'selesai') await ganti(['kirim'], 'selesai');
  else if (b.aksi === 'batal') { if (!['baru', 'cek', 'dp', 'lunas'].includes(p.status) || !await batalkan(env, p, alasan)) throw new Galat(409, 'Status pesanan ini sudah berubah. Muat ulang dulu.'); kabar = 'batal'; }
  else if (b.aksi === 'pulihkan') { // pembeli sudah membayar tapi pesanannya terlanjur batal
    const ke = p.dibayar >= p.total ? 'lunas' : p.dibayar ? 'dp' : 'cek'; await ganti(['batal'], ke, ", alasan = ''"); const l = [...geserStok(env, JSON.parse(p.barang), -1), ...geserVoucher(env, p.voucher, -1)];
    try { if (l.length) await env.DB.batch(l); } catch (e) { await q(env, "UPDATE pesanan SET status = 'batal', alasan = ? WHERE id = ?", p.alasan, p.id).run(); throw new Galat(409, 'Stok atau kuota vouchernya sudah tidak cukup untuk memulihkan pesanan ini.'); }
  } else if (b.aksi === 'hapus') {
    if (await cekMidtrans(env, p)) throw new Galat(409, 'Pembayaran pesanan ini baru saja masuk. Muat ulang dulu.');
    if (!await q(env, 'DELETE FROM pesanan WHERE id = ? AND status = ? RETURNING id', p.id, p.status).first()) throw new Galat(409, 'Status pesanan ini sudah berubah. Muat ulang dulu.');
    await env.DB.batch([q(env, 'DELETE FROM bukti WHERE id = ?', p.id), q(env, 'DELETE FROM midtrans WHERE pesanan = ?', p.id), ...(b.stok && p.status !== 'batal' ? [...geserStok(env, JSON.parse(p.barang), 1), ...geserVoucher(env, p.voucher, 1)] : [])]); // pesanan batal stoknya sudah kembali
    return daftarPesanan(env);
  } else throw new Galat(400, 'Aksi tidak dikenal.');
  const baru = await q(env, 'SELECT * FROM pesanan WHERE id = ?', p.id).first(); if (kabar) { const [judul, teks] = KABAR[kabar](baru); ctx.waitUntil(kirimEmail(env, p.email, judul, `Hi ${p.nama},\n\n${teks}\n\n${url.origin}/order/${p.id}#${p.kunci}`)); }
  return daftarPesanan(env);
}
async function lihatBukti(url, env) {
  const f = await q(env, 'SELECT tipe, isi FROM bukti WHERE id = ? AND tahap = ?', url.searchParams.get('id') || '', Number(url.searchParams.get('tahap')) || 1).first(); if (!f) throw new Galat(404, 'Bukti bayar tidak ditemukan.');
  return new Response(dari64(f.isi), { headers: { 'Content-Type': f.tipe, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } });
}
async function aturVoucher(req, env) {
  if (req.method !== 'GET') {
    const b = await badan(req), kode = tulisan(b.kode, 40).toUpperCase(); if (!/^[A-Z0-9_-]{3,40}$/.test(kode)) throw new Galat(400, 'Kode voucher memakai 3 sampai 40 huruf atau angka, tanpa spasi.');
    if (req.method === 'DELETE') await q(env, 'DELETE FROM voucher WHERE kode = ?', kode).run();
    else {
      const tipe = b.tipe === 'nominal' ? 'nominal' : 'persen', nilai = uang(b.nilai); if (!nilai || (tipe === 'persen' && nilai > 100)) throw new Galat(400, 'Nilai potongannya belum benar.');
      await q(env, 'INSERT INTO voucher (kode, tipe, nilai, kuota, min_jumlah, min_belanja, habis) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7) ON CONFLICT (kode) DO UPDATE SET tipe = ?2, nilai = ?3, kuota = ?4, min_jumlah = ?5, min_belanja = ?6, habis = ?7', kode, tipe, nilai, uang(b.kuota), uang(b.min_jumlah), uang(b.min_belanja), uang(b.habis)).run();
    }
  }
  return json({ voucher: await semua(env, 'SELECT * FROM voucher ORDER BY kode') });
}
async function daftarPembeli(env) {
  return json({ akun: await semua(env, 'SELECT p.id, p.nama, p.email, p.wa, p.dibuat, COUNT(o.id) AS pesanan, COALESCE(SUM(o.dibayar), 0) AS belanja FROM pembeli p LEFT JOIN pesanan o ON o.pembeli = p.id AND o.status <> \'batal\' GROUP BY p.id ORDER BY p.dibuat DESC LIMIT 1000'), tamu: await semua(env, "SELECT MAX(nama) AS nama, MAX(email) AS email, wa, COUNT(*) AS pesanan, SUM(dibayar) AS belanja, MAX(dibuat) AS dibuat FROM pesanan WHERE pembeli IS NULL AND status <> 'batal' GROUP BY wa ORDER BY dibuat DESC LIMIT 1000") });
}

/* ---------- Jadwal tiap jam ---------- */
export async function bersihkan(env, kini = Date.now()) {
  for (const p of await semua(env, "SELECT * FROM pesanan WHERE status = 'baru' AND dibayar = 0 AND diubah < ? LIMIT 100", kini - HARI)) if (!await cekMidtrans(env, p)) await batalkan(env, p, 'Not paid within 24 hours.');
  const { isi: C } = await isiToko(env), umur = Math.max(7, uang(C.simpanBukti) || 90) * HARI, lama = "SELECT id FROM pesanan WHERE status IN ('selesai', 'batal') AND diubah < ?";
  await env.DB.batch([
    q(env, `UPDATE pesanan SET bukti_dihapus = 1 WHERE id IN (${lama}) AND id IN (SELECT id FROM bukti)`, kini - umur), q(env, `DELETE FROM bukti WHERE id IN (${lama})`, kini - umur),
    q(env, 'DELETE FROM sesi WHERE habis < ?', kini), q(env, 'DELETE FROM coba WHERE waktu < ?', kini - 2 * JAM), q(env, 'DELETE FROM tarif WHERE dibuat < ?', kini - 30 * HARI)
  ]);
}

// Pesan yang dipakai bersama admin. Admin berbahasa Indonesia, pembeli selalu Inggris
const INGGRIS = { 'Kiriman terlalu besar.': 'That request is too large.', 'Kiriman tidak terbaca.': "We couldn't read that request.", 'Terlalu banyak percobaan. Coba lagi beberapa saat lagi.': 'Too many attempts. Try again in a few minutes.', 'Kata sandi tidak terbaca. Muat ulang halaman lalu coba lagi.': "We couldn't read the password. Reload the page and try again.", 'Email belum benar.': "That email address isn't right.", 'Akun tidak ditemukan.': "We can't find that account.", 'Pesanan itu tidak ditemukan.': "We can't find that order.", 'Asal permintaan tidak diizinkan.': "That request isn't allowed.", 'Tidak ditemukan.': 'Not found.', 'Browser ini belum mendukung notifikasi. Coba lewat Chrome.': "This browser doesn't support notifications.", 'Ada gangguan di server. Coba lagi sebentar.': 'Something went wrong on our side. Try again in a moment.' };
/* ---------- Halaman ----------
   Semua alamat toko memakai satu halaman. Isi toko dan keterangan untuk pratinjau tautan ditanam langsung. */
async function halaman(url, env) {
  const [{ isi: C }, stok, r] = await Promise.all([isiToko(env), stokToko(env), env.ASSETS.fetch('https://aset/halaman')]), [, jenis, id] = url.pathname.split('/');
  const x = jenis === 'products' ? C.produk.find(p => p.id === id && !p.sembunyi) : jenis === 'news' ? C.berita.find(b => b.id === id) : null, judul = x ? `${x.nama || x.judul} | ${C.nama}` : C.nama, ket = tulisan(x ? x.ket || x.teks : C.tagline, 180).replace(/\s+/g, ' '), foto = x ? [].concat(x.foto)[0] : C.hero.foto || C.logo;
  const meta = `<title>${aman(judul)}</title><meta name="description" content="${aman(ket)}"><meta property="og:title" content="${aman(judul)}"><meta property="og:description" content="${aman(ket)}"><meta property="og:type" content="website">${foto ? `<meta property="og:image" content="${aman(new URL(foto, url.origin).href)}">` : ''}${C.tampilGoogle ? '' : '<meta name="robots" content="noindex">'}`;
  const data = JSON.stringify({ isi: C, stok }).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' '), html = (await r.text()).replace('<!--META-->', () => meta).replace('<html lang="en">', C.tema === 'putih' ? '<html lang="en" data-tema="putih">' : '<html lang="en">').replace('content="#0a0a0a"', C.tema === 'putih' ? 'content="#ffffff"' : 'content="#0a0a0a"').replace('<!--DATA-->', () => `<script>window.TOKO = ${data}</script>`);
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'strict-origin-when-cross-origin' } });
}

async function api(req, env, ctx, url, rute) {
  if (rute === 'POST /api/midtrans/kabar') return kabarMidtrans(req, env, ctx, url); const asal = req.headers.get('Origin'); if (req.method !== 'GET' && asal !== url.origin) throw new Galat(403, 'Asal permintaan tidak diizinkan.');
  switch (rute) {
    case 'GET /api/toko': return json({ isi: (await isiToko(env)).isi, stok: await stokToko(env) });
    case 'POST /api/hitung': return hitung(req, env);
    case 'POST /api/pesan': return buatPesanan(req, env, ctx, url);
    case 'GET /api/pesanan': { let p = await pesananPembeli(url, env); if (await cekMidtrans(env, p)) p = await pesananPembeli(url, env); return json({ ...ringkas(p), otomatis: !!await bacaRahasia(env, 'midtrans') }); }
    case 'POST /api/midtrans': return bayarMidtrans(url, env);
    case 'POST /api/bukti': return kirimBukti(req, url, env, ctx);
    case 'GET /api/lacak': return lacak(req, url, env);
    case 'POST /api/garam': return json({ garam: await garam(env, bacaEmail((await badan(req)).email)) });
    case 'POST /api/daftar': return daftar(req, env);
    case 'POST /api/masuk': return masuk(req, env);
    case 'POST /api/keluar': return keluar(req, env, 'pembeli');
    case 'POST /api/lupa': return lupa(req, url, env, ctx);
    case 'POST /api/reset': return reset(req, env);
    case 'GET /api/akun': case 'PUT /api/akun': { const id = await sesi(req, env, 'pembeli'); if (!id) throw new Galat(401, 'Sign in first.'); return akun(req, env, id); }
    case 'POST /api/coba': {
      const { isi: C } = await isiToko(env), p = C.produk.find(p => p.id === url.searchParams.get('id') && !p.sembunyi); if (!C.coba || !p || !p.coba) throw new Galat(403, "Virtual try-on isn't available for this item.");
      const catat = await rem(req, env, 'ai', 6, JAM); return cobaFoto(req, env, p, url, catat);
    }
    case 'GET /api/admin/awal': return json({ siap: !!await q(env, 'SELECT id FROM sandi WHERE id = 1').first(), masuk: !!await sesi(req, env, 'kelola'), garam: await garam(env, 'admin') });
    case 'POST /api/admin/masuk': return masukAdmin(req, env);
    case 'POST /api/admin/sandi': return sandiAdmin(req, env);
    case 'POST /api/admin/keluar': return keluar(req, env, 'kelola');
  }
  if (!url.pathname.startsWith('/api/admin/')) throw new Galat(404, 'Tidak ditemukan.');
  if (!await sesi(req, env, 'kelola')) throw new Galat(401, 'Sesi masukmu sudah berakhir. Masuk lagi.');
  switch (rute) {
    case 'GET /api/admin/isi': return json({ ...await isiToko(env), stok: await stokToko(env), kunci: await keadaanKunci(env) });
    case 'PUT /api/admin/isi': return simpanIsi(req, env, ctx);
    case 'PUT /api/admin/stok': return simpanStok(req, env);
    case 'POST /api/admin/unggah': return tandaUnggah(req, env);
    case 'GET /api/admin/pesanan': return daftarPesanan(env);
    case 'POST /api/admin/pesanan': return ubahPesanan(req, env, ctx, url);
    case 'GET /api/admin/bukti': return lihatBukti(url, env);
    case 'GET /api/admin/voucher': case 'PUT /api/admin/voucher': case 'DELETE /api/admin/voucher': return aturVoucher(req, env);
    case 'GET /api/admin/kabar': return json({ kunci: (await kunciPush(env)).umum, pesanan: await q(env, "SELECT id, nama, status, total, dibayar, diubah FROM pesanan WHERE diubah > ? AND status IN ('baru', 'cek', 'dp', 'lunas') ORDER BY diubah DESC LIMIT 1", Date.now() - JAM / 6).first() });
    case 'PUT /api/admin/kabar': case 'DELETE /api/admin/kabar': return pasangPush(req, env);
    case 'GET /api/admin/pembeli': return daftarPembeli(env);
    case 'POST /api/admin/reset': { const p = await q(env, 'SELECT id FROM pembeli WHERE id = ?', String((await badan(req)).id || '')).first(); if (!p) throw new Galat(404, 'Akun tidak ditemukan.'); return json({ tautan: await tautanReset(env, url, p.id) }); }
  }
  if (req.method === 'PUT' && url.pathname.startsWith('/api/admin/kunci/')) return pasangKunci(req, env, url.pathname.slice(17));
  throw new Galat(404, 'Tidak ditemukan.');
}
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    try {
      if (url.pathname.startsWith('/api/')) return await api(req, env, ctx, url, req.method + ' ' + url.pathname);
      if (req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, { status: 405 });
      if (/\.\w{2,5}$/.test(url.pathname)) return new Response('Tidak ditemukan', { status: 404 });
      return await halaman(url, env);
    } catch (e) {
      if (!(e instanceof Galat)) console.error(e && e.stack || e);
      const pesan = e instanceof Galat ? e.message : 'Ada gangguan di server. Coba lagi sebentar.'; return json({ galat: url.pathname.startsWith('/api/admin/') ? pesan : INGGRIS[pesan] || pesan }, e instanceof Galat ? e.status : 500);
    }
  },
  scheduled(ev, env, ctx) { ctx.waitUntil(bersihkan(env)); }
};
