(() => {
  const $ = s => document.querySelector(s), { desain, paket, rp } = window.WF;
  // Ban berjalan bergerak ke kiri, jadi kaos polos datang dari kanan mesin dan situs keluar di kirinya
  const kaos = '<svg viewBox="0 0 400 450"><path d="M146 50C156 80 244 80 254 50L316 74C338 84 352 104 360 128L388 196L332 220L312 178C310 260 312 340 316 424Q200 440 84 424C88 340 90 260 88 178L68 220L12 196L40 128C48 104 62 84 84 74Z" fill="#fff"/><path d="M146 50C154 96 246 96 254 50L240 45C234 76 166 76 160 45Z" fill="#c8d3de"/><path d="M88 178C86 150 84 128 78 108M312 178C314 150 316 128 322 108M84 412Q200 428 316 412" fill="none" stroke="#b9c6d3" stroke-width="3"/></svg>';
  const situs = desain.flatMap((d, i) => [0, 1].map(k => ({ d, n: k ? (i % 2) + 1 : 0 }))).sort((a, b) => (a.n > 0) - (b.n > 0));
  const ganda = s => s + s;
  $('#polos').innerHTML = ganda(situs.map(() => `<div>${kaos}</div>`).join(''));
  $('#jadi').innerHTML = ganda(situs.map(x => `<div><img src="/gambar/${x.d.id}-${x.n}.webp" alt="" width="960" height="600"></div>`).join(''));

  $('#daftar').innerHTML = desain.map(d => `<article class="satu" data-id="${d.id}"><a class="layar" href="/demo/${d.id}/" target="_blank" rel="noopener" aria-label="Buka demo ${d.nama}"></a><div><h3>${d.nama}</h3><p class="untuk">${d.untuk}</p><p class="ket">${d.ket}</p><div class="palet" role="group" aria-label="Warna ${d.nama}">${d.palet.map((p, i) => `<button data-n="${i}" aria-pressed="${!i}" aria-label="${p.nama}" title="${p.nama}">${[2, 3, 0].map(k => `<i style="background:${p.w[k]}"></i>`).join('')}</button>`).join('')}</div><div class="aksi"><a class="tombol atur">Atur dan beli</a><a class="tombol garis" href="/demo/${d.id}/" target="_blank" rel="noopener">Lihat demo</a></div></div></article>`).join('');
  const tampil = (a, n) => { const id = a.dataset.id; a.querySelector('.layar').innerHTML = `<img class="lebar" src="/gambar/${id}-${n}.webp" alt="Tampilan ${id} di laptop" width="960" height="600" loading="lazy"><img class="hp" src="/gambar/${id}-hp-${n}.webp" alt="Tampilan ${id} di HP" width="300" height="600" loading="lazy">`; a.querySelector('.atur').href = `/atur/?desain=${id}&palet=${n}`; a.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === String(n))); };
  document.querySelectorAll('.satu').forEach(a => { tampil(a, 0); a.querySelector('.palet').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) tampil(a, Number(b.dataset.n)); }); });

  const gambarPaket = h => { $('#tiga').innerHTML = paket.map(p => `<article><h3>${p.nama}</h3><p class="harga">${rp(h[p.id] || p.harga)}</p><p>${p.ket}</p><a class="tombol${p.id === 'siap' ? '' : ' garis'}" href="#desain">Pilih desain</a></article>`).join(''); };
  gambarPaket({}); fetch('/api/harga').then(r => r.ok ? r.json() : {}).then(gambarPaket).catch(() => {});
})();
