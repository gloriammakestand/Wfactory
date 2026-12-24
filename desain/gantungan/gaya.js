(function () {
  let sudah = false, S = {};
  const KAIT = '<svg class="kait" viewBox="0 0 200 74" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M88 15a12 12 0 1 1 14 12c-2 1-2 3-2 9L22 62q-6 4 0 5h156q6-1 0-5L100 36"/></svg>';
  window.Desain = (C, u) => {
    const { $, $$, aman, rp, rupa } = u, P = C.produk, harga = p => p.habis ? 'Habis' : rp(p.harga);
    $('#tiang').innerHTML = P.map((p, i) => `<button class="gantung" data-produk="${i}" draggable="false"><span class="ayun">${KAIT}${rupa(p)}</span><span class="n">${aman(p.nama)}<span>${harga(p)}</span></span></button>`).join('');
    $('#daftar').innerHTML = P.map((p, i) => `<button class="baris" data-produk="${i}" data-n="${i}"><strong>${aman(p.nama)}</strong><span class="h">${harga(p)}</span>${p.ket ? `<small>${aman(p.ket)}</small>` : ''}<span class="kecil">${rupa(p)}</span></button>`).join('');
    // Cermin menampilkan baju dari baris yang sedang disorot atau yang berada di tengah layar
    const M = $('#cermin'); M.innerHTML = P.map(p => `<div>${rupa(p)}</div>`).join(''); const tunjuk = i => [...M.children].forEach((e, k) => e.classList.toggle('aktif', k === i)); tunjuk(0);

    // Bandul sederhana: tiap baju punya sudut dan kecepatan sendiri
    const R = $('#rel'); S = { ...S, R, tunjuk, b: $$('.ayun', R).map((e, i) => ({ e, a: u.gerak === 'mati' || document.documentElement.classList.contains('ulang') ? 0 : (i % 2 ? 3.2 : -4), v: 0, k: 15 + (i * 7) % 5 })), x: R.scrollLeft, w: 0, jalan: false, gerak: u.gerak };
    bangun();
    if (sudah) return; sudah = true;
    let pegang = null, geser = 0; const D = $('#daftar'), sorot = e => { const b = e.target.closest('[data-n]'); if (b) { S.kunci = Date.now(); S.tunjuk(Number(b.dataset.n)); } };
    D.addEventListener('pointerover', sorot); D.addEventListener('focusin', sorot);
    addEventListener('scroll', () => { if (Date.now() - (S.kunci || 0) < 600) return; const t = innerHeight * .5; let k = -1; $$('.baris').forEach((e, i) => { if (e.getBoundingClientRect().top < t) k = i; }); if (k >= 0) S.tunjuk(k); }, { passive: true });
    R.addEventListener('scroll', bangun, { passive: true });
    R.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { pegang = { x: e.clientX, s: R.scrollLeft }; geser = 0; } });
    addEventListener('pointermove', e => {
      if (pegang) { geser = Math.abs(e.clientX - pegang.x); R.classList.add('seret'); R.scrollLeft = pegang.s - (e.clientX - pegang.x); return; }
      const g = e.target.closest && e.target.closest('.gantung'); if (g && e.pointerType === 'mouse') { const o = S.b.find(x => g.contains(x.e)); if (o) { o.v += Math.max(-9, Math.min(9, e.movementX)) * -.3; bangun(); } }
    });
    addEventListener('pointerup', () => { pegang = null; R.classList.remove('seret'); });
    R.addEventListener('click', e => { if (geser > 6) { e.stopPropagation(); e.preventDefault(); geser = 0; } }, true);
  };
  function bangun() { if (S.gerak === 'mati' || S.jalan) return; S.jalan = true; S.w = performance.now(); S.x = S.R.scrollLeft; S.vx = 0; requestAnimationFrame(langkah); }
  function langkah(t) {
    const dt = Math.min(.034, (t - S.w) / 1000) || .016, x = S.R.scrollLeft, vx = (x - S.x) / dt, dorong = (vx - S.vx) * (S.gerak === 'halus' ? .004 : .011); let diam = true;
    S.w = t; S.x = x; S.vx = vx;
    for (const o of S.b) {
      o.v += dorong - o.k * o.a * dt - 1.1 * o.v * dt; o.v = Math.max(-60, Math.min(60, o.v)); o.a = Math.max(-13, Math.min(13, o.a + o.v * dt));
      o.e.style.setProperty('--a', o.a.toFixed(2) + 'deg'); if (Math.abs(o.v) > .12 || Math.abs(o.a) > .04) diam = false;
    }
    if (diam && Math.abs(vx) < 1) { S.jalan = false; return; } requestAnimationFrame(langkah);
  }
})();
