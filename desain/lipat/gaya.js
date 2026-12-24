(function () {
  const G = window.Gerak; let sudah = false, S = {}, maju = 0, sudut = 86, tikus = 0, lebar = 0;
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u, P = C.produk, mati = u.gerak === 'mati', H = $('#harmonika'), hero = C.hero.foto ? `<img src="${aman(C.hero.foto)}" alt="" fetchpriority="high">` : P[0] ? rupa(P[0]).replace(' loading="lazy"', '') : '', L = P.slice(0, 5), J = $('#lipatan');
    const susun = () => { const n = innerWidth < 821 ? 5 : 9, W = H.clientWidth, s = Math.ceil(W / n); lebar = s; H.innerHTML = Array.from({ length: n }, (_, i) => `<div class="bilah" style="--i:${i};--n:${n};--s:${s}px">${hero}</div>`).join(''); const hp = innerWidth < 821; J.style.setProperty('--w', Math.min(innerWidth * (hp ? .8 : .42), innerHeight * (hp ? .46 : .62)) + 'px'); lukis(mati ? 0 : sudut); };
    // Bilah genap menjauh, bilah ganjil kembali, sehingga lipatannya bersambung seperti harmonika
    const lukis = d => { const r = d * Math.PI / 180, c = Math.cos(r), s = lebar, n = H.children.length, awal = (H.clientWidth - n * s * c) / 2; [...H.children].forEach((e, i) => { const genap = i % 2 === 0; e.style.transformOrigin = genap ? '0 50%' : '100% 50%'; e.style.transform = `translateX(${genap ? awal + i * s * c : awal + (i + 1) * s * c - s}px) rotateY(${genap ? d : -d}deg)`; e.style.setProperty('--g', (Math.sin(r) * (genap ? .8 : .7)).toFixed(3)); }); };
    S = { susun, lukis }; susun(); G.babak('pembuka', $('#pembuka'), (p, e) => { maju = p; e.style.setProperty('--p', G.antara(p, .05, .8).toFixed(4)); }, { diam: 0 }); G.terbaca('cerita', $('#cerita'), C.tentang.teks);
    J.hidden = !L.length; J.style.setProperty('--k', L.length); const sisi = (k, p) => `<span class="sisi ${k}"><i>${rupa(p)}</i><i class="blk"></i></span>`;
    $('#peta').innerHTML = L.map((p, i) => `<button class="peta" data-produk="${i}" aria-label="${aman(p.nama)}">${['kiri', 'kanan'].map(k => `<span class="kolom ${k}">${sisi('t', p) + sisi('a', p) + sisi('z', p)}</span>`).join('')}</button>`).join('');
    $('#keterangan').innerHTML = L.map((p, i) => `<div><h2>${aman(p.nama)}</h2><p>${aman(p.ket || '')}</p><span class="h">${p.habis ? 'Habis' : rp(p.harga)}</span><button class="taut" data-produk="${i}">${p.habis ? 'Lihat' : 'Pilih ukuran'}</button></div>`).join(''); const E = $$('.peta'), T = [...$('#keterangan').children];
    G.babak('lipatan', J, p => {
      if (mati) return; const m = p * (L.length - .28); E.forEach((e, i) => { const x = m - i, masuk = i ? G.antara(x, -.6, -.16) : 1, keluar = i === L.length - 1 ? 0 : G.antara(x, .5, .88), buka = i ? G.antara(x, -.26, .1) : 1, tutup = i === L.length - 1 ? 0 : G.antara(x, .46, .72), b = Math.min(buka, 1 - tutup), c = Math.min(i ? G.antara(x, -.06, .26) : 1, i === L.length - 1 ? 1 : 1 - G.antara(x, .4, .58));
        e.style.setProperty('--b', b.toFixed(4)); e.style.setProperty('--c', c.toFixed(4)); e.style.setProperty('--y', ((1 - masuk) * 95 - keluar * 105).toFixed(2) + 'svh'); e.style.visibility = masuk > 0 && keluar < 1 ? '' : 'hidden'; T[i].classList.toggle('kini', (i ? x > -.16 : true) && (i === L.length - 1 || x < .56)); });
    }, { diam: 0 });
    if (mati) return; G.tiap('harmonika', (dt, t) => { if (!G.tampak(H)) return; const tuju = G.campur(17 + tikus * 9 + Math.sin(t / 1700) * 2.4, 0, G.antara(maju, .04, .62)); sudut = G.kejar(sudut, tuju, dt, sudut > 40 ? 620 : 260); lukis(sudut); });
    if (sudah) return; sudah = true; let w = innerWidth; addEventListener('resize', () => { if (w !== innerWidth || innerWidth > 820) { w = innerWidth; S.susun(); } }); addEventListener('pointermove', e => { if (e.pointerType === 'mouse') tikus = e.clientX / innerWidth * 2 - 1; }, { passive: true });
  };
})();
