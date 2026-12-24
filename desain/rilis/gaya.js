(function () {
  let sudah = false, S = {};
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u, P = C.produk, G = $('#panggung');
    $('#gelap').innerHTML = $('#sorot').innerHTML = P[0] ? rupa(P[0]) : '';
    $('#rilisan').innerHTML = P.map((p, i) => {
      const n = p.stok > 0 ? Math.max(0, Math.min(100, p.sisa / p.stok * 100)) : null;
      return `<button class="lapis" data-produk="${i}" data-muncul><span class="g">${rupa(p)}</span><span class="t"><h2>${aman(p.nama)}</h2>${p.ket ? `<p>${aman(p.ket)}</p>` : ''}<span class="h">${rp(p.harga)}</span>${n == null || p.habis ? '' : `<span class="stok" style="--n:${n}%"><i></i>Sisa ${Number(p.sisa)} dari ${Number(p.stok)}</span>`}<span class="taut">${p.habis ? 'Sudah habis' : 'Pilih ukuran'}</span></span></button>`;
    }).join('');

    const arah = (x, y) => { const r = G.getBoundingClientRect(), b = $('#sorot').getBoundingClientRect(); G.style.setProperty('--x', x - r.left + 'px'); G.style.setProperty('--y', y - r.top + 'px'); $('#sorot').style.setProperty('--mx', x - b.left + 'px'); $('#sorot').style.setProperty('--my', y - b.top + 'px'); };
    const target = Date.parse(C.rilis), H = $('#hitung');
    const detik = () => { const s = Math.floor((target - Date.now()) / 1000); H.hidden = !(target > 0); H.innerHTML = s > 0 ? [[Math.floor(s / 86400), 'hari'], [Math.floor(s / 3600) % 24, 'jam'], [Math.floor(s / 60) % 60, 'menit'], [s % 60, 'detik']].map(x => `<span><b>${String(x[0]).padStart(2, '0')}</b> ${x[1]}</span>`).join('') : '<b>Sudah dibuka</b>'; };
    detik(); clearInterval(S.jam); S.jam = setInterval(detik, 1000);
    // Tiap baju menyala saat mendekati tengah layar
    const gulir = () => $$('.lapis').forEach(e => { if (u.gerak === 'mati') return e.style.removeProperty('--s'); const r = e.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight / 2) / innerHeight; e.style.setProperty('--s', Math.min(1, Math.max(.12, 1.45 - d * 1.7)).toFixed(3)); });
    // Lampu bergerak halus menuju kursor. Tanpa kursor, ia menyapu panggung sendiri
    Object.assign(S, { arah, gulir, gerak: u.gerak, tuju: S.tuju || null, sentuh: S.sentuh || 0 });
    const sapu = t => {
      S.raf = requestAnimationFrame(sapu); if (scrollY > innerHeight) return; const b = $('#sorot').getBoundingClientRect();
      const T = S.tuju && performance.now() - S.sentuh < 2500 ? S.tuju : [b.left + b.width * (.5 + .2 * Math.sin(t / 2300)), b.top + b.height * (.44 + .13 * Math.cos(t / 3100))];
      S.kini = S.kini ? S.kini.map((v, i) => v + (T[i] - v) * .055) : T; S.arah(...S.kini);
    };
    cancelAnimationFrame(S.raf); if (u.gerak === 'mati') $('#sorot').style.setProperty('--besar', '400vmax'); else { $('#sorot').style.removeProperty('--besar'); S.raf = requestAnimationFrame(sapu); }
    gulir(); if (sudah) return; sudah = true;
    G.addEventListener('pointermove', e => { S.sentuh = performance.now(); S.tuju = [e.clientX, e.clientY]; });
    addEventListener('scroll', () => S.gulir(), { passive: true }); addEventListener('resize', () => S.gulir());
  };
})();
