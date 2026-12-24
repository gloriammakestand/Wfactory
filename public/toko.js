(() => {
  const $ = s => document.querySelector(s), { desain, paket, rp } = window.WF, KATA = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas', 'Dua belas'];
  const JENIS = [['', 'Semua'], ['butik', 'Butik'], ['distro', 'Distro'], ['banyak', 'Banyak barang']]; let sembunyi = [], jenis = '';
  const alat = (id, n, malas = true) => `<div class="alat"><div class="laptop"><img src="/gambar/${id}-${n}.webp" alt="" width="1440" height="900"${malas ? ' loading="lazy"' : ''}></div><div class="hp"><img src="/gambar/${id}-${n}-hp.webp" alt="" width="390" height="844"${malas ? ' loading="lazy"' : ''}></div></div>`;

  /* Panggung depan: satu desain di laptop dan HP, berganti tiap beberapa detik bersama warna latarnya */
  const P = $('#pajang'), diam = matchMedia('(prefers-reduced-motion:reduce)').matches; let kini = -1, jam = 0;
  function panggung() {
    const l = desain.filter(d => !sembunyi.includes(d.id)).slice(0, 5); clearInterval(jam); kini = -1; P.innerHTML = l.map((d, i) => `<div class="babak" style="--w:${d.palet[0].w[3]}">${alat(d.id, 0, i > 0)}</div>`).join('');
    const maju = () => { kini = (kini + 1) % l.length; [...P.children].forEach((e, i) => e.classList.toggle('aktif', i === kini)); P.style.setProperty('--w', l[kini].palet[0].w[3]); }; maju(); if (!diam && l.length > 1) jam = setInterval(() => { if (!document.hidden && P.getBoundingClientRect().bottom > 0) maju(); }, 5200);
  }

  /* Daftar desain */
  const tampil = (a, n) => {
    const id = a.dataset.id, d = desain.find(x => x.id === id), l = a.querySelector('.layar'); l.innerHTML = alat(id, n); l.style.setProperty('--w', d.palet[n].w[3]);
    a.querySelector('.atur').href = `/atur/?desain=${id}&palet=${n}`; a.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === String(n)));
  };
  function daftar() {
    const l = desain.filter(d => !sembunyi.includes(d.id)), ada = JENIS.filter(j => !j[0] || l.some(d => d.jenis === j[0])); if (!ada.some(j => j[0] === jenis)) jenis = ''; $('#jumlah').textContent = `${KATA[l.length] || l.length} desain`;
    $('#saring').innerHTML = ada.length > 2 ? ada.map(j => `<button data-jenis="${j[0]}" aria-pressed="${j[0] === jenis}">${j[1]}</button>`).join('') : '';
    $('#daftar').innerHTML = l.filter(d => !jenis || d.jenis === jenis).map(d => `<article class="satu" data-id="${d.id}"><a class="layar" href="/demo/${d.id}/" target="_blank" rel="noopener" aria-label="Buka demo ${d.nama}"></a><div class="judul"><h3>${d.nama}</h3><div class="palet" role="group" aria-label="Warna ${d.nama}">${d.palet.map((p, i) => `<button data-n="${i}" aria-label="${p.nama}" title="${p.nama}"><i style="--a:${p.w[0]};--b:${p.w[2]}"></i></button>`).join('')}</div></div><p>${d.untuk}. ${d.ket}</p><div class="aksi"><a class="tombol atur">Atur dan beli</a><a class="tombol garis" href="/demo/${d.id}/" target="_blank" rel="noopener">Lihat demo</a></div></article>`).join('');
    document.querySelectorAll('.satu').forEach(a => tampil(a, 0));
  }
  $('#daftar').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) tampil(b.closest('.satu'), Number(b.dataset.n)); });
  $('#saring').addEventListener('click', e => { const b = e.target.closest('[data-jenis]'); if (b) { jenis = b.dataset.jenis; daftar(); } });

  const gambarPaket = h => { $('#tiga').innerHTML = paket.map(p => `<article><h3>${p.nama}</h3><p class="harga">${rp(h[p.id] || p.harga)}</p><p>${p.ket}</p><a class="tombol${p.id === 'siap' ? '' : ' garis'}" href="#desain">Pilih desain</a></article>`).join(''); };
  gambarPaket({}); panggung(); daftar();
  fetch('/api/info').then(r => r.ok ? r.json() : null).then(i => { if (!i) return; gambarPaket(i.harga || {}); if (i.bantuan) { const b = $('#bantuan'); b.href = `https://wa.me/${i.bantuan}?text=${encodeURIComponent('Halo Wfactory, saya mau tanya soal template toko.')}`; b.hidden = false; } if (i.sembunyi && i.sembunyi.length) { sembunyi = i.sembunyi; panggung(); daftar(); } }).catch(() => {});
})();
