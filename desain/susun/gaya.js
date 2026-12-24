(function () {
  const G = window.Gerak;
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa, susut } = u, P = C.produk, L = P.slice(0, 7), w = C.warna, dasar = [[w.kedua, w.teks], [`color-mix(in srgb,${w.kedua} 38%,${w.latar})`, w.teks], [w.teks, w.latar], [`color-mix(in srgb,${w.aksen} 26%,${w.latar})`, w.teks]]; G.terbaca('cerita', $('#cerita'), C.tentang.teks);
    $('#tumpuk').innerHTML = `<article class="lembar buka"><div class="isi"><div class="t"><h1></h1><div><p>${aman(C.hero.teks)}</p><a class="taut" href="#koleksi">${aman(C.hero.tombol || 'Semua barang')}</a></div></div></div></article>` + L.map((p, i) => { const [l, h] = dasar[i % 4]; return `<article class="lembar" style="--l:${l};--h:${h};--muat:${susut(p.nama, 16)}"><div class="isi"><button class="g" data-produk="${i}" aria-label="${aman(p.nama)}">${rupa(p)}</button><div class="t"><h2>${aman(p.nama).split(' ').map(k => `<span><i>${k}</i></span>`).join(' ')}</h2><div><p>${aman(p.ket)}</p><span class="h">${p.habis ? 'Habis' : rp(p.harga)}</span><button class="taut" data-produk="${i}">${p.habis ? 'Lihat' : 'Pilih ukuran'}</button></div></div></div></article>`; }).join('');
    G.pecah($('.buka h1'), C.hero.judul || C.nama); const E = $$('.lembar'); L.forEach((p, i) => G.nada(p).then(n => { const g = E[i + 1].querySelector('.g'); g.style.setProperty('--w', n.latar); g.classList.toggle('tembus', n.tembus); })); if (u.gerak === 'mati') return; let q = [];
    G.tiap('susun', dt => {
      const T = $('#tumpuk'); if (!G.tampak(T)) return; const H = innerHeight, y = E.map(e => e.getBoundingClientRect().top), a = parseFloat(getComputedStyle(E[0]).top);
      E.forEach((e, i) => { const tutup = i < E.length - 1 ? 1 - G.jepit((y[i + 1] - a) / (H - a)) : 0, masuk = 1 - G.jepit((y[i] - a) / (H - a)); q[i] = q[i] === undefined ? tutup : G.kejar(q[i], tutup, dt, 90); const s = (i ? G.antara(masuk, .1, 1) : 1).toFixed(3); if (e.s !== s) { e.s = s; e.style.setProperty('--m', s); } const z = q[i].toFixed(3); if (e.z !== z) { e.z = z; e.style.setProperty('--q', z); e.style.visibility = q[i] > .998 && i < E.length - 2 ? 'hidden' : ''; } });
    });
  };
})();
