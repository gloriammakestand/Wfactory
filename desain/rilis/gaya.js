(function () {
  let sudah = false, S = {};
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u, P = C.produk, G = $('#panggung');
    $('#gelap').innerHTML = $('#sorot').innerHTML = P[0] ? rupa(P[0]) : '';
    $('#rilisan').innerHTML = P.map((p, i) => {
      const n = p.stok > 0 ? Math.max(0, Math.min(100, p.sisa / p.stok * 100)) : null;
      return `<button class="lapis" data-produk="${i}" data-muncul style="--i:${Math.min(i, 6)};--p:${20 + (i % 3) * 13}%;--w:${/^#[0-9a-f]{6}$/i.test(p.warna) ? p.warna : '#888888'}"><span class="g">${rupa(p)}</span><span class="t"><h2>${aman(p.nama)}</h2>${p.ket ? `<p>${aman(p.ket)}</p>` : ''}<span class="h">${rp(p.harga)}</span>${n == null || p.habis ? '' : `<span class="stok" style="--n:${n}%"><i></i>Sisa ${Number(p.sisa)} dari ${Number(p.stok)}</span>`}<span class="aksi">${p.habis ? 'Sudah habis' : 'Pilih ukuran'}</span></span></button>`;
    }).join('');

    const arah = (x, y) => { const r = G.getBoundingClientRect(), b = $('#sorot').getBoundingClientRect(); G.style.setProperty('--x', x - r.left + 'px'); G.style.setProperty('--y', y - r.top + 'px'); $('#sorot').style.setProperty('--mx', x - b.left + 'px'); $('#sorot').style.setProperty('--my', y - b.top + 'px'); };
    const target = Date.parse(C.rilis), H = $('#hitung'); let lama = [];
    const detik = () => {
      const s = Math.floor((target - Date.now()) / 1000); H.classList.toggle('buka', !(s > 0));
      if (!(s > 0)) { H.textContent = 'Sudah dibuka'; return; }
      const v = [[Math.floor(s / 86400), 'hari'], [Math.floor(s / 3600) % 24, 'jam'], [Math.floor(s / 60) % 60, 'menit'], [s % 60, 'detik']];
      if (!$('b', H)) { H.innerHTML = v.map(x => `<div><b></b><small>${x[1]}</small></div>`).join(''); lama = []; }
      $$('b', H).forEach((e, i) => { const t = String(v[i][0]).padStart(2, '0'); if (lama[i] !== t) { e.innerHTML = `<i>${t}</i>`; lama[i] = t; } });
    };
    H.innerHTML = ''; detik(); clearInterval(S.jam); S.jam = setInterval(detik, 1000);
    const gulir = () => { if (u.gerak !== 'penuh') return; const L = $$('.lapis'); L.forEach((e, i) => { const n = L[i + 1]; if (!n) return; const d = n.getBoundingClientRect().top - e.getBoundingClientRect().top, t = e.offsetHeight; e.style.setProperty('--s', (1 - .06 * Math.min(1, Math.max(0, 1 - d / t))).toFixed(4)); }); };
    Object.assign(S, { arah, gulir, gerak: u.gerak, G, sentuh: 0 });
    // Tanpa kursor, lampu menyapu panggung sendiri
    const sapu = t => { S.raf = requestAnimationFrame(sapu); if (S.gerak === 'mati' || performance.now() - S.sentuh < 2500 || scrollY > innerHeight) return; const b = $('#sorot').getBoundingClientRect(); S.arah(b.left + b.width * (.5 + .27 * Math.sin(t / 1500)), b.top + b.height * (.46 + .2 * Math.cos(t / 2100))); };
    cancelAnimationFrame(S.raf); if (u.gerak === 'mati') { $('#sorot').style.setProperty('--besar', '200vmax'); } else { $('#sorot').style.removeProperty('--besar'); S.raf = requestAnimationFrame(sapu); }
    gulir();
    if (sudah) return; sudah = true;
    G.addEventListener('pointermove', e => { if (S.gerak === 'mati') return; S.sentuh = performance.now(); S.arah(e.clientX, e.clientY); });
    addEventListener('scroll', () => S.gulir(), { passive: true });
  };
})();
