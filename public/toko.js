(() => {
  const $ = s => document.querySelector(s), { desain, paket, rp } = window.WF;
  $('#pajang').innerHTML = desain.map(d => `<img src="/gambar/${d.id}-0.webp" alt="" width="1600" height="1000">`).join('');
  $('#daftar').innerHTML = desain.map(d => `<article class="satu" data-id="${d.id}"><a class="layar" href="/demo/${d.id}/" target="_blank" rel="noopener" aria-label="Buka demo ${d.nama}"></a><div class="judul"><h3>${d.nama}</h3><div class="palet" role="group" aria-label="Warna ${d.nama}">${d.palet.map((p, i) => `<button data-n="${i}" aria-label="${p.nama}" title="${p.nama}"><i style="--a:${p.w[0]};--b:${p.w[2]}"></i></button>`).join('')}</div></div><p>${d.untuk}. ${d.ket}</p><div class="aksi"><a class="tombol atur">Atur dan beli</a><a class="tombol garis" href="/demo/${d.id}/" target="_blank" rel="noopener">Lihat demo</a></div></article>`).join('');
  const tampil = (a, n) => { const id = a.dataset.id, d = desain.find(x => x.id === id); a.querySelector('.layar').innerHTML = `<img src="/gambar/${id}-${n}.webp" alt="Desain ${d.nama}, warna ${d.palet[n].nama}" width="1600" height="1000" loading="lazy">`; a.querySelector('.atur').href = `/atur/?desain=${id}&palet=${n}`; a.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === String(n))); };
  document.querySelectorAll('.satu').forEach(a => { tampil(a, 0); a.querySelector('.palet').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) tampil(a, Number(b.dataset.n)); }); });

  const gambarPaket = h => { $('#tiga').innerHTML = paket.map(p => `<article><h3>${p.nama}</h3><p class="harga">${rp(h[p.id] || p.harga)}</p><p>${p.ket}</p><a class="tombol${p.id === 'siap' ? '' : ' garis'}" href="#desain">Pilih desain</a></article>`).join(''); };
  gambarPaket({}); fetch('/api/harga').then(r => r.ok ? r.json() : {}).then(gambarPaket).catch(() => {});
})();
