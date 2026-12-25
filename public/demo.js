/* Tombol kembali dari demo ke editor desain yang sama. Menggantikan tombol WhatsApp contoh, yang nomornya bukan nomor Wfactory.
   Tidak tampil di pratinjau editor, dan file ini tidak ikut ke situs pembeli. */
(() => {
  const id = (location.pathname.match(/^\/demo\/(\w+)\//) || [])[1]; if (!id || parent !== window) return;
  addEventListener('load', () => document.body.insertAdjacentHTML('beforeend', `<style>.wa{display:none!important}.wf-pakai{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:30;display:flex;align-items:center;min-height:48px;padding:0 22px;background:#19212b;color:#fff;font:400 1rem/1 Jost,system-ui,sans-serif;letter-spacing:0;text-transform:none;text-decoration:none;box-shadow:0 0 0 1px #ffffff40,0 12px 30px -14px #000a}.wf-pakai:focus-visible{outline:2px solid #fff;outline-offset:-5px}</style><a class="wf-pakai" href="/atur/?desain=${id}">Pakai desain ini</a>`));
  // Kontak di demo milik toko karangan, jadi tidak dibuka supaya pengunjung tidak sampai ke akun orang lain
  addEventListener('click', e => { const a = e.target.closest('a'), t = document.querySelector('.wf-pakai'); if (!a || !t || !/^https:\/\/(wa\.me|(www\.)?(instagram|tiktok)\.com)\//.test(a.href)) return; e.preventDefault(); t.textContent = 'Ini toko contoh'; setTimeout(() => { t.textContent = 'Pakai desain ini'; }, 1800); }, true);
})();
