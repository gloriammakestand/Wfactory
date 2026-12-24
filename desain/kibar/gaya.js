(function () {
  const G = window.Gerak; let sudah = false, A = null, B = null, angin = .35, dorong = 0, S = {};
  const VERTEKS = `attribute vec2 a; uniform vec2 uLayar,uTitik,uUkuran; uniform float uT,uAngin,uFase,uAyun,uAngkat; uniform mediump float uMode; varying vec2 v; varying float l;
  void main(){ v=a; vec2 p=vec2((a.x-.5)*uUkuran.x,a.y*uUkuran.y); float k=pow(a.y,1.25), s1=a.x*4.6+a.y*3.4-uT*2.3+uFase, s2=a.x*2.1-a.y*5.2-uT*1.5+uFase*1.7, q=.25+uAngin;
    float d=(sin(s1)*.62+sin(s2)*.38)*k*q; l=(cos(s1)*.62*4.6+cos(s2)*.38*2.1)*k*q; p.x+=d*uUkuran.x*.055+k*uAngin*uUkuran.x*.05; p.y+=-abs(d)*uUkuran.y*.022;
    if(uAngkat>0.){ float n=uAngkat*uAngkat; p.y-=n*uUkuran.y*(1.25+.55*a.y+.2*sin(a.x*5.+uT)); p.x+=n*uUkuran.x*.16*sin(a.y*4.+uFase)*a.y; l+=uAngkat*2.4*cos(a.x*5.+a.y*3.+uT)*a.y; }
    float c=cos(uAyun),s=sin(uAyun); p=vec2(p.x*c-p.y*s,p.x*s+p.y*c); if(uMode>.5&&uMode<1.5)p+=vec2(.09,.05)*uUkuran.x;
    p+=uTitik; if(uMode>1.5)p=vec2(a.x*uLayar.x,uTitik.y+uUkuran.y*sin(a.x*3.1416)+(a.y-.5)*1.6+sin(a.x*9.+uT*1.6)*uAngin*2.); gl_Position=vec4(p.x/uLayar.x*2.-1.,1.-p.y/uLayar.y*2.,0.,1.); }`;
  const WARNA = `precision mediump float; varying vec2 v; varying float l; uniform sampler2D uFoto; uniform float uMode,uGelap; uniform vec2 uPotong; uniform vec4 uTinta;
  void main(){ vec2 t=(v-.5)*uPotong+.5; if(uMode>1.5){gl_FragColor=vec4(uTinta.rgb*uTinta.a,uTinta.a);return;} if(uMode>.5){float a=0.; for(int i=-2;i<3;i++)for(int j=-2;j<3;j++)a+=texture2D(uFoto,t+vec2(float(i),float(j))*.016).a; a*=.0044; gl_FragColor=vec4(0.,0.,0.,a);return;} vec4 c=texture2D(uFoto,t); float h=1.+l*uGelap; gl_FragColor=vec4(c.rgb*clamp(h,.55,1.22),c.a); gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(c.a)); }`;
  function kain(kanvas) {
    const g = G.gl(kanvas, VERTEKS, WARNA); if (!g) return null; const { gl, P, u } = g, K = 26, T = 30, t = [], n = [];
    for (let j = 0; j <= T; j++) for (let i = 0; i <= K; i++) t.push(i / K, j / T); for (let j = 0; j < T; j++) for (let i = 0; i < K; i++) { const o = j * (K + 1) + i; n.push(o, o + 1, o + K + 1, o + 1, o + K + 2, o + K + 1); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(t), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(n), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return { ...g, mulai(waktu) { g.ukuran(); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(u('uLayar'), kanvas.clientWidth, kanvas.clientHeight); gl.uniform1f(u('uT'), waktu / 1000); gl.uniform1f(u('uAngin'), angin); gl.uniform1f(u('uAngkat'), 0); },
      lukis(foto, x, y, w, h, { fase = 0, ayun = 0, mode = 0, angkat = 0, potong = [1, 1], gelap = .11 } = {}) { if (foto) gl.bindTexture(gl.TEXTURE_2D, foto); gl.uniform2f(u('uTitik'), x, y); gl.uniform2f(u('uUkuran'), w, h); gl.uniform1f(u('uFase'), fase); gl.uniform1f(u('uAyun'), ayun); gl.uniform1f(u('uMode'), mode); gl.uniform1f(u('uAngkat'), angkat); gl.uniform1f(u('uGelap'), gelap); gl.uniform2f(u('uPotong'), ...potong); gl.drawElements(gl.TRIANGLES, n.length, gl.UNSIGNED_SHORT, 0); },
      tinta(r) { gl.uniform4f(u('uTinta'), ...r); } };
  }
  const isi = (rasio, bidang) => rasio > bidang ? [bidang / rasio, 1] : [1, rasio / bidang];
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u, P = C.produk, L = P.slice(0, 8), J = $('#jemuran'), mati = u.gerak === 'mati', akar = document.documentElement; J.hidden = !L.length; J.style.setProperty('--n', Math.max(2.4, L.length * .62));
    if (!mati && !A) { A = kain($('#kain')); B = A && kain($('#spreikain')); }
    $('#tali').innerHTML = L.map((p, i) => `<button class="jemur${A && !mati ? '' : ' foto-saja'}" data-produk="${i}"><span class="b">${rupa(p).replace(' loading="lazy"', '')}</span><span class="n"><b>${aman(p.nama)}</b><span>${p.habis ? 'Habis' : rp(p.harga)}</span></span></button>`).join('');
    const E = $$('.jemur'), D = L.map((p, i) => ({ foto: null, s: 0, v: 0, fase: i * 2.1, potong: [1, 1], atas: 0 })), hero = C.hero.foto || ''; let lembar = null, maju = 0, angkat = 0;
    L.forEach((p, i) => { const batal = () => E[i] && E[i].classList.add('foto-saja'); if (!p.foto) return batal(); G.periksa(p.foto).then(x => { if (!x.tembus) E[i].firstElementChild.classList.add('kartu3'); if (!A || !x.img || mati) return batal(); try { D[i].foto = A.tekstur(x.img); D[i].atas = x.atas; D[i].potong = x.tembus ? [1, 1] : isi(D[i].foto.rasio, .8); } catch (e) { batal(); } }); });
    // Tanpa foto spanduk, kainnya polos bergaris halus dengan warna kedua
    const polos = () => { const k = document.createElement('canvas'), x = k.getContext('2d'); k.width = 1000; k.height = 640; x.fillStyle = (C.warna || {}).kedua || '#c4d3d6'; x.fillRect(0, 0, 1000, 640); x.fillStyle = '#ffffff2e'; for (let i = 0; i < 1000; i += 40) x.fillRect(i, 0, 12, 640); return k; };
    $('#lembar').innerHTML = hero ? `<img src="${aman(hero)}" alt="">` : ''; const Q = $('#sprei'); Q.classList.toggle('foto-saja', !B); if (!hero && B) lembar = B.tekstur(polos()); if (hero && B) G.muat(hero).then(i => { lembar = B.tekstur(i); }).catch(() => Q.classList.add('foto-saja'));
    const tinta = () => { const m = getComputedStyle(document.body).color.match(/[\d.]+/g).map(Number); return [m[0] / 255, m[1] / 255, m[2] / 255, .55]; }; let warnaTali = tinta();
    G.babak('jemuran', J, p => { maju = p; }, { diam: 0 }); G.babak('sprei', Q, (p, e) => { angkat = G.antara(p, .12, .92); e.style.setProperty('--p', angkat.toFixed(3)); }, { diam: 1 });
    const ukur = () => { const hp = innerWidth < 821, w = Math.min(innerWidth * (hp ? .74 : .28), innerHeight * (hp ? .31 : .46)); S = { hp, w, t: w * 1.25, jarak: w * (hp ? 1.2 : 1.34), awal: innerWidth * (hp ? .5 : .62), y: hp ? 82 : 104, lengkung: hp ? 18 : 34 }; $('#tali').style.setProperty('--w', w + 'px'); $('#tali').style.setProperty('--t', S.t + 'px'); warnaTali = tinta(); }; ukur(); window.kibar = { ukur };
    if (mati) return; G.tiap('kain', (dt, t) => {
      dorong = G.kejar(dorong, 0, dt, 700); angin = G.kejar(angin, .3 + .22 * Math.sin(t / 2700) * Math.sin(t / 1100) + Math.abs(G.laju) * 1.1 + Math.abs(dorong), dt, 420); const K = $('#jemuran .lekat'), W = innerWidth, akhir = (L.length - 1) * S.jarak + S.awal - W * .5, x0 = S.awal - maju * akhir;
      akar.classList.toggle('pudar', $('#sprei').getBoundingClientRect().top < 70);
      if (G.tampak(K)) {
        $('#kata').style.transform = `translateX(${-maju * akhir * .8}px)`; $('#kata').style.opacity = 1 - G.antara(maju, .1, .4) * .0; const tali = x => S.y + S.lengkung * Math.sin(G.jepit(x / W) * Math.PI); if (A) { A.mulai(t); A.tinta(warnaTali); A.lukis(null, 0, S.y, W, S.lengkung, { mode: 2 }); }
        D.forEach((d, i) => { const x = x0 + i * S.jarak, y = tali(x) - d.atas * S.t; d.v += ((-d.s * .000022) + (-G.laju * .00006 + dorong * .00001) * (1 + (i % 3) * .2)) * dt; d.v *= Math.exp(-dt / 900); d.s = G.jepit(d.s + d.v * dt, -.45, .45); const e = E[i]; if (!e) return; const ada = x > -S.w && x < W + S.w; e.style.visibility = ada ? '' : 'hidden'; if (!ada) return; e.style.transform = `translate(${x - S.w / 2}px,${y}px)`; e.style.setProperty('--s', d.s.toFixed(4)); if (d.foto && A) { const o = { fase: d.fase, ayun: d.s, potong: d.potong }; A.lukis(d.foto, x, y, S.w, S.t, { ...o, mode: 1 }); A.lukis(d.foto, x, y, S.w, S.t, o); } });
      }
      const Z = $('#sprei .lekat'); if (B && lembar && G.tampak(Z)) { B.mulai(t); const w = innerWidth * 1.06, h = Z.clientHeight * 1.04; if (angkat < .995) B.lukis(lembar, innerWidth / 2, -h * .02, w, h, { angkat, potong: isi(lembar.rasio, w / h), gelap: .05 + angkat * .07 }); }
    });
    if (sudah) return; sudah = true; addEventListener('resize', () => window.kibar.ukur()); let px = null; addEventListener('pointermove', e => { if (px != null) dorong = G.jepit(dorong + (e.clientX - px) * .0035, -1.3, 1.3); px = e.clientX; }, { passive: true });
  };
})();
