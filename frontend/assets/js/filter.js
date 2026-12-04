/* GOWES — DROPDOWN FILTER STATUS (ikon filter di bar Verifikasi Bukti / Riwayat).
   Pilihan: Semua Status / Tepat Waktu / Terlambat. Penyaringan baris dilakukan assets/js/tabel.js
   (membaca data-status pada <tr>); file ini hanya membuka-tutup menu dan memberi tahu tabel.js. */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.filter-wrap').forEach(function (wrap) {
    var btn = wrap.querySelector('[data-filter-btn]');
    var menu = wrap.querySelector('.filter-menu');
    function buka(b) { menu.hidden = !b; btn.setAttribute('aria-expanded', b ? 'true' : 'false'); }
    btn.addEventListener('click', function (e) { e.preventDefault(); buka(menu.hidden); });
    menu.querySelectorAll('li').forEach(function (li) {
      li.addEventListener('click', function () {
        menu.querySelectorAll('li').forEach(function (x) { x.classList.remove('on'); });
        li.classList.add('on');
        wrap.dataset.value = li.dataset.value || '';
        btn.classList.toggle('active', !!wrap.dataset.value);
        buka(false);
        document.dispatchEvent(new CustomEvent('gowes:status'));
      });
    });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) buka(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') buka(false); });
  });
  document.querySelectorAll('[data-cari]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });
});
