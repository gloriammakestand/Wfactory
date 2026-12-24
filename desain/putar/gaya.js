(function () {
  const G = window.Gerak; let sudah = false, sudut = 0, laju = 0, tuju = null, N = 0, pegang = false, buka = () => {}, tutup = () => {};
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u, P = C.produk, S = $('#panggung'), poros = $('#poros'), mati = u.gerak === 'mati';
    // Lingkaran diisi sedikitnya delapan gantungan, barang yang sedikit muncul lebih dari sekali
    const isi = P.slice(0, 11).map((p, i) => i); while (isi.length && isi.length < 8 && !mati) isi.push(...isi.slice(0, 8 - isi.length)); N = isi.length;
    poros.innerHTML = isi.map((n, i) => `<button class="gantung" style="--i:${i}" data-n="${n}" data-i="${i}" aria-label="${aman(P[n].nama)}"><span>${rupa(P[n]).replace(' loading="lazy"', '')}</span></button>`).join(''); poros.style.setProperty('--langkah', 360 / Math.max(1, N));
    const ukur = () => { const w = Math.min(innerWidth * (innerWidth < 821 ? .52 : .26), innerHeight * .42), r = w * .56 / Math.tan(Math.PI / Math.max(3, N)); S.style.setProperty('--w', w + 'px'); S.style.setProperty('--r', r + 'px'); S.dataset.r = r; }; ukur(); window.putar = { ukur };
    const warna = P.map(() => null); P.forEach((p, n) => G.nada(p).then(w => { warna[n] = w; if (!w.tembus) $$(`#poros [data-n="${n}"],#benda [data-n="${n}"]`).forEach(e => e.classList.add('kartu3')); $$(`#koleksi [data-produk="${n}"]`).forEach(e => e.style.setProperty('--rona', w.latar)); if (n === tampil) latar(n); }));
    buka = (e, x, y) => {
      const n = Number(e.dataset.n), p = P[n], w = warna[n] || { latar: 'var(--kedua)', teks: 'var(--teks)' }, k = S.getBoundingClientRect(); S.style.setProperty('--x', (x || k.width / 2) + 'px'); S.style.setProperty('--y', (y || k.height / 2) + 'px'); $('#nada').style.background = w.latar; S.style.color = w.teks; S.style.setProperty('--tulis', w.teks); S.style.setProperty('--balik', w.balik || 'var(--latar)');
      $$('.gantung.ini').forEach(b => b.classList.remove('ini')); e.classList.add('ini'); let t = -Number(e.dataset.i) * 360 / N; t += Math.round((sudut - t) / 360) * 360; tuju = t; laju = 0;
      $('#terpilih').innerHTML = `<h2>${aman(p.nama)}</h2><p class="h">${p.habis ? 'Habis' : rp(p.harga)}</p>${p.ket ? `<p>${aman(p.ket)}</p>` : ''}<div><button class="utama" data-produk="${n}"><span>Pilih ukuran</span></button><button class="taut" data-lepas>Kembali</button></div>`; S.classList.add('dipilih');
    };
    tutup = () => { S.classList.remove('dipilih'); S.style.color = ''; tuju = null; };
    // Bagian berputar: tiap langkah barangnya berbalik menjadi barang berikutnya
    const L = P.slice(0, 5), B = $('#balik'), benda = $('#benda'); let tampil = -1; B.style.setProperty('--n', L.length); B.hidden = !L.length;
    benda.innerHTML = L.map((p, n) => `<span data-n="${n}">${rupa(p)}</span>`).join(''); $('#langkah').innerHTML = L.map((p, n) => `<div><h2>${aman(p.nama)}</h2><p>${aman(p.ket || '')}</p><button class="taut" data-produk="${n}">${p.habis ? 'Habis' : rp(p.harga)}</button></div>`).join(''); $('#titik').innerHTML = L.map(() => '<i></i>').join('');
    const K = $('.lekat', B), latar = n => { const w = warna[n]; if (w) { K.style.setProperty('--nada', w.latar); K.style.setProperty('--tulis', w.teks); } };
    G.babak('balik', B, p => {
      const akhir = G.antara(p, .9, 1), m = G.jepit(p / .9) * (L.length - 1), k = Math.floor(m), q = G.antara(m - k, .3, .9), f = (k + q) * 180, n = Math.min(L.length - 1, Math.round(f / 180));
      benda.style.setProperty('--y', (f - n * 180).toFixed(2)); benda.style.setProperty('--z', (1 + Math.sin(q * Math.PI) * .16).toFixed(3)); benda.style.setProperty('--jatuh', akhir.toFixed(3)); benda.style.opacity = 1 - G.antara(p, .955, .995); K.style.setProperty('--k', (akhir * 1.05).toFixed(3));
      if (n !== tampil) { tampil = n; for (const w of [benda, $('#langkah'), $('#titik')]) [...w.children].forEach((e, i) => e.classList.toggle('kini', i === n)); latar(n); } $('#langkah').style.opacity = 1 - akhir * 2;
    }, { diam: 0 });
    G.terbaca('cerita', $('#cerita'), C.tentang.teks);
    if (sudah) return; sudah = true; addEventListener('resize', () => window.putar.ukur());
    const cincin = $('#cincin'); let titik = null;
    G.seret(cincin, { mulai: () => { if (!S.classList.contains('dipilih')) { pegang = true; laju = 0; tuju = null; } }, gerak: dx => { if (pegang) { const d = dx * 90 / Math.max(120, Number(S.dataset.r)); sudut += d; laju = d / 16; } }, lepas: vx => { pegang = false; laju = G.jepit(vx * 90 / Math.max(120, Number(S.dataset.r)), -.5, .5); } });
    cincin.addEventListener('click', e => { const b = e.target.closest('.gantung'), k = S.getBoundingClientRect(); if (b) { titik = b; buka(b, e.clientX ? e.clientX - k.left : 0, e.clientY ? e.clientY - k.top : 0); } else if (S.classList.contains('dipilih')) tutup(); });
    S.addEventListener('click', e => { if (e.target.closest('[data-lepas]')) { tutup(); if (titik) titik.focus({ preventScroll: true }); } }); addEventListener('keydown', e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) tutup(); });
    let goyang = 0; G.tiap('cincin', dt => {
      if (!G.tampak(S)) return; const lama = sudut; if (tuju != null) sudut = G.kejar(sudut, tuju, dt, 190); else if (!pegang) { laju = G.kejar(laju, -.0085, dt, 900); sudut += laju * dt; }
      goyang = G.kejar(goyang, G.jepit((sudut - lama) / dt * 26, -9, 9), dt, 260); const r = Number(S.dataset.r); $('#poros').style.transform = `translateZ(${-r}px) rotateX(-5deg) rotateY(${sudut}deg)`;
      [...$('#poros').children].forEach((e, i) => { const c = Math.cos((sudut + i * 360 / N) * Math.PI / 180); e.style.setProperty('--s', goyang.toFixed(2)); if (!S.classList.contains('dipilih')) { e.style.setProperty('--o', (.16 + .84 * G.antara(c, -.5, .75)).toFixed(3)); e.style.zIndex = Math.round(c * 50 + 50); e.style.pointerEvents = c > .1 ? '' : 'none'; } });
    });
  };
})();
