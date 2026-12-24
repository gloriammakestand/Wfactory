// Pengganti D1, Midtrans, dan Cloudflare untuk menguji server tanpa jaringan
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export function d1() {
  const db = new DatabaseSync(':memory:'); db.exec(readFileSync(new URL('../server/skema.sql', import.meta.url), 'utf8'));
  const siap = (sql, isi = []) => ({ bind: (...v) => siap(sql, v), first: async () => db.prepare(sql).get(...isi) ?? null, all: async () => ({ results: db.prepare(sql).all(...isi) }), run: async () => db.prepare(sql).run(...isi) });
  return { prepare: siap, batch: async l => { for (const x of l) await x.run(); }, asli: db };
}
export const KUNCI = 'SB-Mid-server-uji';
export const tanda = b => ({ ...b, signature_key: createHash('sha512').update(`${b.order_id}${b.status_code}${b.gross_amount}${KUNCI}`).digest('hex') });

/* status: { kode: {transaction_status, gross_amount} }, proyek: { nama: {...} }, aset: { hash: {value, metadata} } */
export function dunia(alamatBayar = k => 'https://app.sandbox.midtrans.com/snap/v4/' + k) {
  const w = { status: {}, transaksi: [], proyek: {}, aset: {}, rilis: [], token: ['token-pembeli-' + 'a'.repeat(30)], terpakai: [] }, balas = (d, s = 200) => new Response(JSON.stringify(d), { status: s }), ok = r => balas({ success: true, errors: [], result: r }), gagal = (s, kode, message) => balas({ success: false, errors: [{ code: kode, message }], result: null }, s);
  w.fetch = async (alamat, o = {}) => {
    const u = new URL(alamat), h = new Headers(o.headers), m = o.method || 'GET', p = u.pathname.replace('/client/v4', '');
    if (u.host === 'app.sandbox.midtrans.com') { const b = JSON.parse(o.body); w.transaksi.push({ b, h }); return balas({ token: 't', redirect_url: alamatBayar(b.transaction_details.order_id, b) }, 201); }
    if (u.host === 'api.sandbox.midtrans.com') { const k = p.split('/')[2], s = w.status[k]; return s ? balas({ order_id: k, status_code: '200', payment_type: 'qris', ...s }) : balas({ status_code: '404' }, 404); }
    if (u.pathname === '/oauth2/token') return new URLSearchParams(o.body).get('code') === 'kode-baik' ? balas({ access_token: w.token[0] }) : balas({ error: 'invalid_grant' }, 400);
    const t = (h.get('Authorization') || '').replace('Bearer ', '');
    if (p.startsWith('/pages/assets/')) {
      if (t !== 'jwt-unggah') return gagal(401, 10000, 'Authentication error'); const b = JSON.parse(typeof o.body === 'string' ? o.body : new TextDecoder().decode(o.body));
      if (p.endsWith('check-missing')) return ok(b.hashes.filter(x => !w.aset[x])); if (p.endsWith('upload')) { b.forEach(x => { w.aset[x.key] = x; }); return ok(null); } return ok(null);
    }
    if (!w.token.includes(t)) return gagal(403, 9109, 'Invalid access token');
    if (p === '/accounts') return ok([{ id: 'akun1', name: 'Pembeli' }]);
    const [, nama, sisa] = p.match(/^\/accounts\/akun1\/pages\/projects(?:\/([\w-]+))?(?:\/([\w-]+))?$/) || [];
    if (m === 'POST' && !nama) { const b = JSON.parse(o.body); if (w.proyek[b.name] || w.terpakai.includes(b.name)) return gagal(409, 8000002, 'A project with this name already exists.'); return ok(w.proyek[b.name] = { name: b.name, subdomain: b.name + '.pages.dev' }); }
    if (!w.proyek[nama]) return gagal(404, 8000007, 'Project not found.');
    if (sisa === 'upload-token') return ok({ jwt: 'jwt-unggah' }); if (sisa === 'deployments') { w.rilis.push({ nama, manifest: JSON.parse(o.body.get('manifest')), branch: o.body.get('branch') }); return ok({ id: 'd1' }); } return ok(w.proyek[nama]);
  };
  return w;
}
