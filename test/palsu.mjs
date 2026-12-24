// Pengganti D1, Midtrans, dan Cloudflare untuk menguji server tanpa jaringan
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export function d1(db) {
  if (!db) { db = new DatabaseSync(':memory:'); db.exec(readFileSync(new URL('../server/skema.sql', import.meta.url), 'utf8')); }
  const siap = (sql, isi = []) => ({ bind: (...v) => siap(sql, v), first: async () => db.prepare(sql).get(...isi) ?? null, all: async () => ({ results: db.prepare(sql).all(...isi) }), run: async () => db.prepare(sql).run(...isi) });
  return { prepare: siap, batch: async l => { for (const x of l) await x.run(); }, asli: db };
}
export const KUNCI = 'SB-Mid-server-uji';
export const tanda = b => ({ ...b, signature_key: createHash('sha512').update(`${b.order_id}${b.status_code}${b.gross_amount}${KUNCI}`).digest('hex') });

// Pasangan kunci pintu pembayaran, dibuat saat tes berjalan
const EC = { name: 'ECDSA', namedCurve: 'P-256' }, pasangan = await crypto.subtle.generateKey(EC, true, ['sign', 'verify']);
export const GERBANG = { GERBANG_BAYAR: 'https://gerbang.uji/wfactory', KUNCI_BAYAR: Buffer.from(await crypto.subtle.exportKey('pkcs8', pasangan.privateKey)).toString('base64') };

/* status: { kode: {transaction_status, gross_amount} }, proyek: { nama: {...} }, aset: { hash: {value, metadata} } */
export function dunia(alamatBayar = k => 'https://app.sandbox.midtrans.com/snap/v4/' + k) {
  const w = { status: {}, transaksi: [], gerbang: [], ongkir: [], proyek: {}, aset: {}, rilis: [], basis: {}, token: ['token-pembeli-' + 'a'.repeat(30)], terpakai: [] }, balas = (d, s = 200) => new Response(JSON.stringify(d), { status: s }), ok = r => balas({ success: true, errors: [], result: r }), gagal = (s, kode, message) => balas({ success: false, errors: [{ code: kode, message }], result: null }, s);
  w.fetch = async (alamat, o = {}) => {
    const u = new URL(alamat), h = new Headers(o.headers), m = o.method || 'GET', p = u.pathname.replace('/client/v4', '');
    if (u.host === 'gerbang.uji') {
      const [waktu, tt] = (h.get('X-Tanda') || '').split('.'), benar = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pasangan.publicKey, Buffer.from(tt || '', 'base64'), new TextEncoder().encode(`${waktu}.${u.pathname}.${o.body}`));
      if (!benar) return balas({ error: 'Tanda tangan tidak valid.' }, 403); const b = JSON.parse(o.body);
      if (u.pathname === '/wfactory/snap') { w.gerbang.push(b); return w.gerbangMati ? balas({ error: 'Midtrans: 500' }, 502) : balas({ url: 'https://app.midtrans.com/snap/v4/' + b.kode }); }
      if (u.pathname === '/wfactory/ongkir') { w.ongkir.push(b); return balas({ rates: [{ courier_name: 'JNE Express', service_code: 'REG', normal_price: 11000, etd: '1-2' }] }); }
      return balas({ kode: b.kode, ...w.status[b.kode] });
    }
    if (u.host === 'app.sandbox.midtrans.com') { const b = JSON.parse(o.body); w.transaksi.push({ b, h }); return balas({ token: 't', redirect_url: alamatBayar(b.transaction_details.order_id, b) }, 201); }
    if (u.host === 'api.sandbox.midtrans.com') { const k = p.split('/')[2], s = w.status[k]; return s ? balas({ order_id: k, status_code: '200', payment_type: 'qris', ...s }) : balas({ status_code: '404' }, 404); }
    if (u.pathname === '/oauth2/token') return new URLSearchParams(o.body).get('code') === 'kode-baik' ? balas({ access_token: w.token[0] }) : balas({ error: 'invalid_grant' }, 400);
    const t = (h.get('Authorization') || '').replace('Bearer ', '');
    if (p.startsWith('/pages/assets/')) {
      if (t !== 'jwt-unggah') return gagal(401, 10000, 'Authentication error'); const b = JSON.parse(typeof o.body === 'string' ? o.body : new TextDecoder().decode(o.body));
      if (p.endsWith('check-missing')) return ok(b.hashes.filter(x => !w.aset[x])); if (p.endsWith('upload')) { b.forEach(x => { w.aset[x.key] = x; }); return ok(null); } return ok(null);
    }
    if (!w.token.includes(t)) return gagal(403, 9109, 'Invalid access token');
    const [, basis, tanya] = p.match(/^\/accounts\/akun1\/d1\/database(?:\/([\w-]+))?(?:\/(query))?$/) || [];
    if (p.startsWith('/accounts/akun1/d1/')) {
      if (m === 'POST' && !basis) { const uuid = 'basis-' + (Object.keys(w.basis).length + 1), db = new DatabaseSync(':memory:'); w.basis[uuid] = db; return ok({ uuid, name: JSON.parse(o.body).name }); }
      if (!w.basis[basis]) return gagal(404, 7404, 'The database could not be found'); if (tanya) { w.basis[basis].exec(JSON.parse(o.body).sql); return ok([{ success: true }]); } return ok({ uuid: basis });
    }
    if (p === '/accounts') return ok([{ id: 'akun1', name: 'Pembeli' }]);
    const [, nama, sisa] = p.match(/^\/accounts\/akun1\/pages\/projects(?:\/([\w-]+))?(?:\/([\w-]+))?$/) || [];
    if (m === 'POST' && !nama) { const b = JSON.parse(o.body); if (w.proyek[b.name] || w.terpakai.includes(b.name)) return gagal(409, 8000002, 'A project with this name already exists.'); return ok(w.proyek[b.name] = { name: b.name, subdomain: b.name + '.pages.dev' }); }
    if (!w.proyek[nama]) return gagal(404, 8000007, 'Project not found.');
    if (sisa === 'upload-token') return ok({ jwt: 'jwt-unggah' }); if (m === 'PATCH') { const x = JSON.parse(o.body); w.proyek[nama].setelan = x.deployment_configs.production; return ok(w.proyek[nama]); }
    if (sisa === 'deployments') { const t = await o.body.get('_worker.bundle').text(), kode = await new Response(t, { headers: { 'Content-Type': 'multipart/form-data; boundary=' + t.slice(2, t.indexOf('\r')) } }).formData(); w.rilis.push({ nama, manifest: JSON.parse(o.body.get('manifest')), branch: o.body.get('branch'), rute: JSON.parse(await o.body.get('_routes.json').text()), meta: JSON.parse(kode.get('metadata')), server: await kode.get('_worker.js').text() }); return ok({ id: 'd1' }); } return ok(w.proyek[nama]);
  };
  return w;
}
