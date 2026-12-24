(function () {
  const G = window.Gerak; let sudah = false; const Dunia = {};
  /* Fisika kecil: tiap benda adalah beberapa lingkaran yang menyatu, cukup untuk menumpuk, menggelinding, dan saling mendorong */
  function dunia(wadah) {
    const B = []; let W = 0, T = 0, lantai = true, pegang = null, sisa = 0, tidur = 0;
    const D = {
      B, wadah, lantai: v => { if (v !== lantai) { lantai = v; tidur = 0; } }, ukur: () => { W = wadah.clientWidth; T = wadah.clientHeight; tidur = 0; }, bangun: () => { tidur = 0; },
      tambah(e, w, h, lingkar, x, y, a) { const m = w * h / 9000, I = m * (w * w + h * h) / 13; B.push({ e, w, h, c: lingkar, x, y, a, vx: 0, vy: 0, va: 0, im: 1 / m, iI: 1 / I, m }); },
      langkah(dt) {
        const n = B.length, K = []; for (const b of B) { b.vy += .0021 * dt; b.vx *= .9995; b.va *= .998; const c = Math.cos(b.a), s = Math.sin(b.a); b.p = b.c.map(o => [o[0] * c - o[1] * s, o[0] * s + o[1] * c, o[2]]); }
        if (pegang) { const b = pegang.b, c = Math.cos(b.a), s = Math.sin(b.a), rx = pegang.x * c - pegang.y * s, ry = pegang.x * s + pegang.y * c; b.vx += ((pegang.tx - b.x - rx) * .012 - (b.vx - b.va * ry)) * .3; b.vy += ((pegang.ty - b.y - ry) * .012 - (b.vy + b.va * rx)) * .3; b.va += (rx * ((pegang.ty - b.y - ry)) - ry * ((pegang.tx - b.x - rx))) * 4e-8 * dt; b.va *= .97; }
        const titik = (a, b, nx, ny, d, ax, ay, bx, by) => K.push({ a, b, nx, ny, d, ax, ay, bx, by, jn: 0 });
        for (let i = 0; i < n; i++) { const b = B[i]; for (const q of b.p) { const x = b.x + q[0], y = b.y + q[1], r = q[2]; if (lantai && y + r > T) titik(b, null, 0, -1, y + r - T, q[0], q[1] + r); if (x - r < 0) titik(b, null, 1, 0, r - x, q[0] - r, q[1]); if (x + r > W) titik(b, null, -1, 0, x + r - W, q[0] + r, q[1]); }
          for (let j = i + 1; j < n; j++) { const c = B[j]; if (Math.abs(b.x - c.x) > (b.w + c.w) * .75 || Math.abs(b.y - c.y) > (b.h + c.h) * .75) continue; for (const q of b.p) for (const s of c.p) { const dx = b.x + q[0] - c.x - s[0], dy = b.y + q[1] - c.y - s[1], R = q[2] + s[2], l2 = dx * dx + dy * dy; if (l2 >= R * R) continue; const l = Math.sqrt(l2) || .01, nx = dx / l, ny = dy / l; titik(b, c, nx, ny, R - l, q[0] - nx * q[2], q[1] - ny * q[2], s[0] + nx * s[2], s[1] + ny * s[2]); } } }
        for (let u = 0; u < 7; u++) for (const k of K) {
          const { a, b, nx, ny } = k; let vx = a.vx - a.va * k.ay, vy = a.vy + a.va * k.ax; if (b) { vx -= b.vx - b.va * k.by; vy -= b.vy + b.va * k.bx; } const vn = vx * nx + vy * ny; if (!u) k.pantul = vn < -.25 ? -vn * .22 : 0;
          const ra = k.ax * ny - k.ay * nx, rb = b ? k.bx * ny - k.by * nx : 0, m = a.im + ra * ra * a.iI + (b ? b.im + rb * rb * b.iI : 0), dorong = Math.min(.28, Math.max(0, k.d - .6) * .014); let j = (-vn + k.pantul + dorong) / m; const lama = k.jn; k.jn = Math.max(0, lama + j); j = k.jn - lama; const tx = -ny, ty = nx, vt = vx * tx + vy * ty, ta = k.ax * ty - k.ay * tx, tb = b ? k.bx * ty - k.by * tx : 0; let g = -vt / (a.im + ta * ta * a.iI + (b ? b.im + tb * tb * b.iI : 0)); g = G.jepit(g, -.5 * k.jn, .5 * k.jn) * .7;
          const px = nx * j + tx * g, py = ny * j + ty * g; a.vx += px * a.im; a.vy += py * a.im; a.va += (k.ax * py - k.ay * px) * a.iI; if (b) { b.vx -= px * b.im; b.vy -= py * b.im; b.va -= (k.bx * py - k.by * px) * b.iI; }
        }
        let gerak = 0; for (const b of B) { b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; if (b.y < T + b.h * 2) gerak = Math.max(gerak, Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.va) * b.w * .5); if (b.y > T + b.h * 3) { b.vy = 0; b.y = T + b.h * 3; } } tidur = gerak < .03 && !pegang ? tidur + dt : 0;
      },
      maju(dt) { if (tidur > 500) return; sisa = Math.min(48, sisa + dt); while (sisa >= 8) { D.langkah(8); sisa -= 8; } D.gambar(); },
      gambar() { for (const b of B) b.e.style.transform = `translate3d(${(b.x - b.w / 2).toFixed(1)}px,${(b.y - b.h / 2).toFixed(1)}px,0) rotate(${b.a.toFixed(4)}rad)`; },
      hentak(v) { tidur = 0; for (const b of B) { b.vy -= v * (.6 + Math.random() * .7); b.va += (Math.random() - .5) * v * .006; } },
      pegang(b, x, y) { const c = Math.cos(-b.a), s = Math.sin(-b.a), dx = x - b.x, dy = y - b.y; pegang = { b, x: dx * c - dy * s, y: dx * s + dy * c, tx: x, ty: y }; tidur = 0; }, geser(x, y) { if (pegang) { pegang.tx = x; pegang.ty = y; tidur = 0; } }, lepas() { pegang = null; }
    }; D.ukur(); return D;
  }
  window.Desain = (C, u) => {
    const { $, $$, aman, rupa } = u, P = C.produk, mati = u.gerak === 'mati', A = $('#arena'), Z = $('#tentang');
    G.terbaca('cerita', $('#cerita'), C.tentang.teks); const kat = [...new Set(P.map(u.kategori).filter(Boolean))], kata = [...kat.map(k => ({ k, saring: 1 })), ...(C.pengumuman || []).slice(0, 4).map(k => ({ k })), ...(C.ukuran || []).slice(0, 5).map(k => ({ k }))];
    $('#pil').innerHTML = kata.map(o => o.saring ? `<a class="pil" href="#koleksi" data-saring="${aman(o.k)}">${aman(o.k)}</a>` : `<span class="pil">${aman(o.k)}</span>`).join('');
    const isi = () => {
      // Jumlah barang mengikuti ruang kosong di bawah judul, supaya tumpukannya tidak menutupi tulisan
      const hp = innerWidth < 821, w = Math.min(innerWidth * (hp ? .4 : .165), innerHeight * (hp ? .3 : .27)), W = A.clientWidth, kosong = A.getBoundingClientRect().bottom - $('.kata').getBoundingClientRect().bottom, n = mati ? Math.min(P.length, 9) : Math.min(P.length, hp ? 7 : 9, Math.max(3, Math.floor(W * kosong / (w * w * 1.5)))); A.style.setProperty('--w', w + 'px'); Z.style.setProperty('--t', (hp ? 52 : Math.min(104, innerWidth * .072)) + 'px');
      $('#benda').innerHTML = P.slice(0, n).map((p, i) => `<button class="bn" data-produk="${i}" aria-label="${aman(p.nama)}">${rupa(p).replace(' loading="lazy"', '')}</button>`).join(''); const E = $$('#benda>.bn'); P.slice(0, n).forEach((p, i) => { if (p.foto) G.periksa(p.foto).then(x => { if (!x.tembus && E[i]) E[i].classList.add('kartu3'); }); }); if (mati) return;
      const a = Dunia.a = dunia(A), h = w * 1.25, r = w * .235; E.forEach((e, i) => a.tambah(e, w, h, [[-w * .19, -h * .16, r], [w * .19, -h * .16, r], [-w * .15, h * .2, r], [w * .15, h * .2, r], [0, 0, r]], W * (.12 + .76 * ((i * .382) % 1)), -h * (.7 + i * .72), ((i * 37) % 100 - 50) / 70)); a.gambar();
      const b = Dunia.b = dunia(Z), F = $$('.pil'); F.forEach((e, i) => { const L = e.offsetWidth, t = e.offsetHeight, k = Math.max(1, Math.ceil((L - t) / (t * .42)) + 1); b.tambah(e, L, t, Array.from({ length: k }, (_, j) => [k > 1 ? -(L - t) / 2 + (L - t) * j / (k - 1) : 0, 0, t / 2]), G.jepit(Z.clientWidth * (.14 + .72 * ((i * .618) % 1)), L / 2, Math.max(L / 2, Z.clientWidth - L / 2)), -t * (1 + i * 1.5), ((i * 53) % 100 - 50) / 160); }); b.gambar(); Dunia.bJalan = false;
    }; isi(); Dunia.isi = isi; let buka = 0; G.babak('kotak', $('#kotak'), p => { buka = p; }, { diam: 0, lama: 30 }); if (mati) return;
    G.tiap('jatuh', dt => { document.documentElement.classList.toggle('pudar', Z.getBoundingClientRect().top < 70); const { a, b } = Dunia; a.lantai(buka < .34); if (G.tampak(A)) { if (Math.abs(G.laju) > .25 && buka < .3 && Math.random() < .12) a.hentak(Math.abs(G.laju) * .5); a.maju(dt); } const z = Z.getBoundingClientRect(); if (!Dunia.bJalan && z.top < innerHeight * .35) Dunia.bJalan = true; if (Dunia.bJalan && z.bottom > -100 && z.top < innerHeight) b.maju(dt); });
    if (sudah) return; sudah = true; let lebar = innerWidth, j = 0; addEventListener('resize', () => { clearTimeout(j); j = setTimeout(() => { if (innerWidth !== lebar) { lebar = innerWidth; Dunia.isi(); } else { Dunia.a.ukur(); Dunia.b.ukur(); } }, 160); }); addEventListener('huruf-siap', () => { if (!Dunia.bJalan) Dunia.isi(); });
    for (const [w, k] of [[A, 'a'], [Z, 'b']]) { let x = 0, y = 0; const letak = e => { const r = w.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top; }; G.seret(w, { mulai: e => { letak(e); const t = e.target.closest('.bn,.pil'), b = t && Dunia[k].B.find(o => o.e === t); if (b) Dunia[k].pegang(b, x, y); }, gerak: (dx, dy, e) => { letak(e); Dunia[k].geser(x, y); }, lepas: () => Dunia[k].lepas() }); }
  };
})();
