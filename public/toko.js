(() => {
  const $ = s => document.querySelector(s), { desain, usaha, paket, rp } = window.WF, ANGKA = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'], AWAL = { kelompok: 4, desain: 2 };
  const kata = n => n < 12 ? ANGKA[n] : n < 20 ? ANGKA[n - 10] + ' belas' : ANGKA[Math.floor(n / 10)] + ' puluh' + (n % 10 ? ' ' + ANGKA[n % 10].toLowerCase() : '');
  let sembunyi = [], pilih = ''; // pilih: '' (pilihan), 'semua', 'gerak', atau id jenis usaha
  const alat = (id, n, malas = true) => `<div class="alat"><div class="laptop"><img src="/gambar/${id}-${n}.webp" alt="" width="1440" height="900"${malas ? ' loading="lazy"' : ''}></div><div class="hp"><img src="/gambar/${id}-${n}-hp.webp" alt="" width="390" height="844"${malas ? ' loading="lazy"' : ''}></div></div>`;

  /* Panggung depan: satu desain di laptop dan HP, berganti tiap beberapa detik bersama warna latarnya */
  const P = $('#pajang'), diam = matchMedia('(prefers-reduced-motion:reduce)').matches; let kini = -1, jam = 0;
  function panggung() {
    const l = desain.filter(d => !sembunyi.includes(d.id)).slice(0, 5); clearInterval(jam); kini = -1; P.innerHTML = l.map(() => '<div class="babak"></div>').join('');
    // Gambar satu babak baru diunduh saat babak sebelumnya tampil
    const isi = n => { const e = P.children[n]; if (e && !e.firstChild) e.innerHTML = alat(l[n].id, 0, false); };
    const maju = () => { kini = (kini + 1) % l.length; isi(kini); if (!diam) setTimeout(isi, 1800, (kini + 1) % l.length); [...P.children].forEach((e, i) => e.classList.toggle('aktif', i === kini)); P.style.setProperty('--w', l[kini].palet[0].w[3]); }; maju(); if (!diam && l.length > 1) jam = setInterval(() => { if (!document.hidden && P.getBoundingClientRect().bottom > 0) maju(); }, 5200);
  }

  /* Daftar desain */
  const tampil = (a, n) => {
    const id = a.dataset.id, d = desain.find(x => x.id === id), l = a.querySelector('.layar'); l.innerHTML = alat(id, n); l.style.setProperty('--w', d.palet[n].w[3]);
    a.querySelector('.atur').href = `/atur/?desain=${id}&palet=${n}`; a.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === String(n)));
  };
  // Tombol pembuka semua desain: deretan layar HP dari desain yang belum tampil berjalan pelan di belakang tombol. Gambarnya baru diunduh saat hampir terlihat
  let dekat = null;
  function intip(sisa, n) {
    const e = $('#lagi'); e.innerHTML = `<span class="barisan" aria-hidden="true"></span><span class="tombol">Lihat semua ${n} desain<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M8 2v11.5M3 8.7l5 4.8 5-4.8"/></svg></span>`;
    if (dekat) dekat.disconnect(); dekat = new IntersectionObserver((l, o) => { if (!l.some(x => x.isIntersecting)) return; o.disconnect(); const g = Array.from({ length: 12 }, (_, i) => `<img src="/gambar/${sisa[i % sisa.length].id}-0-hp.webp" alt="" width="360" height="779">`).join(''); e.firstChild.innerHTML = `<span>${g + g}</span>`; }, { rootMargin: '900px 0px' }); dekat.observe(e);
  }
  const satu = d => `<article class="satu" data-id="${d.id}"><a class="layar" href="/demo/${d.id}/" target="_blank" rel="noopener" aria-label="Buka demo ${d.nama}"></a><div class="judul"><h4>${d.nama}</h4><div class="palet" role="group" aria-label="Warna ${d.nama}">${d.palet.map((p, i) => `<button data-n="${i}" aria-label="${p.nama}" title="${p.nama}"><i style="--a:${p.w[0]};--b:${p.w[2]}"></i></button>`).join('')}</div></div><p>${d.untuk}. ${d.ket}</p><div class="aksi"><a class="tombol atur">Atur dan beli</a><a class="tombol garis" href="/demo/${d.id}/" target="_blank" rel="noopener">Lihat demo</a></div></article>`;
  function daftar() {
    const l = desain.filter(d => !sembunyi.includes(d.id)), G = usaha.map(u => ({ ...u, isi: u.desain.map(id => l.find(d => d.id === id)).filter(Boolean) })).filter(u => u.isi.length), gerak = l.filter(d => d.gerak);
    // Desain yang belum dikelompokkan tetap bisa ditemukan
    const luput = l.filter(d => !usaha.some(u => u.desain.includes(d.id))); if (luput.length) G.push({ id: 'lain', nama: 'Desain lainnya', isi: luput });
    const tab = [['', 'Pilihan'], ...G.map(u => [u.id, u.nama]), ...(gerak.length ? [['gerak', 'Animasi penuh']] : []), ['semua', 'Semua']]; if (!tab.some(t => t[0] === pilih)) pilih = '';
    $('#jumlah').textContent = `${kata(l.length)} desain`; $('#saring').innerHTML = tab.map(t => `<button data-usaha="${t[0]}" aria-pressed="${t[0] === pilih}">${t[1]}</button>`).join('');
    const tampilan = pilih === 'gerak' ? [{ id: 'gerak', nama: 'Animasi penuh', isi: gerak }] : pilih === 'semua' ? G : pilih ? G.filter(u => u.id === pilih) : G.slice(0, AWAL.kelompok).map(u => ({ ...u, semua: u.isi.length, isi: u.isi.slice(0, AWAL.desain) }));
    $('#daftar').innerHTML = tampilan.map(u => `<section class="usaha" data-usaha="${u.id}"><div class="kepala"><h3 tabindex="-1">${u.nama}</h3>${u.semua > u.isi.length ? `<button class="tombol garis" data-usaha="${u.id}" aria-label="Lihat semua ${u.semua} desain ${u.nama}">Lihat semua ${u.semua}</button>` : ''}</div><div class="deret${pilih ? '' : ' geser'}">${u.isi.map(satu).join('')}</div></section>`).join('');
    const sudah = new Set(tampilan.flatMap(u => u.isi)), sisa = l.filter(d => !sudah.has(d)); $('#lagi').hidden = !sisa.length; if (sisa.length) intip(sisa, l.length); else if (dekat) dekat.disconnect();
    document.querySelectorAll('.satu').forEach(a => tampil(a, 0));
  }
  // Setelah memilih, layar kembali ke awal daftar supaya hasilnya langsung terlihat
  const pindah = u => { pilih = u; daftar(); const t = $('#saring [aria-pressed=true]'); if (t) t.scrollIntoView({ block: 'nearest', inline: 'center' }); const h = $('#daftar h3'); if (h) { h.focus({ preventScroll: true }); if (h.getBoundingClientRect().top < 0) $('#saring').scrollIntoView(); } };
  $('#daftar').addEventListener('click', e => { const b = e.target.closest('[data-n]'), u = e.target.closest('button[data-usaha]'); if (b) tampil(b.closest('.satu'), Number(b.dataset.n)); else if (u) pindah(u.dataset.usaha); });
  $('#saring').addEventListener('click', e => { const b = e.target.closest('[data-usaha]'); if (b) pindah(b.dataset.usaha); });
  $('#lagi').addEventListener('click', () => pindah('semua'));

  /* Paket, website custom, dan kontak. Digambar dulu dari data.js, lalu disesuaikan dengan pengaturan di /admin/ */
  const wa = (no, t) => `https://wa.me/${no}?text=${encodeURIComponent(t)}`, buka = u => `target="_blank" rel="noopener" href="${u}"`;
  function gambarPaket({ harga: h = {}, langganan = true, bantuan, instagram } = {}) {
    const bulanan = h.langganan || window.WF.langganan.harga;
    const kontak = [bantuan && `<a class="tombol" ${buka(wa(bantuan, 'halo admin, saya mau pesan website custom'))}>Pesan lewat WhatsApp</a>`, instagram && `<a class="tombol garis" ${buka(`https://www.instagram.com/${instagram}/`)}>DM Instagram</a>`].filter(Boolean).join('');
    $('#mulai').textContent = rp(h.siap || paket.find(p => p.id === 'siap').harga);
    $('#tiga').innerHTML = paket.filter(p => p.id !== 'plus' || langganan).map(p => window.WF.kartu(p, h, bulanan, bantuan)).join('')
      + (kontak ? `<article id="custom"><h3>Website custom</h3><p class="harga">Dibahas dulu</p><p class="lalu">harga menurut kebutuhanmu</p><p class="ket">Punya bayangan sendiri yang tidak ada di desain mana pun di sini? Ceritakan, lalu kita bahas tampilan, fitur, dan harganya.</p><div class="aksi">${kontak}</div></article>` : '');
    $('#ramai').innerHTML = `Biaya <b>${rp(bulanan)} per bulan</b> di paket Plus tidak ditagih otomatis. Kalau tidak diperpanjang, tokomu tetap jalan dengan 1.000 cek ongkir per bulan.`; $('#ramai').hidden = !langganan; $('#cocok').hidden = !kontak;
  }
  // Tombol yang ditekan, untuk corong di /admin/
  document.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; const u = a.getAttribute('href') || '', d = u.match(/^\/demo\/(\w+)\/$/), p = a.closest('[data-paket]'); if (d) window.WF.lihat('demo:' + d[1]); else if (p && !u.startsWith('https://wa.me/')) { window.WF.lihat('paket:' + p.dataset.paket); try { localStorage.setItem('wf-paket', p.dataset.paket); } catch (x) { /* abaikan */ } } else if (u.startsWith('https://wa.me/')) window.WF.lihat('wa'); else if (u.startsWith('https://www.instagram.com/')) window.WF.lihat('ig'); });
  gambarPaket(); panggung(); daftar(); window.WF.lihat('depan');
  fetch('/api/info').then(r => r.ok ? r.json() : null).then(i => { if (!i) return; gambarPaket(i); if (i.bantuan) { const b = $('#bantuan'); b.href = wa(i.bantuan, 'Halo Wfactory, saya mau tanya soal template toko.'); b.hidden = false; } if (i.sembunyi && i.sembunyi.length) { sembunyi = i.sembunyi; panggung(); daftar(); } }).catch(() => {});
})();
