/* GOWES — FILTER (ikon filter di bar Verifikasi Bukti / Riwayat / Laporan / Sanksi).
   Dua jenis menu (pilih lewat markup):
   1) Dropdown tunggal  : <ul class="filter-menu"><li data-value="..">  -> wrap.dataset.value
   2) Panel 3 bagian    : <div class="filter-menu filter-panel"><div data-key="status|unit|shelter"><ul><li data-value>..
                          -> wrap.dataset.status / unit / shelter (bisa digabung), tombol "Atur ulang" mengosongkan.
   Penyaringan baris dikerjakan assets/js/tabel.js; file ini membuka-tutup menu dan mengirim event gowes:status. */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.filter-wrap').forEach(function (wrap) {
    var btn = wrap.querySelector('[data-filter-btn]');
    var menu = wrap.querySelector('.filter-menu');
    var panel = menu.classList.contains('filter-panel');
    function buka(b) { menu.hidden = !b; btn.setAttribute('aria-expanded', b ? 'true' : 'false'); }
    function aktif() {
      var d = wrap.dataset; btn.classList.toggle('active', !!(d.value || d.status || d.unit || d.shelter));
    }
    btn.addEventListener('click', function (e) { e.preventDefault(); buka(menu.hidden); });
    menu.querySelectorAll('li').forEach(function (li) {
      li.addEventListener('click', function () {
        var grup = li.closest('[data-key]');
        var kunci = grup ? grup.dataset.key : 'value';
        (grup || menu).querySelectorAll('li').forEach(function (x) { x.classList.remove('on'); });
        li.classList.add('on');
        wrap.dataset[kunci] = li.dataset.value || '';
        aktif();
        if (!panel) buka(false);
        document.dispatchEvent(new CustomEvent('gowes:status'));
      });
    });
    var reset = menu.querySelector('.fp-reset');
    if (reset) reset.addEventListener('click', function () {
      ['status', 'unit', 'shelter', 'value'].forEach(function (k) { wrap.dataset[k] = ''; });
      menu.querySelectorAll('li').forEach(function (x) { x.classList.toggle('on', !x.dataset.value); });
      aktif();
      document.dispatchEvent(new CustomEvent('gowes:status'));
    });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) buka(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') buka(false); });
  });
  document.querySelectorAll('[data-cari]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });
});
