/* GOWES — DROPDOWN EKSPOR (Riwayat). Pilihan: Excel (.csv) dan PDF.
   Markup: <div class="ekspor-wrap"><button class="ekspor" data-ekspor-btn>..</button>
           <ul class="filter-menu ekspor-menu" hidden><li data-fmt="csv">..</li><li data-fmt="pdf">..</li></ul></div>
   CSV  : baris yang sedang tampil (sesuai filter/cari), tanpa kolom Info/Aksi, UTF-8 BOM supaya terbaca Excel.
   PDF  : membuka dialog cetak browser (pilih "Simpan sebagai PDF"); CSS @media print menyembunyikan menu & toolbar. */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.ekspor-wrap').forEach(function (wrap) {
    var btn = wrap.querySelector('[data-ekspor-btn]'), menu = wrap.querySelector('.ekspor-menu');
    function buka(b) { menu.hidden = !b; btn.setAttribute('aria-expanded', b ? 'true' : 'false'); }
    btn.addEventListener('click', function (e) { e.preventDefault(); buka(menu.hidden); });
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) buka(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') buka(false); });
    menu.querySelectorAll('li').forEach(function (li) {
      li.addEventListener('click', function () {
        buka(false);
        if (li.dataset.fmt === 'csv') csv(); else window.print();
      });
    });
  });

  function sel(v) { v = String(v).replace(/\s+/g, ' ').trim(); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function csv() {
    var t = document.querySelector('table.tbl'); if (!t) return;
    var kepala = [].map.call(t.querySelectorAll('thead th'), function (th) { return th.textContent.trim(); });
    var buang = kepala.map(function (h) { return /^(info|aksi)$/i.test(h); });
    var baris = [kepala.filter(function (h, i) { return !buang[i]; })];
    [].forEach.call(t.querySelectorAll('tbody tr'), function (tr) {
      if (tr.style.display === 'none') return;
      baris.push([].filter.call(tr.cells, function (td, i) { return !buang[i]; }).map(function (td) { return td.textContent; }));
    });
    var isi = '\ufeff' + baris.map(function (r) { return r.map(sel).join(','); }).join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([isi], { type: 'text/csv;charset=utf-8' }));
    var nama = location.pathname.split('/').pop().replace('.html', '') || 'data';
    a.download = 'gowes-' + nama + '.csv';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
});
