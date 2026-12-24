(function () {
  const G = window.Gerak; let sudah = false;
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u, P = C.produk, logo = $('#merek'), bawah = $('#merekbawah');
    const penuh = C.hero.foto ? `<img class="foto" src="${aman(C.hero.foto)}" alt="" fetchpriority="high">` : P[0] ? rupa(P[0]).replace(' loading="lazy"', '') : '', turun = [[8, 62], [54, 20], [22, 70], [70, 10], [14, 48], [46, 34]];
    $('#bilah').innerHTML = turun.map((x, i) => `<i style="--i:${i};--a:${x[0]};--b:${x[1]};--c:${(x[1] - x[0]) / 5}">${penuh}</i>`).join('');
    if (C.logo) { logo.innerHTML = `<img src="${aman(C.logo)}" alt="${aman(C.nama)}">`; bawah.innerHTML = logo.innerHTML; } else for (const e of [logo, bawah]) { G.huruf(e, C.nama); G.pas(e, .985, e === bawah ? 1e4 : innerHeight * .62); }
    G.terbaca('cerita', $('#cerita'), C.tentang.teks);
    const kat = new Set(P.map(u.kategori).filter(Boolean)).size, angka = [[P.length, 'barang'], [kat, 'kategori'], [(C.ukuran || []).length, 'pilihan ukuran']].filter(x => x[0]);
    $('#angka').innerHTML = angka.map(x => `<div><dt>${x[1]}</dt><dd data-ke="${x[0]}">${x[0]}</dd></div>`).join('');
    G.babak('angka', $('#angka'), p => { const t = G.antara(p, .05, .42); $$('#angka dd').forEach(e => { e.textContent = Math.round(e.dataset.ke * t); }); }, { jenis: 'lewat' });
    const lk = $('#lintaskata'), kata = aman(C.tagline || C.nama); lk.innerHTML = `<span>${kata}</span>`.repeat(8); let geser = 0;
    G.babak('lintas', $('#lintas'), (p, e) => e.style.setProperty('--p', p.toFixed(4)), { jenis: 'lewat', diam: .5 });
    G.tiap('lintas', dt => { if (!G.tampak(lk)) return; const l = lk.firstElementChild.offsetWidth || 1; geser = (geser + dt * (.06 + Math.abs(G.laju) * .9)) % l; lk.style.transform = `translateX(${-geser}px)`; });
    $('#susun').innerHTML = P.slice(0, 5).map((p, i) => `<button class="bidang" data-produk="${i}"><span class="g">${rupa(p)}</span><span class="n"><span>${aman(p.nama)}</span><span>${p.habis ? 'Habis' : rp(p.harga)}</span></span></button>`).join('');
    $$('.bidang').forEach((e, i) => G.babak('bidang' + i, e, p => e.style.setProperty('--b', G.antara(p, .02, .42).toFixed(4)), { jenis: 'lewat' }));
    // Daftar gelap: nama yang aktif mengikuti guliran, fotonya terbuka dari bawah
    const L = P.length > 7 ? P.slice(5, 11) : P.slice(0, 6), awal = P.length > 7 ? 5 : 0, D = $('#daftar'), F = $('#daftarfoto'); D.style.setProperty('--n', L.length); let aktif = -1;
    F.innerHTML = L.map(p => `<span>${rupa(p)}</span>`).join(''); $('#daftarnama').innerHTML = L.map((p, i) => `<li><button data-produk="${awal + i}" data-n="${i}"><b>${aman(p.nama)}</b><span>${p.habis ? 'Habis' : rp(p.harga)}</span></button></li>`).join('');
    const pilih = n => { if (n === aktif) return; const l = [...F.children]; l.forEach((e, i) => { e.classList.toggle('lalu', i === aktif); e.classList.toggle('kini', i === n); }); $$('#daftarnama li').forEach((e, i) => e.classList.toggle('aktif', i === n)); aktif = n; };
    G.babak('daftar', D, p => pilih(Math.min(L.length - 1, Math.floor(p * L.length))), { diam: 0, lama: 30 }); $('#daftarnama').onpointerover = e => { const b = e.target.closest('[data-n]'); if (b && e.pointerType === 'mouse') pilih(Number(b.dataset.n)); };
    G.babak('hero', $('#hero'), (p, e) => e.style.setProperty('--p', p.toFixed(4)), { diam: 0 });
    if (!sudah) { sudah = true; const k = $('footer'); G.tiap('kaki', () => { if (!G.tampak(k)) return; const r = k.getBoundingClientRect(); k.style.setProperty('--p', G.jepit((innerHeight - r.top) / Math.max(1, r.height)).toFixed(3)); }); }
  };
})();
