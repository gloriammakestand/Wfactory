(function () {
  const G = window.Gerak; let sudah = false, maju = 0, x = .7, y = .4, tx = .7, ty = .4, ada = 0, tahan = 0;
  const WARNA = 'uniform float uKuat,uRusuk,uAda;uniform vec2 uTitik;void main(){float w=uUkur.x/uRusuk,c=floor(v.x*uRusuk),f=fract(v.x*uRusuk),l=f-.5;vec2 z=(v-uTitik)*vec2(uUkur.x/uUkur.y,1.);float b=uAda*(1.-smoothstep(.08,.34,length(z))),k=uKuat*(1.-b);'
    // Setiap rusuk kaca membelokkan foto, dan membalik ke foto berikutnya sedikit lebih lambat dari rusuk sebelumnya
    + 'float n=c/uRusuk,t=smoothstep(0.,1.,clamp(uT*1.7-n*.7,0.,1.));float s=l*k*(2.6+1.4*sin(n*9.+uWaktu*.3))/uRusuk*2.4+sin(l*3.1416)*k*.012;vec2 p=vec2(clamp(v.x+s,0.,1.),v.y);vec3 A=texture2D(uA,vec2(clamp(p.x+t*.16,0.,1.),p.y)).rgb,B=texture2D(uB,vec2(clamp(p.x-(1.-t)*.16,0.,1.),p.y)).rgb;float g=step(1.-t,f)*k+t*(1.-k);vec3 o=mix(A,B,clamp(t<=0.?0.:t>=1.?1.:g,0.,1.));'
    + 'float q=abs(l)*2.;o+=k*(pow(q,9.)*.2*step(l,0.)-pow(q,7.)*.16*step(0.,l)+(1.-q)*.03);o*=1.-.42*smoothstep(.24,0.,v.y);o*=1.-.66*smoothstep(.36,1.,v.y)*(1.-.35*v.x);gl_FragColor=vec4(o,1.);}';
  window.Desain = (C, u) => {
    const { $ } = u, P = C.produk, L = P.slice(0, 6), M = $('#jendela'), mati = u.gerak === 'mati', daftar = [G.awal(C), ...L], N = daftar.length; M.style.setProperty('--n', L.length); G.terbaca('cerita', $('#cerita'), C.tentang.teks); if (mati) return G.diam($('#ket'), P.slice(0, 8), u); $('#ket').classList.remove('diam-isi'); G.kepala(M);
    const pilih = G.keterangan($('#ket'), L, u), lukis = G.pentas($('#kanvas'), $('#cadangan'), daftar, u, WARNA); G.babak('jendela', M, p => { maju = p; }, { diam: 0, lama: 170 });
    G.tiap('kaca', (dt, t) => {
      if (!G.tampak(M)) return; tahan -= dt; ada = G.kejar(ada, tahan > 0 ? 1 : 0, dt, 380); if (tahan <= 0) { tx = .5 + .34 * Math.sin(t / 3100); ty = .42 + .14 * Math.sin(t / 2300); } x = G.kejar(x, tx, dt, 170); y = G.kejar(y, ty, dt, 170);
      const m = Math.min(N - 1, maju * (N - .55)), i = Math.min(N - 2, Math.floor(m)), f = m - i, geser = G.antara(f, .5, 1), kuat = i === 0 && f < .5 ? 1 : i + f >= N - 1 ? 0 : Math.max(1 - G.antara(f, .06, .24), G.antara(f, .34, .54)); document.documentElement.classList.toggle('sudah', m > .45); pilih(m < .72 ? -1 : f > .72 ? i : i - 1);
      lukis(i, geser, t, { uKuat: kuat, uRusuk: innerWidth < 821 ? 11 : 24, uAda: Math.max(ada, i === 0 ? .85 : 0), uTitik: [x, y] });
    });
    if (sudah) return; sudah = true; const ikut = e => { const r = $('#layar').getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; tahan = 1500; }; $('#layar').addEventListener('pointermove', ikut, { passive: true }); $('#layar').addEventListener('pointerdown', ikut, { passive: true });
  };
})();
