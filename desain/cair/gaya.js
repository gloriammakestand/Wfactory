(function () {
  const G = window.Gerak; let sudah = false, A = null, kini = -1, maju = 0, riak = 0, tikus = [.5, .5, 0], S = {};
  const VERTEKS = 'attribute vec2 a; varying vec2 v; void main(){ v=vec2(a.x*.5+.5,.5-a.y*.5); gl_Position=vec4(a,0.,1.); }';
  // Derau halus membentuk tepi cairan. Foto di dekat tepinya ikut terseret dan membias seperti dilihat lewat air
  const WARNA = `precision highp float; varying vec2 v; uniform sampler2D uA,uB; uniform vec2 uPa,uPb,uTitik; uniform float uM,uT,uR,uKuat;
  float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} float r(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
  void main(){ vec2 p=vec2(v.x*uR,v.y); float d=r(p*1.7+vec2(uT*.05,-uT*.09)), e=r(p*3.1-vec2(uT*.07,uT*.04)); vec2 k=vec2(v.x-uTitik.x,(v.y-uTitik.y)/uR); float j=length(k); vec2 g=normalize(k+1e-4)*sin(j*46.-uT*7.)*exp(-j*9.)*uKuat*.022;
    vec2 o=(vec2(d,e)-.5)*.012+g; float m=smoothstep(0.,1.,uM), tepi=d*.72+(1.-v.y)*.42; float batas=m*1.36-.12, c=smoothstep(batas-.012,batas+.012,tepi), dekat=exp(-abs(tepi-batas)*16.)*step(.001,m)*step(m,.999); vec2 s=vec2(d-.5,e-.5)*dekat*.32;
    vec3 a=texture2D(uA,(v+o+s)*uPa+(1.-uPa)*vec2(.5,.28)).rgb, b=texture2D(uB,(v+o-s*.8-(1.-m)*vec2(0.,.05))*uPb+(1.-uPb)*vec2(.5,.28)).rgb; vec3 w=mix(b,a,c); w+=dekat*dekat*.13; gl_FragColor=vec4(w,1.); }`;
  const isi = (rasio, bidang) => rasio > bidang ? [bidang / rasio, 1] : [1, rasio / bidang];
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u, P = C.produk, mati = u.gerak === 'mati', L = P.slice(0, C.hero.foto ? 5 : 6), F = [], K = $('#kolam');
    const baris = [{ judul: C.hero.judul || C.nama, awal: true }, ...(C.hero.foto ? L : L.slice(1)).map((p, i) => ({ p, n: C.hero.foto ? i : i + 1 }))]; K.style.setProperty('--n', baris.length);
    const gambar = [C.hero.foto ? `<img src="${aman(C.hero.foto)}" alt="" fetchpriority="high">` : L[0] ? rupa(L[0]).replace(' loading="lazy"', '') : '', ...baris.slice(1).map(b => rupa(b.p))], alamat = [C.hero.foto || (L[0] || {}).foto, ...baris.slice(1).map(b => b.p.foto)];
    $('#dasar').innerHTML = gambar.map(g => `<span>${g}</span>`).join('');
    $('#babakan').innerHTML = baris.map(b => b.awal ? `<div><h1>${aman(b.judul)}</h1><div><p>${aman(C.hero.teks || '')}</p><a class="taut" href="#koleksi">${aman(C.hero.tombol || 'Lihat koleksi')}</a></div></div>` : `<div style="--muat:${u.susut(b.p.nama, 24)}"><h2>${aman(b.p.nama)}</h2><div><p class="h">${b.p.habis ? 'Habis' : rp(b.p.harga)}</p><p>${aman(b.p.ket || '')}</p><button class="taut" data-produk="${b.n}">${b.p.habis ? 'Lihat' : 'Pilih ukuran'}</button></div></div>`).join('');
    if (!mati && !A) { A = G.gl($('#air'), VERTEKS, WARNA); if (A) { const { gl, P: q } = A; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const a = gl.getAttribLocation(q, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); } }
    const muat = i => { if (!A || F[i] || !alamat[i]) return; F[i] = 'antre'; G.muat(alamat[i]).then(m => { F[i] = A.tekstur(m); }).catch(() => { F[i] = null; alamat[i] = ''; }); }; S = { F }; if (!mati) { muat(0); muat(1); }
    const pilih = n => { if (n === kini && $('#babakan .kini')) return; kini = n; riak = 1; for (const w of [$('#babakan'), $('#dasar')]) [...w.children].forEach((e, i) => e.classList.toggle('kini', i === n)); }; pilih(Math.max(0, Math.min(kini, baris.length - 1)));
    G.babak('kolam', K, p => { maju = p * (baris.length - 1); $('#garis').style.setProperty('--p', p.toFixed(4)); pilih(Math.round(maju)); for (const i of [0, 1, 2]) muat(Math.floor(maju) + i); }, { diam: 0 });
    G.terbaca('cerita', $('#cerita'), C.tentang.teks); if (mati) { $('#air').hidden = true; return; } $('#air').hidden = false; let kuat = 0;
    G.tiap('air', (dt, t) => {
      riak = Math.max(0, riak - dt / 1100); $('#riakkuat').setAttribute('scale', (riak * riak * 90).toFixed(1)); if (!A || !G.tampak($('#permukaan'))) return; const i = Math.min(baris.length - 1, Math.floor(maju)), q = G.antara(maju - i, .22, .82), a = F[i], b = F[Math.min(baris.length - 1, i + 1)], ada = x => x && x !== 'antre'; $('#air').style.opacity = ada(a) && (q === 0 || ada(b)) ? 1 : 0; if (!ada(a)) return;
      const { gl, u: U } = A, [w, h] = A.ukuran(1.5), r = w / h; kuat = G.kejar(kuat, tikus[2], dt, 300); tikus[2] *= Math.exp(-dt / 420); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ada(b) ? b : a); gl.uniform1i(U('uA'), 0); gl.uniform1i(U('uB'), 1);
      gl.uniform2f(U('uPa'), ...isi(a.rasio, r)); gl.uniform2f(U('uPb'), ...isi((ada(b) ? b : a).rasio, r)); gl.uniform2f(U('uTitik'), tikus[0], tikus[1]); gl.uniform1f(U('uM'), ada(b) ? q : 0); gl.uniform1f(U('uT'), t / 1000 % 3600); gl.uniform1f(U('uR'), r); gl.uniform1f(U('uKuat'), kuat); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    if (sudah) return; sudah = true; const sentuh = e => { const r = $('#permukaan').getBoundingClientRect(); tikus = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, Math.min(1, tikus[2] + (e.type === 'pointerdown' ? .9 : .06))]; }; $('#permukaan').addEventListener('pointermove', sentuh, { passive: true }); $('#permukaan').addEventListener('pointerdown', sentuh, { passive: true });
    $('.koleksi .rak').addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && e.target.closest('.kartu') && !e.target.closest('.kartu').contains(e.relatedTarget)) riak = .75; });
  };
})();
