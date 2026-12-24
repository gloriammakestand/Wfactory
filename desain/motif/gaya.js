// Bilah kain melebar saat disentuh, dan bergiliran sendiri kalau dibiarkan
(function () {
  let sudah = false, kini = 0, sentuh = 0, gerak = ''; const $$ = s => [...document.querySelectorAll(s)];
  const buka = n => { kini = n; $$('#lajur button').forEach((b, i) => b.classList.toggle('aktif', i === n)); };
  window.Desain = (C, u) => {
    gerak = u.gerak; const L = document.getElementById('lajur'); L.innerHTML = C.produk.slice(0, 6).map((p, i) => `<button style="--i:${i}" data-n="${i}" aria-label="${u.aman(p.nama)}">${u.rupa(p).replace(' loading="lazy"', '')}<span class="s">${u.aman(p.nama)}</span><span class="t"><b>${u.aman(p.nama)}</b><span>${p.habis ? 'Habis' : u.rp(p.harga)}</span></span></button>`).join(''); buka(Math.min(kini, C.produk.length - 1)); if (sudah) return; sudah = true;
    L.addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse') { sentuh = Date.now(); buka(Number(b.dataset.n)); } }); L.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { sentuh = Date.now(); buka(Number(e.target.dataset.n)); } });
    // Sentuhan pertama melebarkan, sentuhan kedua membuka rinciannya
    L.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sentuh = Date.now(); const n = Number(b.dataset.n); if (n !== kini) return buka(n); const x = document.createElement('i'); x.dataset.produk = n; x.hidden = true; document.body.append(x); x.click(); x.remove(); });
    setInterval(() => { const r = L.getBoundingClientRect(); if (gerak !== 'penuh' || document.hidden || document.querySelector('dialog[open]') || Date.now() - sentuh < 9000 || r.bottom < 80 || r.top > innerHeight) return; buka((kini + 1) % $$('#lajur button').length); }, 3800);
  };
})();
