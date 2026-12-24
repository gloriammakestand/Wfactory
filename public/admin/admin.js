/* Dasbor pemilik Wfactory: pesanan masuk, harga, desain yang dijual, prompt, dan nomor bantuan. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), A = $('#app'), WF = window.WF, rp = WF.rp, aman = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STATUS = { lunas: 'Lunas', tunggu: 'Belum dibayar', batal: 'Batal', kembali: 'Dikembalikan' }, desain = id => (WF.desain.find(d => d.id === id) || { nama: id }).nama, paket = id => (WF.paket.find(p => p.id === id) || { nama: id }).nama;
  const waktu = t => t ? new Date(t).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' WIB' : '';
  let D = null, tab = 'pesanan', saring = 'lunas', cari = '', prompt = '_umum';
  async function minta(jalur, metode = 'GET', isi) {
    const r = await fetch('/api/admin' + jalur, { method: metode, headers: isi ? { 'Content-Type': 'application/json' } : {}, body: isi && JSON.stringify(isi) }).catch(() => { throw new Error('Tidak ada koneksi. Periksa internetmu lalu coba lagi.'); }), d = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(d.galat || 'Ada gangguan. Coba lagi sebentar.'); e.status = r.status; throw e; } return d;
  }
  function masuk(pesan = '') {
    A.innerHTML = `<div class="pintu"><h1>Admin Wfactory</h1><form><input type="text" name="akun" autocomplete="username" value="admin" hidden><label>Kata sandi<input type="password" name="sandi" required autocomplete="current-password"></label><button class="tombol">Masuk</button><p class="galat" role="alert">${aman(pesan)}</p></form></div>`; $('[name=sandi]').focus();
    $('form').addEventListener('submit', async e => { e.preventDefault(); const b = $('.tombol'); b.disabled = true; try { await minta('/masuk', 'POST', { sandi: $('[name=sandi]').value }); await muat(); } catch (x) { $('.galat').textContent = x.message; b.disabled = false; } });
  }
  async function muat() { try { D = await minta('/data'); gambar(); } catch (e) { masuk(e.status === 401 ? '' : e.message); } }
  function gambar() {
    A.innerHTML = `<header class="atas"><a class="merek" href="/">Wfactory</a><nav class="tab">${[['pesanan', 'Pesanan'], ['jualan', 'Harga dan desain'], ['prompt', 'Prompt']].map(t => `<button data-tab="${t[0]}"${t[0] === tab ? ' aria-current="page"' : ''}>${t[1]}</button>`).join('')}</nav><button data-keluar>Keluar</button></header><main></main>`; ({ pesanan, jualan, prompt: gambarPrompt })[tab]($('main'));
  }

  function pesanan(M) {
    const h = D.hitung; M.innerHTML = `<h1>Pesanan</h1>${!D.midtrans ? '<p class="galat">Midtrans belum tersambung. Isi MIDTRANS_SERVER_KEY di Cloudflare.</p>' : D.uji ? '<p class="catat">Midtrans masih mode uji, jadi angka di bawah belum uang sungguhan.</p>' : ''}<div class="angka"><div><span>Bulan ini</span><b>${rp(h.bulan)}</b></div><div><span>Terjual bulan ini</span><b>${h.nbulan}</b></div><div><span>Total sejak awal</span><b>${rp(h.total)}</b></div></div><div class="saring"><nav class="tab">${[['lunas', 'Lunas'], ['tunggu', 'Belum dibayar'], ['', 'Semua']].map(s => `<button data-saring="${s[0]}"${s[0] === saring ? ' aria-current="true"' : ''}>${s[1]}</button>`).join('')}</nav><input type="search" placeholder="Cari nama, toko, atau kode" aria-label="Cari pesanan" value="${aman(cari)}"></div><ul class="psn"></ul>`; daftar();
  }
  function daftar() {
    const q = cari.toLowerCase(), l = D.pesanan.filter(p => (!saring || p.status === saring) && [p.kode, p.nama, p.email, p.toko].join(' ').toLowerCase().includes(q));
    $('.psn').innerHTML = l.map(p => `<li data-s="${p.status}"><details><summary><b>${aman(p.toko || p.nama)}</b><span class="pkt">${aman(paket(p.paket))}, ${aman(desain(p.desain))}</span><span class="rp">${rp(p.harga)}</span><span class="sts">${STATUS[p.status] || aman(p.status)}</span><span class="wkt">${waktu(p.dibuat).replace(/ \d{4}.*/, '')}</span></summary><div class="rinci"><dl><dt>Kode</dt><dd>${aman(p.kode)}</dd><dt>Pembeli</dt><dd>${aman(p.nama)}</dd><dt>Email</dt><dd><a href="mailto:${aman(p.email)}">${aman(p.email)}</a></dd>${p.wa ? `<dt>WhatsApp toko</dt><dd><a href="https://wa.me/${aman(String(p.wa).replace(/\D/g, '').replace(/^0/, '62'))}" target="_blank" rel="noopener">${aman(p.wa)}</a></dd>` : ''}<dt>Dipesan</dt><dd>${waktu(p.dibuat)}</dd>${p.dibayar ? `<dt>Dibayar</dt><dd>${waktu(p.dibayar)}${p.metode ? ', ' + aman(p.metode.replace(/_/g, ' ')) : ''}</dd>` : ''}${p.alamat ? `<dt>Situs</dt><dd><a href="${aman(p.alamat)}" target="_blank" rel="noopener">${aman(p.alamat.replace('https://', ''))}</a></dd>` : ''}</dl><div class="aksi"><a class="tombol garis" href="/pesanan/?k=${aman(p.k)}" target="_blank" rel="noopener">Buka halaman pesanan</a></div></div></details></li>`).join('') || `<li><p class="catat" style="padding:26px 0">${D.pesanan.length ? 'Tidak ada pesanan yang cocok.' : 'Belum ada pesanan.'}</p></li>`;
  }
  function jualan(M) {
    M.innerHTML = `<h1>Harga dan desain</h1><section class="brs"><h2>Harga</h2><form data-kirim="harga">${WF.paket.map(p => `<label>${p.nama}<input name="${p.id}" inputmode="numeric" required value="${D.harga[p.id].toLocaleString('id-ID')}" data-uang></label>`).join('')}<p class="catat">Berlaku untuk pesanan baru. Pesanan yang sudah dibuat tetap memakai harga lamanya.</p><button class="tombol">Simpan harga</button><p class="galat" role="alert"></p></form></section>
<section class="brs"><h2>Desain yang dijual</h2><form data-kirim="desain"><div class="dsn">${D.desain.map(id => `<label class="sakelar"><input type="checkbox" name="${id}"${D.sembunyi.includes(id) ? '' : ' checked'}>${desain(id)}</label>`).join('')}</div><button class="tombol">Simpan pilihan</button><p class="galat" role="alert"></p></form></section>
<section class="brs"><h2>Nomor bantuan</h2><form data-kirim="bantuan"><label>WhatsApp untuk pertanyaan calon pembeli<input name="bantuan" inputmode="tel" placeholder="0812..." value="${aman(D.bantuan)}"></label><p class="catat">Kalau diisi, tombol WhatsApp muncul di halaman depan Wfactory.</p><button class="tombol">Simpan nomor</button><p class="galat" role="alert"></p></form></section>`;
  }
  function gambarPrompt(M) {
    M.innerHTML = `<h1>Prompt</h1><section class="brs"><div><label>Bagian<select id="pilih"><option value="_umum">Umum, dipakai semua desain</option>${D.desain.map(id => `<option value="${id}"${id === prompt ? ' selected' : ''}>${desain(id)}${D.prompt[id] ? '' : ' (kosong)'}</option>`).join('')}</select></label><p class="catat" style="margin-top:18px">Tulisan dalam kurung kurawal ganda, misalnya {{nama}}, diganti otomatis dengan isi toko pembeli. Jangan dihapus.</p></div><form data-kirim="prompt"><label>Teks<textarea name="teks" required>${aman(D.prompt[prompt])}</textarea></label><button class="tombol">Simpan prompt</button><p class="galat" role="alert"></p></form></section>`;
  }
  A.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.tab) { tab = d.tab; gambar(); scrollTo(0, 0); } else if ('saring' in d) { saring = d.saring; pesanan($('main')); } else if ('keluar' in d) { await minta('/keluar', 'POST', {}).catch(() => {}); D = null; masuk(); }
  });
  A.addEventListener('input', e => { const t = e.target; if (t.type === 'search') { cari = t.value; daftar(); } if ('uang' in t.dataset) { const n = Number(t.value.replace(/\D/g, '')); t.value = n ? n.toLocaleString('id-ID') : ''; } });
  A.addEventListener('change', e => { if (e.target.id === 'pilih') { prompt = e.target.value; gambarPrompt($('main')); } });
  A.addEventListener('submit', async e => {
    const f = e.target, j = f.dataset.kirim; if (!j) return; e.preventDefault(); const F = new FormData(f), b = $('.tombol', f), g = $('.galat', f), l = b.textContent; g.textContent = ''; b.disabled = true;
    const isi = { harga: () => ({ harga: Object.fromEntries(WF.paket.map(p => [p.id, Number(String(F.get(p.id)).replace(/\D/g, ''))])) }), desain: () => ({ sembunyi: D.desain.filter(id => !F.has(id)) }), bantuan: () => ({ bantuan: F.get('bantuan') }), prompt: () => ({ prompt: { [prompt]: F.get('teks') } }) }[j]();
    try { const r = await minta('/atur', 'PUT', isi); Object.assign(D, { harga: r.harga, sembunyi: r.sembunyi, bantuan: r.bantuan }); Object.assign(D.prompt, isi.prompt); b.textContent = 'Tersimpan'; setTimeout(() => { b.textContent = l; b.disabled = false; }, 1600); } catch (x) { if (x.status === 401) return masuk('Sesi masukmu sudah berakhir.'); g.textContent = x.message; b.disabled = false; }
  });
  muat();
})();
