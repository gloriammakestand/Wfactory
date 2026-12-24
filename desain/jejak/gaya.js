(function () {
  const G = window.Gerak; let sudah = false, S = {}, lalu = null, diam = 0, ke = 0, urut = 1, tetikus = null, posisi = [0, 0], tunjuk = -1, kini = -1;
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u, P = C.produk, n = P.length, J = $('#jejak'), I = $('#intip'), D = $('#daftar'), mati = u.gerak === 'mati'; G.terbaca('cerita', $('#cerita'), C.tentang.teks); kini = -1;
    $('#baris').innerHTML = P.slice(0, 9).map((p, i) => `<button data-produk="${i}"><b>${aman(p.nama)}</b><span>${p.habis ? 'Habis' : rp(p.harga)}</span></button>`).join(''); I.innerHTML = P.slice(0, 9).map(p => `<span>${rupa(p)}</span>`).join(''); D.hidden = !n;
    if (mati) return G.diam(J, P.slice(0, 8), u); J.classList.remove('diam-isi');
    J.innerHTML = Array.from({ length: n ? 11 : 0 }, (_, i) => `<button class="jj" tabindex="-1" data-produk="${i % n}" aria-label="${aman(P[i % n].nama)}">${rupa(P[i % n]).replace(' loading="lazy"', '')}</button>`).join('');
    const ukur = () => { const hp = innerWidth < 821; S = { hp, w: Math.round(Math.min(innerWidth * (hp ? .38 : .165), innerHeight * .34)) }; document.documentElement.style.setProperty('--w', S.w + 'px'); }; ukur(); const E = $$('.jj'), B = $$('#baris>button'), F = [...I.children];
    // Satu foto diletakkan setiap kali geraknya cukup jauh, lalu memudar sambil jatuh sedikit
    const taruh = (x, y, dx = 0, dy = 0) => {
      const e = E[ke++ % E.length]; if (!e) return; const w = S.w, h = w * 1.25, r = (Math.sin(ke * 2.4) * 7).toFixed(1), a = `translate(${x - w / 2}px,${y - h / 2}px) rotate(${r}deg)`; e.style.zIndex = urut++; e.getAnimations().forEach(z => z.cancel()); e.classList.add('ada');
      e.animate([{ opacity: 0, transform: `translate(${x - w / 2 - dx}px,${y - h / 2 - dy}px) rotate(${r * 2}deg) scale(.55)` }, { opacity: 1, transform: a + ' scale(1)', offset: .22, easing: 'linear' }, { opacity: 1, transform: a + ' scale(1)', offset: .68, easing: 'cubic-bezier(.5,0,.9,.4)' }, { opacity: 0, transform: `translate(${x - w / 2}px,${y - h / 2 + 90}px) rotate(${r * 1.4}deg) scale(.82)` }], { duration: 2100, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => e.classList.remove('ada');
    };
    const lewat = (x, y) => { if (!lalu) { lalu = [x, y]; return; } const dx = x - lalu[0], dy = y - lalu[1]; if (Math.hypot(dx, dy) < S.w * (S.hp ? .52 : .6)) return; lalu = [x, y]; taruh(x, y, dx, dy); }; window.jejak = { lewat, sentuh: () => { diam = 0; } };
    G.tiap('jejak', (dt, t) => {
      const L = $('#lapang'); if (G.tampak(L)) { diam += dt; if (diam > 1100) { const s = t / 1500, W = innerWidth, H = innerHeight; lewat(W * (.5 + .38 * Math.sin(s * 1.1)), H * (.54 + .3 * Math.sin(s * 1.73 + .6))); } }
      if (!G.tampak(D)) { I.classList.remove('ada'); return; } const r = D.getBoundingClientRect(), tengah = innerHeight * .5; let i = tunjuk; if (!tetikus) { i = -1; let d = 1e9; B.forEach((b, j) => { const q = b.getBoundingClientRect(), z = Math.abs(q.top + q.height / 2 - tengah); if (z < d) { d = z; i = j; } }); if (r.top > innerHeight * .62 || r.bottom < innerHeight * .36) i = -1; }
      I.classList.toggle('ada', i >= 0); D.classList.toggle('pilih', i >= 0); if (i >= 0 && i !== kini) { B.forEach((b, j) => b.classList.toggle('kini', j === i)); F.forEach((f, j) => { f.classList.toggle('lalu', j === kini); f.classList.toggle('kini', j === i); }); kini = i; }
      const X = tetikus ? tetikus[0] + S.w * .75 : innerWidth - S.w * .62 - 18, Y = tetikus ? tetikus[1] : tengah - S.w * .68 - 30, a = posisi[0]; posisi = [G.kejar(posisi[0], X, dt, 130), G.kejar(posisi[1], Y, dt, 130)]; I.style.transform = `translate(${posisi[0] - S.w / 2}px,${posisi[1] - S.w * .62}px) rotate(${G.jepit((posisi[0] - a) * .5, -9, 9).toFixed(2)}deg)`;
    });
    if (sudah) return; sudah = true; addEventListener('resize', ukur); const L = $('#lapang'), g = e => { diam = 0; const r = L.getBoundingClientRect(); window.jejak.lewat(e.clientX - r.left, e.clientY - r.top); }; L.addEventListener('pointermove', g, { passive: true }); L.addEventListener('pointerdown', g, { passive: true });
    D.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; if (!tetikus) posisi = [e.clientX + S.w * .75, e.clientY]; tetikus = [e.clientX, e.clientY]; const b = e.target.closest('[data-produk]'); tunjuk = b ? Number(b.dataset.produk) : -1; }); D.addEventListener('pointerleave', () => { tunjuk = -1; });
  };
})();
