(function () {
  const G = window.Gerak; let sudah = false, maju = 0, x = .5, y = .5, tx = .5, ty = .5, ada = 0, tahan = 0;
  const WARNA = 'uniform vec3 uTinta,uKertas;uniform vec2 uTitik;uniform float uKe,uJari,uSel,uFoto,uSkala;vec3 foto(vec2 q){return uKe<.5?texture2D(uA,q).rgb:texture2D(uB,q).rgb;}vec3 cetak(vec2 q){return mix(texture2D(uA,q).rgb,texture2D(uB,q).rgb,uT);}'
    + 'void main(){vec2 px=vec2(v.x,v.y)*uUkur;float s=uSel*uSkala;mat2 m=mat2(.927,.374,-.374,.927);vec2 g=m*px/s,c=(floor(g)+.5)*s,q=clamp((c*m)/uUkur,0.,1.);vec3 f=cetak(q);float l=dot(f,vec3(.3,.59,.11));l=smoothstep(.03,.97,l);'
    + 'float r=sqrt(1.-l)*.74*uJari,a=1.6/s,d=length(fract(g)-.5),t=smoothstep(r+a,r-a,d)*step(.02,r);vec3 k=mix(uKertas,uTinta,t);vec2 z=(px-uTitik*uUkur)/min(uUkur.x,uUkur.y);float b=1.-smoothstep(.0,.05,length(z)-uFoto+(d-.5)*.05);gl_FragColor=vec4(mix(k,foto(v),b),1.);}';
  window.Desain = (C, u) => {
    const { $ } = u, P = C.produk, L = P.slice(0, 5), M = $('#cetak'), mati = u.gerak === 'mati', akar = document.documentElement, daftar = [G.awal(C), ...L]; M.style.setProperty('--n', L.length); G.terbaca('cerita', $('#cerita'), C.tentang.teks);
    if (mati) return G.diam($('#ket'), P.slice(0, 8), u); $('#ket').classList.remove('diam-isi'); const [tinta, kertas] = G.gelapDulu(C.warna.teks, C.warna.latar), pilih = G.keterangan($('#ket'), L, u), lukis = G.pentas($('#kanvas'), $('#cadangan'), daftar, u, WARNA, { uTinta: G.warna(tinta), uKertas: G.warna(kertas) }, C.warna.kedua);
    G.babak('cetak', M, p => { maju = p; }, { diam: 0, lama: 190 });
    G.tiap('titik', (dt, t) => {
      if (!G.tampak(M)) return; tahan -= dt; ada = G.kejar(ada, tahan > 0 ? 1 : .0, dt, 420); x = G.kejar(x, tx, dt, 150); y = G.kejar(y, ty, dt, 150);
      // Tiap foto dibuka dari titik menjadi foto utuh, kembali menjadi titik, lalu titiknya berubah menjadi foto berikutnya
      const m = Math.min(daftar.length - .45, maju * daftar.length), i = Math.min(daftar.length - 1, Math.floor(m)), f = m - i, awal = i === 0, akhir = i === daftar.length - 1, campur = akhir ? 1 : G.antara(f, .74, 1), jadi = G.antara(f, awal ? .16 : .06, awal ? .4 : .3) * (1 - (akhir ? 0 : G.antara(f, .56, .76)));
      const kc = Math.max(jadi * 1.6, awal ? ada * .19 * (1 - jadi) : 0), a = awal && jadi < .05 ? x : .5, b = awal && jadi < .05 ? y : .45, d = Math.min(1.75, devicePixelRatio || 1), puncak = akhir ? 0 : Math.sin(campur * Math.PI); akar.classList.toggle('sudah', m > .3); pilih(i > 0 && (akhir || f < .82) ? i - 1 : f > .92 && !akhir ? i : -1);
      lukis(Math.min(i, daftar.length - 2), campur, t, { uKe: akhir ? 1 : 0, uJari: 1 + Math.sin(t / 1300) * .04, uSel: (innerWidth < 821 ? 8 : 11) + puncak * 9, uFoto: kc < .01 ? -.2 : kc, uTitik: [a, b], uSkala: d });
    });
    if (sudah) return; sudah = true; const ikut = e => { const r = $('#layar').getBoundingClientRect(), a = innerWidth < 821 ? 60 : 68; tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top - a) / (r.height - a); if (tahan <= 0 && ada < .05) { x = tx; y = ty; } tahan = 1600; }; $('#layar').addEventListener('pointermove', ikut, { passive: true }); $('#layar').addEventListener('pointerdown', ikut, { passive: true });
  };
})();
