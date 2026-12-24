(function () {
  const G = window.Gerak; let sudah = false, S = null, x = 0, y = 0, vx = 0, vy = 0, seret = false, jauh = 0, tikus = null, gulir = 0;
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u, P = C.produk, mati = u.gerak === 'mati', A = $('#lantai'), B = $('#bidang'), J = $('#hamparan'); J.hidden = !P.length; if (!P.length) return;
    // Petak berukuran campur. Bidangnya berulang, jadi ke mana pun digeser tidak pernah habis
    const susun = () => {
      const hp = innerWidth < 821, w = Math.min(innerWidth * (hp ? .56 : .215), innerHeight * .52), sela = w * (hp ? .13 : .16), K = hp ? 5 : 9, b = hp ? 6 : 6, L = [], t = w * 1.25, kw = w + sela, kt = t * .9 + sela, n = P.length;
      for (let k = 0; k < K; k++) for (let j = 0; j < b; j++) { const s = [1, .74, .88, .66][(k * 2 + j * 3) % 4]; L.push({ n: (k * 4 + j * 3 + (k % 2)) % n, x: k * kw, y: j * kt + (k % 2 ? kt * .5 : 0), s, d: .9 + ((k * 5 + j * 7) % 5) * .05 }); }
      A.style.setProperty('--w', w + 'px'); A.style.setProperty('--t', t + 'px'); const pakai = mati ? P.map((_, i) => ({ n: i, x: 0, y: 0, s: 1, d: 1 })) : L; B.innerHTML = pakai.map(o => `<button class="helai" data-produk="${o.n}" tabindex="${pakai.indexOf(o) < n ? 0 : -1}" aria-label="${aman(P[o.n].nama)}, ${P[o.n].habis ? 'habis' : rp(P[o.n].harga)}"><span class="g">${rupa(P[o.n])}</span></button>`).join('');
      S = { L, w, t, LW: K * kw, LT: b * kt, E: [...B.children], hp }; P.forEach((p, i) => { if (p.foto) G.periksa(p.foto).then(q => q.tembus && $$(`#bidang [data-produk="${i}"]`).forEach(e => e.classList.add('tembus'))); }); taruh();
    };
    const taruh = () => {
      if (mati) return; const z = G.campur(1, S.hp ? .5 : .42, G.antara(jauh, .04, .86)), pw = innerWidth / 2 / z + S.w, pt = innerHeight / 2 / z + S.t; B.style.transform = `scale(${z.toFixed(4)})`;
      S.L.forEach((o, i) => { const lw = S.LW, lt = S.LT; let a = ((o.x + x) % lw + lw) % lw - lw / 2, b = ((o.y + y) % lt + lt) % lt - lt / 2; const e = S.E[i], ada = Math.abs(a) < pw && Math.abs(b) < pt; if (!ada) { if (o.ada !== false) { e.style.visibility = 'hidden'; o.ada = false; } return; } if (o.ada === false) e.style.visibility = ''; o.ada = true; const d = Math.hypot(a / innerWidth, b / innerHeight) * z, s = o.s * (1.06 - Math.min(.3, d * .24)); e.style.transform = `translate3d(${(a - S.w / 2).toFixed(1)}px,${(b - S.t / 2).toFixed(1)}px,0) scale(${s.toFixed(3)})`; });
    };
    const label = $('#nama'); window.hampar = { susun }; susun(); G.babak('hamparan', J, (p, e) => { jauh = p; e.style.setProperty('--p', p.toFixed(3)); }, { diam: 0 }); G.terbaca('cerita', $('#cerita'), C.tentang.teks); if (mati) return; gulir = scrollY;
    G.tiap('hampar', (dt, t) => {
      document.documentElement.classList.toggle('pudar', J.getBoundingClientRect().bottom < 70); const ds = scrollY - gulir; gulir = scrollY; if (!G.tampak(A)) return; if (!seret) { vx = G.kejar(vx, -.028 - Math.sin(t / 5200) * .012, dt, 620); vy = G.kejar(vy, -.02, dt, 620); x += vx * dt; y += vy * dt; } y -= ds * .35; taruh();
      if (tikus && !seret && jauh < .5) { const e = document.elementFromPoint(tikus[0], tikus[1]), h = e && e.closest && e.closest('.helai'); if (h) { const p = P[h.dataset.produk]; if (label.dataset.n !== h.dataset.produk) { label.dataset.n = h.dataset.produk; label.textContent = `${p.nama}, ${p.habis ? 'habis' : rp(p.harga)}`; } label.style.transform = `translate(${tikus[0] + 16}px,${tikus[1] + 18}px)`; } label.classList.toggle('ada', !!h); } else label.classList.remove('ada');
      if (!S.hp) $$('.koleksi .kartu').forEach((e, i) => { if (!G.tampak(e)) return; const r = e.getBoundingClientRect(), k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; e.style.setProperty('--g', (k * [0, 70, 22, 104][i % 4]).toFixed(1)); });
    });
    if (sudah) return; sudah = true; let w = innerWidth; addEventListener('resize', () => { if (w !== innerWidth || innerWidth > 820) { w = innerWidth; window.hampar.susun(); } });
    const kali = () => 1 / G.campur(1, S.hp ? .5 : .42, G.antara(jauh, .04, .86)); G.seret(A, { sumbu: 'x', mulai: () => { seret = true; }, gerak: (dx, dy) => { x += dx * kali(); y += dy * kali(); }, lepas: (a, b) => { seret = false; vx = G.jepit(a, -2.4, 2.4); vy = G.jepit(b, -2.4, 2.4); } });
    A.addEventListener('pointermove', e => { tikus = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null; }, { passive: true }); A.addEventListener('pointerleave', () => { tikus = null; });
  };
})();
