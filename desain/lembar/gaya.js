(function () {
  let sudah = false, akhir = 0;
  window.Desain = (C, u) => {
    const { $, aman, rp, rupa } = u, P = C.produk;
    $('#judul').innerHTML = String(C.hero.judul || C.nama).split(/\s+/).map((k, i) => `<span><i style="--i:${i}">${aman(k)}</i></span>`).join(' ');
    const isi = (id, p) => { const e = $(id); e.hidden = !p; e.innerHTML = p ? rupa(p) : ''; };
    isi('#tirai1', P[0]); isi('#tirai2', P[1]);
    // Ukuran dan ketinggian tiap halaman lookbook sengaja tidak seragam
    const irama = [['34vw', '4/5', '0'], ['24vw', '1/1', '9vh'], ['42vw', '5/4', '-5vh'], ['26vw', '4/5', '6vh'], ['36vw', '1/1', '-3vh']];
    const dasar = ['var(--kedua)', 'var(--latar)', 'color-mix(in srgb,var(--kedua) 55%,var(--aksen))'];
    $('#jalur').innerHTML = P.slice(0, 7).map((p, i) => { const [l, r, n] = irama[i % 5]; return `<button class="lembar" data-produk="${i}" style="--l:${l};--r:${r};--n:${n};--b:${dasar[i % 3]}"><span class="g">${rupa(p)}</span><span class="c"><strong>${aman(p.nama)}</strong><span>${rp(p.harga)}</span></span></button>`; }).join('');
    $('#rak').innerHTML = P.map((p, i) => `<button class="barang" data-produk="${i}" data-muncul style="--p:${[70, 34, 52][i % 3]}%;--t:${i % 3}"><span class="g">${rupa(p)}</span><span class="n"><span style="white-space:normal">${aman(p.nama)}</span><span>${p.habis ? 'Habis' : rp(p.harga)}</span></span>${p.label ? `<small>${aman(p.label)}</small>` : ''}</button>`).join('');
    const c = $('#cerita'); c.dataset.muncul = ''; c.innerHTML = String(C.tentang.teks || '').split(/\s+/).map((k, i) => `<span style="--i:${i}">${aman(k)}</span>`).join(' ');
    const L = $('#lookbook'), J = $('#jalur');
    const ukur = () => { const aktif = innerWidth > 760 && u.gerak !== 'mati'; J.style.transform = ''; L.style.setProperty('--tinggi', aktif ? `${J.scrollWidth - innerWidth + innerHeight}px` : 'auto'); gulir(); };
    const gulir = () => {
      const y = scrollY; $('.atas').classList.toggle('sembunyi', y > akhir && y > 300); akhir = y;
      if (innerWidth <= 760 || u.gerak === 'mati') return;
      const r = L.getBoundingClientRect(), n = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      J.style.transform = `translateX(${-n * (J.scrollWidth - innerWidth)}px)`; L.style.setProperty('--maju', n);
    };
    window.lembar = { ukur, gulir }; ukur();
    if (!sudah) { sudah = true; addEventListener('scroll', () => window.lembar.gulir(), { passive: true }); addEventListener('resize', () => window.lembar.ukur()); addEventListener('huruf-siap', () => window.lembar.ukur()); }
  };
})();
