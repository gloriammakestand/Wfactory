(function () {
  const G = window.Gerak; let sudah = false, S = {}, tikus = null, maju = 0;
  const lebar = (e, w) => { e.style.fontVariationSettings = `"wdth" ${w.toFixed(1)}`; };
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u, P = C.produk, M = $('#merek'), mati = u.gerak === 'mati', fotoHero = C.hero.foto || (P.find(p => p.foto) || {}).foto || '';
    // Nama panjang dibagi menjadi dua baris supaya hurufnya tetap besar
    const kata = String(C.nama).trim().split(/\s+/), nama = kata.length > 1 && C.nama.length > 7 ? [kata.slice(0, Math.ceil(kata.length / 2)).join(' '), kata.slice(Math.ceil(kata.length / 2)).join(' ')] : [C.nama]; let H = [];
    if (C.logo) M.innerHTML = `<img src="${aman(C.logo)}" alt="${aman(C.nama)}">`; else { M.innerHTML = nama.map(b => `<div class="${fotoHero ? 'berfoto' : ''}" aria-label="${aman(b)}">${[...b].map(h => `<i aria-hidden="true">${h === ' ' ? '&nbsp;' : aman(h)}</i>`).join('')}</div>`).join(''); if (fotoHero) $$('#merek>div').forEach(e => { e.style.backgroundImage = `url("${fotoHero.replace(/["\\\n]/g, '')}")`; }); }
    const L = P.slice(0, 7); $('#barisan').innerHTML = L.map((p, i) => { const k = p.nama.trim().split(/\s+/), t = Math.ceil(k.length / 2); return `<button class="baris" data-produk="${i}" aria-label="${aman(p.nama)}, ${p.habis ? 'habis' : rp(p.harga)}"><span class="k">${aman(k.slice(0, t).join(' '))}</span><span class="f">${rupa(p)}</span><span class="k">${aman(k.slice(t).join(' '))}</span><span class="h">${p.habis ? 'Habis' : rp(p.harga)}</span></button>`; }).join('');
    // Lebar tiap kata diukur sekali di dua ujung sumbu hurufnya, supaya tidak perlu mengukur ulang di setiap bingkai
    const ukur = () => {
      const W = M.clientWidth, T = M.clientHeight; H = $$('#merek>div').map((e, b, s) => { e.style.transform = 'none'; e.style.fontSize = '100px'; const I = [...e.children], baca = w => { I.forEach(i => lebar(i, w)); return I.map(i => i.getBoundingClientRect().width); }, a = baca(50), z = baca(150); return { e, I, a, z, W, T: T / s.length, y: b * T / s.length, w: I.map(() => 1) }; });
      const hp = innerWidth < 821, B = $$('.baris').map(e => { const K = $$('.k', e), t = e.clientHeight, f = Math.min(t * .92, innerWidth * (hp ? .13 : .11)); e.style.setProperty('--f', f + 'px'); const baca = w => K.map(k => { if (!k.textContent) return 0; k.style.transform = ''; lebar(k, w); return k.offsetWidth; }), a = baca(50), z = baca(150); return { e, K, a, z, W: innerWidth - 2 * parseFloat(getComputedStyle(e).paddingLeft) }; }); S = { H, B, hp }; merek(0, true); $$('.baris').forEach((e, i) => baris(i, .5));
    };
    const merek = (t, awal) => H.forEach((o, b) => {
      const n = o.I.length; let jumlah = 0; const bobot = o.I.map((_, i) => { const x = (i + .5) / n, c = tikus ? tikus[0] : .5 + .5 * Math.sin(t / 1900 + b * 1.7), d = (x - c) * 2.6; return .12 + Math.exp(-d * d); }); o.w = o.w.map((w, i) => awal ? bobot[i] : w + (bobot[i] - w) * .09); const maks = Math.max(...o.w); jumlah = 0;
      o.I.forEach((e, i) => { const k = G.jepit(o.w[i] / maks), l = o.a[i] + (o.z[i] - o.a[i]) * k; lebar(e, 50 + 100 * k); jumlah += l; }); const tinggi = o.T * (1 - G.antara(maju, .05, 1) * .82), sy = tinggi * .95 / 74, sx = o.W / jumlah; o.e.style.transform = `translate(0,${o.y * (1 - G.antara(maju, .05, 1) * .82) - 3 * sy}px) scale(${sx},${sy})`;
    });
    const baris = (i, p) => { const o = S.B[i]; if (!o) return; const buka = Math.sin(G.antara(p, .16, .5) * Math.PI / 2) * (1 - G.antara(p, .6, .96)), foto = buka * o.W * (S.hp ? .3 : .24), sela = (S.hp ? 5 : 14) + buka * (S.hp ? 5 : 10), sisa = o.W - foto - 2 * sela, a = o.a[0] + o.a[1], z = o.z[0] + o.z[1], k = G.jepit((sisa - a) / Math.max(1, z - a)), jadi = a + (z - a) * k, sx = sisa / Math.max(1, jadi); o.K.forEach(e => { lebar(e, 50 + 100 * k); e.style.transform = `scaleX(${sx.toFixed(4)})`; });
      o.K[0].style.marginRight = (o.a[0] + (o.z[0] - o.a[0]) * k) * (sx - 1) + 'px'; if (o.a[1]) o.K[1].style.marginRight = (o.a[1] + (o.z[1] - o.a[1]) * k) * (sx - 1) + 'px'; o.e.style.setProperty('--l', foto + 'px'); o.e.style.setProperty('--lf', o.W * (S.hp ? .3 : .24) + 'px'); o.e.style.setProperty('--m', sela + 'px'); o.e.style.setProperty('--o', 0); };
    window.aksara = { ukur }; ukur(); $$('.baris').forEach((e, i) => G.babak('baris' + i, e, p => baris(i, p), { jenis: 'lewat', diam: .5, lama: 70 }));
    G.babak('papannama', $('#papannama'), (p, e) => { maju = p; e.style.setProperty('--p', p.toFixed(3)); }, { diam: 0 });
    const sebar = $('#sebar'), kt = String(C.tentang.judul || '').split(/\s+/).filter(Boolean); sebar.setAttribute('aria-label', C.tentang.judul || ''); let n = 0; sebar.innerHTML = kt.map(k => `<span class="kt" aria-hidden="true">${[...k].map(h => { n++; return `<span class="hr" style="--x:${((n * 37) % 90) - 45};--y:${((n * 53) % 110) - 55};--r:${((n * 71) % 280) - 140}">${aman(h)}</span>`; }).join('')}</span>`).join(' ');
    G.babak('sebar', $('#tentang'), (p, e) => { e.style.setProperty('--b', G.antara(p, 0, .66).toFixed(4)); e.style.setProperty('--t', G.antara(p, .6, .82).toFixed(3)); }, { diam: 1 });
    if (!mati) G.tiap('merek', (dt, t) => { if (G.tampak($('#huruf'))) merek(t); }); if (sudah) return; sudah = true;
    for (const n of ['resize', 'huruf-siap']) addEventListener(n, () => window.aksara.ukur()); const h = $('#huruf'); h.addEventListener('pointermove', e => { tikus = [e.clientX / innerWidth, e.clientY / innerHeight]; }, { passive: true }); h.addEventListener('pointerleave', () => { tikus = null; });
  };
})();
