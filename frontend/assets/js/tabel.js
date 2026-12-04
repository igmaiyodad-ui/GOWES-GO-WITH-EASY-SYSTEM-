/* GOWES — PENYARINGAN BARIS TABEL (cari teks, tanggal, dan filter).
   - Cari: teks bebas di seluruh baris.
   - Tanggal: tanggal pada baris dibaca dari data-tgl (YYYY-MM-DD) atau dari teks ("2 Desember 2026",
     "30 Nov 2026 - 2 jam ...", "03-06 Okt 2026" = rentang) lalu dibandingkan dengan tanggal terpilih.
   - Filter (assets/js/filter.js): panel 3 bagian (Status, Unit, Shelter) atau dropdown tunggal (Kondisi/Keterangan). */
document.addEventListener('DOMContentLoaded', function () {
  var BLN = { jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, agt: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12 };
  function p2(n) { return (n < 10 ? '0' : '') + parseInt(n, 10); }
  function bln(s) { return BLN[(s || '').slice(0, 3).toLowerCase()]; }
  function iso(y, m, d) { return y + '-' + p2(m) + '-' + p2(d); }

  /* Kembalikan [awal, akhir] (YYYY-MM-DD) atau null */
  function rentangBaris(tr) {
    if (tr.dataset.tgl) return [tr.dataset.tgl, tr.dataset.tgl];
    var t = tr.textContent.replace(/\s+/g, ' ');
    var m = t.match(/(\d{1,2})(?:\s+([A-Za-z]{3,}))?\s*[\u2013-]\s*(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})/);
    if (m && bln(m[4]) && (!m[2] || bln(m[2]))) return [iso(m[5], bln(m[2] || m[4]), m[1]), iso(m[5], bln(m[4]), m[3])];
    m = t.match(/(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})/);
    if (m && bln(m[2])) { var s = iso(m[3], bln(m[2]), m[1]); return [s, s]; }
    var b = tr.querySelector('[data-mulai]');
    m = b && b.dataset.mulai.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (m) { var s2 = iso(m[3], m[2], m[1]); return [s2, s2]; }
    return null;
  }
  function unitBaris(tr) { var m = tr.textContent.match(/GB-\d{2}/); return m ? m[0] : ''; }
  function shelterBaris(tr) {
    var b = tr.querySelector('[data-shelter]');
    if (b && b.dataset.shelter) return b.dataset.shelter.toLowerCase();
    var m = tr.textContent.match(/Shelter\s*\d/i); if (m) return m[0].replace(/\s+/, ' ').toLowerCase();
    var u = unitBaris(tr); if (!u) return '';
    return parseInt(u.slice(3), 10) <= 4 ? 'shelter 1' : 'shelter 2';
  }
  function statusBaris(tr) {
    if (tr.dataset.status) return tr.dataset.status.toLowerCase();
    var c = tr.querySelector('.chip'); return c ? c.textContent.trim().toLowerCase() : '';
  }

  var sudah = [];
  document.querySelectorAll('input[type=search], input[type=date]').forEach(function (input) {
    var panel = input.closest('.panel');
    var cakupan = panel && panel.querySelector('table.tbl') ? panel : document;
    if (sudah.indexOf(cakupan) > -1) return;
    sudah.push(cakupan);
    var cari = cakupan.querySelector('input[type=search]');
    var tgl = cakupan.querySelector('input[type=date]');

    function saring() {
      var q = cari ? cari.value.toLowerCase() : '';
      var t = tgl ? tgl.value : '';
      var fw = cakupan.querySelector('.filter-wrap') || document.querySelector('.filter-wrap');
      var d = fw ? fw.dataset : {};
      cakupan.querySelectorAll('table.tbl tbody tr').forEach(function (tr) {
        var ok = true;
        if (q && tr.textContent.toLowerCase().indexOf(q) < 0) ok = false;
        if (ok && t) { var r = rentangBaris(tr); ok = !!r && t >= r[0] && t <= r[1]; }
        if (ok && d.value && statusBaris(tr) !== d.value.toLowerCase()) ok = false;
        if (ok && d.status && statusBaris(tr) !== d.status.toLowerCase()) ok = false;
        if (ok && d.unit && unitBaris(tr) !== d.unit) ok = false;
        if (ok && d.shelter && shelterBaris(tr) !== d.shelter.toLowerCase()) ok = false;
        tr.style.display = ok ? '' : 'none';
      });
    }
    [].forEach.call(cakupan.querySelectorAll('input[type=search], input[type=date]'), function (i) {
      i.addEventListener(i.type === 'date' ? 'change' : 'input', saring);
      if (i.type === 'date') i.addEventListener('input', saring);
    });
    document.addEventListener('gowes:status', saring);
  });
});
