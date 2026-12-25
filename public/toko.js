(() => {
  const $ = s => document.querySelector(s), { desain, paket, rp } = window.WF, ANGKA = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'], AWAL = 8;
  const kata = n => n < 12 ? ANGKA[n] : n < 20 ? ANGKA[n - 10] + ' belas' : ANGKA[Math.floor(n / 10)] + ' puluh' + (n % 10 ? ' ' + ANGKA[n % 10].toLowerCase() : '');
  const JENIS = [['', 'Semua'], ['gerak', 'Animasi penuh'], ['butik', 'Butik'], ['distro', 'Distro'], ['banyak', 'Banyak barang']]; let sembunyi = [], jenis = '', semua = false; const cocok = (d, j) => j === 'gerak' ? d.gerak : d.jenis === j;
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
  // Tombol pembuka sisanya: deretan layar HP dari desain berikutnya berjalan pelan di belakang tombol. Gambarnya baru diunduh saat hampir terlihat
  let dekat = null;
  function intip(sisa) {
    const e = $('#lagi'); e.innerHTML = `<span class="barisan" aria-hidden="true"></span><span class="tombol">Lihat ${sisa.length} desain lainnya<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M8 2v11.5M3 8.7l5 4.8 5-4.8"/></svg></span>`;
    if (dekat) dekat.disconnect(); dekat = new IntersectionObserver((l, o) => { if (!l.some(x => x.isIntersecting)) return; o.disconnect(); const g = Array.from({ length: 12 }, (_, i) => `<img src="/gambar/${sisa[i % sisa.length].id}-0-hp.webp" alt="" width="360" height="779">`).join(''); e.firstChild.innerHTML = `<span>${g + g}</span>`; }, { rootMargin: '900px 0px' }); dekat.observe(e);
  }
  function daftar() {
    const l = desain.filter(d => !sembunyi.includes(d.id)), ada = JENIS.filter(j => !j[0] || l.some(d => cocok(d, j[0]))); if (!ada.some(j => j[0] === jenis)) jenis = ''; $('#jumlah').textContent = `${kata(l.length)} desain`;
    $('#saring').innerHTML = ada.length > 2 ? ada.map(j => `<button data-jenis="${j[0]}" aria-pressed="${j[0] === jenis}">${j[1]}</button>`).join('') : '';
    const m = l.filter(d => !jenis || cocok(d, jenis)), potong = !semua && m.length > AWAL + 1; $('#lagi').hidden = !potong; if (potong) intip(m.slice(AWAL));
    $('#daftar').innerHTML = (potong ? m.slice(0, AWAL) : m).map(d => `<article class="satu" data-id="${d.id}"><a class="layar" href="/demo/${d.id}/" target="_blank" rel="noopener" aria-label="Buka demo ${d.nama}"></a><div class="judul"><h3>${d.nama}</h3><div class="palet" role="group" aria-label="Warna ${d.nama}">${d.palet.map((p, i) => `<button data-n="${i}" aria-label="${p.nama}" title="${p.nama}"><i style="--a:${p.w[0]};--b:${p.w[2]}"></i></button>`).join('')}</div></div><p>${d.untuk}. ${d.ket}</p><div class="aksi"><a class="tombol atur">Atur dan beli</a><a class="tombol garis" href="/demo/${d.id}/" target="_blank" rel="noopener">Lihat demo</a></div></article>`).join('');
    document.querySelectorAll('.satu').forEach(a => tampil(a, 0));
  }
  $('#daftar').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) tampil(b.closest('.satu'), Number(b.dataset.n)); });
  $('#saring').addEventListener('click', e => { const b = e.target.closest('[data-jenis]'); if (b) { jenis = b.dataset.jenis; daftar(); } });
  $('#lagi').addEventListener('click', () => { semua = true; daftar(); const a = document.querySelectorAll('.satu')[AWAL]; if (a) a.querySelector('.layar').focus({ preventScroll: true }); });

  /* Paket, website custom, dan kontak. Digambar dulu dari data.js, lalu disesuaikan dengan pengaturan di /admin/ */
  const wa = (no, t) => `https://wa.me/${no}?text=${encodeURIComponent(t)}`, buka = u => `target="_blank" rel="noopener" href="${u}"`;
  function gambarPaket({ harga: h = {}, langganan = true, bantuan, instagram } = {}) {
    const bulanan = h.langganan || window.WF.langganan.harga;
    const kontak = [bantuan && `<a class="tombol" ${buka(wa(bantuan, 'halo admin, saya mau pesan website custom'))}>Pesan lewat WhatsApp</a>`, instagram && `<a class="tombol garis" ${buka(`https://www.instagram.com/${instagram}/`)}>DM Instagram</a>`].filter(Boolean).join('');
    $('#mulai').textContent = rp(h.siap || paket.find(p => p.id === 'siap').harga);
    $('#tiga').innerHTML = paket.filter(p => p.id !== 'plus' || langganan).map(p => window.WF.kartu(p, h, bulanan)).join('')
      + (kontak ? `<article id="custom"><h3>Website custom</h3><p class="harga">Dibahas dulu</p><p class="lalu">harga menurut kebutuhanmu</p><p class="ket">Punya bayangan sendiri yang tidak ada di desain mana pun di sini? Ceritakan, lalu kita bahas tampilan, fitur, dan harganya.</p><div class="aksi">${kontak}</div></article>` : '');
    $('#ramai').innerHTML = `Biaya <b>${rp(bulanan)} per bulan</b> di paket Plus tidak ditagih otomatis. Kalau tidak diperpanjang, tokomu tetap jalan dengan 1.000 cek ongkir per bulan.`; $('#ramai').hidden = !langganan; $('#cocok').hidden = !kontak;
  }
  // Tombol yang ditekan, untuk corong di /admin/
  document.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; const u = a.getAttribute('href') || '', d = u.match(/^\/demo\/(\w+)\/$/), p = a.closest('[data-paket]'); if (d) window.WF.lihat('demo:' + d[1]); else if (p) { window.WF.lihat('paket:' + p.dataset.paket); try { localStorage.setItem('wf-paket', p.dataset.paket); } catch (x) { /* abaikan */ } } else if (u.startsWith('https://wa.me/')) window.WF.lihat('wa'); else if (u.startsWith('https://www.instagram.com/')) window.WF.lihat('ig'); });
  gambarPaket(); panggung(); daftar(); window.WF.lihat('depan');
  fetch('/api/info').then(r => r.ok ? r.json() : null).then(i => { if (!i) return; gambarPaket(i); if (i.bantuan) { const b = $('#bantuan'); b.href = wa(i.bantuan, 'Halo Wfactory, saya mau tanya soal template toko.'); b.hidden = false; } if (i.sembunyi && i.sembunyi.length) { sembunyi = i.sembunyi; panggung(); daftar(); } }).catch(() => {});
})();
