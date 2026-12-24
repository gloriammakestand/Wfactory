(function () {
  const G = window.Gerak; let sudah = false, S = {}, maju = 0;
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa, susut } = u, P = C.produk, n = Math.min(7, P.length), L = P.slice(0, n), M = $('#meja'), B = $('#buku'), mati = u.gerak === 'mati'; M.hidden = !n; M.style.setProperty('--n', n); G.terbaca('cerita', $('#cerita'), C.tentang.teks); if (!n) return; if (mati) return G.diam(B, P.slice(0, 8), u); B.classList.remove('diam-isi');
    const foto = i => `<div class="hal" data-ke="${i}">${rupa(L[i]).replace(' loading="lazy"', '')}</div>`, tulis = i => { const p = L[i]; return `<div class="hal tulis" style="--muat:${susut(p.nama, 18)}"><h2>${aman(p.nama)}</h2><div><p>${aman(p.ket)}</p><span class="h">${p.habis ? 'Habis' : rp(p.harga)}</span><button class="taut" data-produk="${i}">${p.habis ? 'Lihat' : 'Pilih ukuran'}</button></div></div>`; }, sampul = `<div class="hal sampul" style="--mn:${susut(C.nama, 12)}">${aman(C.nama)}</div>`, diam = s => s.replace(/<button/g, '<button tabindex="-1"');
    // Lembar ke-i: depannya foto barang sebelumnya (atau sampul), belakangnya tulisan barang ke-i
    const strip = (d, b, k) => k > 5 ? '' : `<i style="--k:${k}"><span class="muka">${d}</span><span class="muka blk">${b}</span>${strip(d, b, k + 1)}</i>`;
    B.innerHTML = `<button class="alasnya" data-produk="${n - 1}" aria-label="${aman(L[n - 1].nama)}"><span class="muka">${foto(n - 1)}</span></button>` + L.map((p, i) => { const d = i ? foto(i - 1) : sampul, b = tulis(i); return `<div class="lembar"><div class="muka"${i ? ` data-produk="${i - 1}"` : ''}>${d}</div><div class="muka blk">${b}</div><div class="lipat" aria-hidden="true">${strip(d, diam(b), 0)}</div></div>`; }).join('');
    L.forEach((p, i) => G.nada(p).then(w => { if (w.tembus) $$(`[data-ke="${i}"]`).forEach(e => { e.classList.add('tembus'); e.style.background = w.latar; }); }));
    const E = $$('.lembar').map(e => ({ e, a: e.querySelector('.lipat>i'), i: [...e.querySelectorAll('.lipat i')] })), pilih = G.keterangan($('#ket'), L, u);
    const ukur = () => { const hp = innerWidth < 821, t = Math.round(Math.min(innerHeight * (hp ? .46 : .74), innerWidth * (hp ? .72 : .33) * 1.32)); S = { hp, t, w: Math.round(t / 1.32) }; M.style.setProperty('--w', S.w + 'px'); M.style.setProperty('--t', t + 'px'); }; ukur(); window.buku = { ukur };
    G.babak('meja', M, p => { maju = p; $('#kata').style.setProperty('--m', G.antara(p, .01, .08).toFixed(3)); }, { diam: 0, lama: 190 });
    G.tiap('buku', (dt, t) => {
      if (!G.tampak(M)) return; const m = maju * (n + .3), buka = G.antara(m, .1, .8), aktif = Math.round(m); B.style.setProperty('--x', (S.hp ? -S.w / 2 : G.campur(innerWidth * .08, 0, buka)).toFixed(1) + 'px'); pilih(m < .3 ? -1 : Math.min(n, Math.max(1, aktif)) - 1);
      E.forEach(({ e, a, i }, k) => {
        const f = G.antara(m - k, .08, .92), s = k === 0 && f < .02 ? 9 + Math.sin(t / 900) * 5 : f * 180, r = s * Math.PI / 180, geser = f > .001 && f < .999 || k === 0 && f < .999; e.style.visibility = Math.abs(k + .5 - m) > 1.9 ? 'hidden' : ''; e.classList.toggle('jalan', geser);
        e.style.transform = `translateZ(${(f > .5 ? k : n - k) * .6}px)` + (geser ? '' : ` rotateY(${-s}deg)`); if (!geser) return;
        // Ujung kertas tertinggal di belakang pangkalnya, jadi lembarnya melengkung
        const d = -Math.sin(r) * 9; a.style.transform = `rotateY(${-(s - d * 2.4)}deg)`; i.forEach((x, j) => { if (j) x.style.setProperty('--d', d.toFixed(2)); x.style.setProperty('--g', (Math.sin(r) * (.05 + .05 * j)).toFixed(3)); });
      });
    });
    if (sudah) return; sudah = true; addEventListener('resize', () => window.buku.ukur());
  };
})();
