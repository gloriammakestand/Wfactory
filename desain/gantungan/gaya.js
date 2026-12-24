(function () {
  let sudah = false, S = {};
  const KAIT = '<svg class="kait" viewBox="0 0 200 74" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M86 16a14 14 0 1 1 16 14c-3 1-3 3-3 8L16 66h168L101 38"/></svg>';
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u, P = C.produk;
    $('#judul').innerHTML = String(C.hero.judul || C.nama).split(/\s+/).map((k, i) => `<span style="--i:${i}">${aman(k)}</span>`).join(' ');
    $('#tiang').innerHTML = P.map((p, i) => `<button class="gantung" data-produk="${i}" draggable="false">${KAIT}${rupa(p)}<span class="label">${aman(p.nama)}<span>${p.habis ? 'Habis' : rp(p.harga)}</span></span></button>`).join('');
    const beda = (a, b) => [1, 3, 5].reduce((t, i) => t + Math.abs(parseInt(a.substr(i, 2), 16) - parseInt((b || '#ffffff').substr(i, 2), 16)), 0);
    const w = ['kedua', 'teks', 'aksen'], pilih = (p, i) => [0, 1, 2].map(k => w[(i + k) % 3]).find(k => beda(C.warna[k], p.warna) > 120) || w[i % 3];
    $('#kotak').innerHTML = P.map((p, i) => { const n = pilih(p, i); return `<button class="dus" data-produk="${i}" data-muncul style="--w:var(--${n});--dw:var(--di-${n});--t:${i % 4}">${p.habis || p.label ? `<em>${aman(p.habis ? 'Habis' : p.label)}</em>` : ''}<span class="g">${rupa(p)}</span><strong>${aman(p.nama)}</strong><span class="h">${rp(p.harga)}</span></button>`; }).join('');
    $('#tumpuk').innerHTML = P.slice(0, 3).map((p, i) => `<div style="--n:${i - 1}">${rupa(p)}</div>`).join('');

    // Bandul sederhana: tiap baju punya sudut dan kecepatan sendiri
    const R = $('#rel'); S = { R, b: $$('.gantung', R).map((e, i) => ({ e, a: u.gerak === 'mati' ? 0 : (i % 2 ? 9 : -11), v: 0, k: 58 + (i * 7) % 18 })), x: R.scrollLeft, w: 0, jalan: false, gerak: u.gerak };
    bangun();
    if (sudah) return; sudah = true;
    let pegang = null, geser = 0;
    R.addEventListener('scroll', bangun, { passive: true });
    R.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { pegang = { x: e.clientX, s: R.scrollLeft }; geser = 0; } });
    addEventListener('pointermove', e => {
      if (pegang) { geser = Math.abs(e.clientX - pegang.x); R.classList.add('seret'); R.scrollLeft = pegang.s - (e.clientX - pegang.x); return; }
      const g = e.target.closest && e.target.closest('.gantung'); if (g && e.pointerType === 'mouse') { const o = S.b.find(x => x.e === g); if (o) { o.v += Math.max(-14, Math.min(14, e.movementX)) * -1.1; bangun(); } }
    });
    addEventListener('pointerup', () => { pegang = null; R.classList.remove('seret'); });
    R.addEventListener('click', e => { if (geser > 6) { e.stopPropagation(); e.preventDefault(); geser = 0; } }, true);
    document.addEventListener('masuk-keranjang', () => { const t = $('.tas-btn'); t.classList.remove('lompat'); void t.offsetWidth; t.classList.add('lompat'); });
  };
  function bangun() { if (S.gerak === 'mati' || S.jalan) return; S.jalan = true; S.w = performance.now(); S.x = S.R.scrollLeft; S.vx = 0; requestAnimationFrame(langkah); }
  function langkah(t) {
    const dt = Math.min(.034, (t - S.w) / 1000) || .016, x = S.R.scrollLeft, vx = (x - S.x) / dt, dorong = (vx - S.vx) * (S.gerak === 'halus' ? .018 : .05); let diam = true;
    S.w = t; S.x = x; S.vx = vx;
    for (const o of S.b) {
      o.v += dorong - o.k * o.a * dt - 1.5 * o.v * dt; o.v = Math.max(-190, Math.min(190, o.v)); o.a = Math.max(-34, Math.min(34, o.a + o.v * dt));
      o.e.style.setProperty('--a', o.a.toFixed(2) + 'deg'); if (Math.abs(o.v) > .25 || Math.abs(o.a) > .06) diam = false;
    }
    if (diam && Math.abs(vx) < 1) { S.jalan = false; return; } requestAnimationFrame(langkah);
  }
})();
