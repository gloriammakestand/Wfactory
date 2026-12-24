// Foto di samping mengikuti nama yang disorot kursor atau yang berada di tengah layar
(function () {
  let sudah = false, kini = -2, tunjuk = false; const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  function pilih(n) { if (n === kini) return; const g = $$('#bingkai .g'); g.forEach((e, i) => { e.classList.toggle('tadi', i === kini + 1); e.classList.toggle('aktif', i === n + 1); }); kini = n; $$('.baris').forEach((b, i) => b.classList.toggle('aktif', i === n)); }
  function baca() { if (tunjuk) return; const t = innerHeight * (innerWidth < 821 ? .72 : .5), b = $$('.baris'); let n = -1; b.forEach((e, i) => { if (e.getBoundingClientRect().top < t) n = i; }); pilih(n); }
  window.Desain = (C, u) => {
    const l = C.produk.slice(0, 9); $('#daftar').innerHTML = l.map((p, i) => `<button class="baris" data-produk="${i}"><b>${u.aman(p.nama)}</b><span>${p.habis ? 'Habis' : u.rp(p.harga)}</span></button>`).join('');
    $$('#bingkai .g:not([data-foto])').forEach(e => e.remove()); $('#bingkai').insertAdjacentHTML('beforeend', l.map(p => `<div class="g">${u.rupa(p)}</div>`).join('')); kini = -2; pilih(-1); baca(); if (sudah) return; sudah = true;
    addEventListener('scroll', () => { tunjuk = false; baca(); }, { passive: true }); $('#daftar').addEventListener('pointerover', e => { const b = e.target.closest('.baris'); if (b && e.pointerType === 'mouse') { tunjuk = true; pilih($$('.baris').indexOf(b)); } }); $('#daftar').addEventListener('focusin', e => { if (e.target.matches('.baris:focus-visible')) { tunjuk = true; pilih($$('.baris').indexOf(e.target)); } });
  };
})();
