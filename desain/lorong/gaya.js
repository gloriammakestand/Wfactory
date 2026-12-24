(function () {
  const G = window.Gerak; let sudah = false, S = {}, pandang = [0, 0], tuju = [0, 0], maju = 0;
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u, P = C.produk.slice(0, 14), R = $('#ruang'), J = $('#lorong'), mati = u.gerak === 'mati', papan = $('#papan'); J.hidden = !P.length; J.style.setProperty('--n', P.length);
    R.innerHTML = P.map((p, i) => `<button class="dinding" data-produk="${i}" aria-label="${aman(p.nama)}, ${p.habis ? 'habis' : rp(p.harga)}"><span class="g">${rupa(p)}</span></button>`).join('') + '<i class="kusen"></i>'.repeat(P.length + 1); const E = $$('.dinding'); let dekat = -1;
    // Foto berselang kiri dan kanan. Sesekali satu foto menggantung tinggi atau rendah supaya lorongnya tidak kaku
    const ukur = () => {
      const hp = innerWidth < 821, w = Math.min(innerWidth * (hp ? .62 : .27), innerHeight * (hp ? .4 : .5)), sisi = Math.max(w * .56, innerWidth * (hp ? .36 : .3)), jarak = hp ? 520 : 620, M = hp ? 620 : 900, jauh = P.length * jarak + 900; S = { w, jarak, M, jauh, hp }; $('#mata').style.setProperty('--mata', M + 'px'); R.style.setProperty('--w', w + 'px');
      E.forEach((e, i) => { const k = i % 2 ? 1 : -1, y = [0, -.1, .1, .04, -.07][i % 5] * innerHeight, z = -(i + 1) * jarak; e.style.setProperty('--x', k * sisi + 'px'); e.style.setProperty('--y', y + 'px'); e.style.setProperty('--z', z + 'px'); e.style.setProperty('--r', -k * (hp ? 30 : 34) + 'deg'); });
      $$('.kusen').forEach((e, i) => { e.style.setProperty('--l', sisi * 3.5 + 'px'); e.style.setProperty('--k', innerHeight * 1.24 + 'px'); e.style.setProperty('--z', -(i + .5) * jarak + 'px'); });
    }; ukur(); window.lorong = { ukur };
    const lihat = n => { if (n === dekat) return; dekat = n; papan.classList.add('ganti'); clearTimeout(S.jam); S.jam = setTimeout(() => { const p = P[n]; papan.innerHTML = p ? `<b>${aman(p.nama)}</b><span>${p.habis ? 'Habis' : rp(p.harga)}</span><button class="taut" data-produk="${n}">${p.habis ? 'Lihat' : 'Pilih ukuran'}</button>` : ''; papan.classList.remove('ganti'); }, 220); };
    G.babak('lorong', J, p => {
      maju = G.jepit(p / .9) * S.jauh; const pintu = G.antara(p, .87, .995), q = $('#pintu'); q.classList.toggle('buka', pintu > 0); q.style.setProperty('--b', pintu.toFixed(4)); $('#kata').style.setProperty('--m', G.jepit(maju / (S.jarak * .9)).toFixed(3)); R.style.setProperty('--jelas', G.campur(.3, 1, G.jepit(maju / (S.jarak * .8))).toFixed(3)); $('#kata').style.visibility = maju > S.jarak ? 'hidden' : '';
      $$('.kusen').forEach((e, i) => { const z = maju - (i + .5) * S.jarak; e.style.setProperty('--o', z > S.M * .7 ? 0 : (G.jepit((z + S.jarak * 7) / (S.jarak * 6)) * (1 - pintu)).toFixed(3)); });
      let n = -1, d = 1e9; E.forEach((e, i) => { const z = maju - (i + 1) * S.jarak, o = z > S.M * .82 ? 0 : G.jepit((z + S.jarak * 5.2) / (S.jarak * 3.4)); e.style.setProperty('--o', o.toFixed(3)); e.style.visibility = o ? '' : 'hidden'; const j = Math.abs(z + S.jarak * .12); if (z < S.M * .42 && j < d) { d = j; n = i; } }); lihat(maju < S.jarak * .55 || pintu > 0 ? -1 : n);
    }, { diam: 0, lama: 170 });
    G.terbaca('cerita', $('#cerita'), C.tentang.teks); if (mati) return;
    G.tiap('lorong', (dt, t) => { document.documentElement.classList.toggle('pudar', J.getBoundingClientRect().bottom < 70); if (!G.tampak(J)) return; pandang = pandang.map((v, i) => G.kejar(v, tuju[i] + Math.sin(t / (3100 + i * 900)) * .12, dt, 380)); R.style.transform = `translateZ(${maju}px) translate3d(${-pandang[0] * 60}px,${-pandang[1] * 34 + Math.sin(maju / 210) * 7}px,0)`; $('#mata').style.perspectiveOrigin = `${50 + pandang[0] * 9}% ${50 + pandang[1] * 7}%`; });
    if (sudah) return; sudah = true; addEventListener('resize', () => window.lorong.ukur()); addEventListener('pointermove', e => { if (e.pointerType === 'mouse') tuju = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
  };
})();
