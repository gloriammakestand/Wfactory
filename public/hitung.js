/* Hitungan untuk /admin/: halaman dan tombol yang dibuka, dan asal pengunjung. Yang dikirim hanya nama hitungannya, satu kali per kunjungan,
   tanpa alamat halaman asal, IP, atau penanda pengunjung. Catatan "sudah dihitung" ada di browser pengunjung dan hilang saat tabnya ditutup. */
(() => {
  const WF = window.WF = window.WF || {};
  const NAMA = [['instagram', /^(ig|instagram)/], ['whatsapp', /^(wa|whatsapp)/], ['facebook', /^(fb|facebook)/], ['tiktok', /^(tt|tiktok)/], ['cari', /^(google|cari|bing)/]];
  const SITUS = [['instagram', /(^|\.)instagram\.com$|^com\.instagram\./], ['whatsapp', /(^|\.)(whatsapp\.com|wa\.me)$|^com\.whatsapp/], ['facebook', /(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$|^com\.facebook\./], ['tiktok', /(^|\.)tiktok\.com$|^com\.(zhiliaoapp|ss\.android)\./], ['cari', /^(www\.)?google\.(com|co|[a-z]{2})(\.[a-z]{2})?$|(^|\.)(bing|duckduckgo|yahoo)\.com$|^com\.google\.android\.googlequicksearchbox$/]];
  const APLIKASI = [['instagram', /Instagram/], ['whatsapp', /WhatsApp/], ['tiktok', /TikTok|musical_ly|BytedanceWebview/i], ['facebook', /FBAN|FBAV|FB_IAB/]], cocok = (l, s) => (l.find(x => x[1].test(s)) || [])[0];
  // Tautan yang dibagikan sendiri boleh diberi tanda, misalnya /?dari=wa, karena WhatsApp sering tidak memberi tahu asalnya. Kosong berarti pindah halaman di situs ini
  WF.asal = (alamat, rujukan, aplikasi) => {
    const u = new URL(alamat), tanda = (u.searchParams.get('dari') || u.searchParams.get('utm_source') || '').toLowerCase(); if (tanda) return cocok(NAMA, tanda) || 'lain';
    let h = ''; try { h = new URL(rujukan).hostname; } catch (e) { h = (String(rujukan).match(/^android-app:\/\/([\w.]+)/) || [])[1] || ''; } if (h === u.hostname) return '';
    const induk = u.hostname.split('.').slice(1).join('.'); if (h && induk.includes('.') && (h === induk || h.endsWith('.' + induk))) return 'saudara'; return cocok(SITUS, h) || cocok(APLIKASI, aplikasi) || (h ? 'lain' : 'langsung');
  };
  const sekali = (k, apa) => { try { if (sessionStorage.getItem(k) || !/^https?:$/.test(location.protocol)) return; sessionStorage.setItem(k, '1'); if (apa) fetch('/api/lihat', { method: 'POST', body: JSON.stringify({ apa }), keepalive: true }).catch(() => {}); } catch (e) { /* penyimpanan ditutup browser */ } };
  // Asal hanya dihitung dari halaman pertama yang dibuka. Menyunting pesanan yang sudah dibeli tidak dihitung sebagai kunjungan baru
  WF.lihat = apa => sekali('lihat:' + apa, apa); WF.datang = () => { const a = WF.asal(location.href, document.referrer, navigator.userAgent); sekali('wf-datang', a && 'asal:' + a); };
  if (parent === window && !new URLSearchParams(location.search).get('k')) WF.datang();
})();
