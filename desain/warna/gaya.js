(function () {
  const G = window.Gerak; let sudah = false, kini = 0, arah = 1, S = null, jeda = 0, wadah = null;
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u, P = C.produk, L = P.slice(0, 6), pentas = $('#pentas'), tokoh = $('#tokoh'), raksasa = $('#raksasa'), akar = document.documentElement; let W = [];
    if (kini >= L.length) kini = 0; pentas.hidden = tokoh.hidden = !L.length; if (!L.length) return;
    // Kata raksasa diambil dari kata terakhir nama barang, biasanya warna atau sifatnya
    const kata = p => { const k = String(p.nama || C.nama).trim().split(/\s+/); return k[k.length - 1]; };
    tokoh.innerHTML = L.map((p, n) => `<span class="${n === kini ? 'kini' : ''}">${rupa(p).replace(' loading="lazy"', '')}</span>`).join(''); $('#jejak').innerHTML = L.map((p, n) => `<button data-ke="${n}" aria-label="${aman(p.nama)}"><i></i></button>`).join('');
    const tulis = () => {
      const p = L[kini], w = W[kini] || { latar: 'var(--kedua)', teks: 'var(--teks)' }; akar.style.setProperty('--tulis', w.teks); akar.style.setProperty('--balik', w.balik || 'var(--latar)'); $$('#jejak button').forEach((e, i) => e.classList.toggle('kini', i === kini));
      $('#ket').innerHTML = `<h2>${aman(p.nama)}, ${p.habis ? 'habis' : rp(p.harga)}</h2><p>${aman(p.ket || '')}</p><button class="utama" data-produk="${kini}"><span>${p.habis ? 'Lihat' : 'Pilih ukuran'}</span></button>`;
      $('#layar').style.setProperty('--tk', $('#ket').offsetHeight + 'px'); $$('.kartu').forEach(e => e.classList.remove('tunggu')); wadah = null;
    };
    const tulisan = kelas => { const e = document.createElement('span'); e.className = kelas; const k = kata(L[kini]); G.huruf(e, k); e.style.setProperty('--tengah', (k.length - 1) / 2); raksasa.append(e); const ukur = () => { e.style.fontSize = '100px'; const l = e.offsetWidth || 1; e.style.fontSize = Math.min(innerHeight * (innerWidth < 821 ? .3 : .66), 100 * (raksasa.clientWidth * .95) / l) + 'px'; }; ukur(); e.ukur = ukur; return e; };
    const ganti = (n, a) => {
      n = (n + L.length) % L.length; if (n === kini || !W[n]) return; arah = a || (n > kini ? 1 : -1); const lama = kini, l = [...tokoh.children]; kini = n; jeda = 0; tokoh.style.setProperty('--arah', arah);
      if (G.mati()) { l.forEach((e, i) => { e.className = e.className.replace(/\b(kini|datang|hilang)\b/g, '') + (i === n ? ' kini' : ''); }); raksasa.innerHTML = ''; tulisan(''); $('#layar').style.setProperty('--nada', W[n].latar); return tulis(); }
      l.forEach((e, i) => { e.classList.remove('datang', 'hilang', 'kini'); void e.offsetWidth; if (i === lama) e.classList.add('hilang'); if (i === n) e.classList.add('kini', 'datang'); });
      const s = $('#sapuan'); $('#layar').style.setProperty('--nada', W[lama].latar); s.style.setProperty('--baru', W[n].latar); s.classList.remove('jalan-kanan', 'jalan-kiri'); void s.offsetWidth; s.classList.add(arah > 0 ? 'jalan-kanan' : 'jalan-kiri');
      [...raksasa.children].forEach(e => { if (e.classList.contains('pergi')) return e.remove(); e.className = 'pergi'; setTimeout(() => e.remove(), 900); }); tulisan('masuk'); tulis();
    };
    const ukur = () => { const hp = innerWidth < 821, w = Math.min(innerWidth * (hp ? .86 : .5), innerHeight * (hp ? .46 : .68)); tokoh.style.setProperty('--w', w + 'px'); S.w = w; S.y = innerHeight * (hp ? .435 : .53); [...raksasa.children].forEach(e => e.ukur && e.ukur()); };
    S = { ganti, ukur, L, tokoh }; raksasa.innerHTML = ''; tulisan(akar.classList.contains('ulang') ? '' : 'masuk'); tulis(); ukur(); document.fonts && document.fonts.ready.then(ukur);
    Promise.all(P.map(p => G.nada(p))).then(w => { W = w; $('#layar').style.setProperty('--nada', W[kini].latar); $$('#jejak i').forEach((e, i) => e.style.setProperty('--c', W[i].latar)); L.forEach((p, i) => { if (!W[i].tembus) tokoh.children[i].classList.add('kartu3'); }); S.W = W; rona(); tulis(); });
    const rona = () => $$('.koleksi .kartu').forEach(e => { const w = S.W && S.W[e.dataset.produk]; if (w) e.style.setProperty('--rona', w.latar); }); S.rona = rona;
    G.terbaca('cerita', $('#cerita'), C.tentang.teks); G.babak('besar', $('#tentang'), (p, e) => e.style.setProperty('--p', p.toFixed(3)), { jenis: 'lewat', diam: .5 });
    G.babak('pentas', pentas, p => { $('#layar').style.setProperty('--p', G.antara(p, .02, 1).toFixed(4)); }, { diam: 0 });
    // Barang di panggung melayang di atas halaman dan mendarat tepat di kartunya
    const letak = () => {
      if (!wadah || !wadah.isConnected) wadah = document.querySelector(`.koleksi .kartu[data-produk="${kini}"] .g`); const w = S.w, x0 = innerWidth / 2, y0 = S.y; let x = x0, y = y0, s = 1, t = 0;
      if (wadah) { const r = wadah.getBoundingClientRect(), cy = r.top + r.height / 2, henti = scrollY + cy - innerHeight * .56; t = G.jepit(scrollY / Math.max(1, henti)); const e = t ** 2.6; x = G.campur(x0, r.left + r.width / 2, e); y = G.campur(y0, cy, e); s = G.campur(1, r.width / w, G.jepit(t * 1.15) ** 1.7); }
      const sampai = t >= 1; if (tokoh.classList.contains('sampai') !== sampai) tokoh.classList.toggle('sampai', sampai); if (wadah) { const k = wadah.parentElement; if (k.classList.contains('tunggu') === sampai) k.classList.toggle('tunggu', !sampai); if (!sampai) k.classList.add('tampak'); }
      const ayun = Math.sin(t * Math.PI) * 9; tokoh.style.transform = `translate(${x - w * s / 2}px,${y - w * s * .625}px) scale(${s}) rotate(${ayun}deg)`; akar.classList.toggle('luar', pentas.getBoundingClientRect().bottom < 40);
    };
    S.letak = letak; if (G.mati()) { tokoh.style.transform = `translate(${innerWidth / 2 - S.w / 2}px,${S.y - S.w * .625}px)`; $$('.tunggu').forEach(e => e.classList.remove('tunggu')); } else G.tiap('tokoh', dt => { letak(); if (scrollY < 40 && !document.querySelector('dialog[open]') && (jeda += dt) > 4600) ganti(kini + 1, 1); });
    if (sudah) return; sudah = true; for (const n of ['resize', 'huruf-siap']) addEventListener(n, () => { S.ukur(); if (!G.mati()) S.letak(); });
    const lepas = v => { if (Math.abs(v) > .25) S.ganti(kini - Math.sign(v), -Math.sign(v)); }; G.seret($('#layar'), { lepas }); $('#maju').onclick = () => S.ganti(kini + 1, 1); $('#mundur').onclick = () => S.ganti(kini - 1, -1); $('#jejak').addEventListener('click', e => { const b = e.target.closest('[data-ke]'); if (b) S.ganti(Number(b.dataset.ke)); });
    addEventListener('keydown', e => { if (scrollY < innerHeight * .5 && !document.querySelector('dialog[open]') && /^Arrow(Left|Right)$/.test(e.key)) S.ganti(kini + (e.key === 'ArrowRight' ? 1 : -1), e.key === 'ArrowRight' ? 1 : -1); });
    new MutationObserver(() => S.rona()).observe($('.koleksi .rak'), { childList: true });
  };
})();
