/* GOWES — UNIT GO-BIKE (admin/unit.html, superadmin/unit.html): dialog Ubah Unit & Tambah Unit.
   Tampilan saja (belum ke server): mengubah/menambah baris tabel. Muat SETELAH modal.js dan dropdown.js. */
document.addEventListener('DOMContentLoaded', function () {
  var tbody = document.querySelector('table.tbl tbody');
  if (!tbody) return;
  var CHIP = { Tersedia: 'chip-ok', Dipinjam: 'chip-info', Perawatan: 'chip-warn' };
  var mUbah = document.getElementById('m-ubah'), mTambah = document.getElementById('m-tambah-unit');
  var fUbah = mUbah && mUbah.querySelector('form'), fTambah = mTambah && mTambah.querySelector('form');
  var baris = null;

  function pilih(form, nama, nilai) {            // set nilai <select> yang sudah dibungkus dropdown.js
    var s = form.elements[nama];
    var li = form.querySelector('.dd-list li[data-value="' + nilai + '"]');
    if (li) li.click(); else { s.value = nilai; }
    var dd = s.parentNode.querySelector('.dd'); if (dd) { dd.classList.remove('open'); var l = dd.querySelector('.dd-list'); if (l) l.hidden = true; }
  }
  function kosongkan(form) {
    form.reset();
    form.querySelectorAll('.dd').forEach(function (dd) {
      var s = dd.parentNode.querySelector('select'), b = dd.querySelector('.dd-btn');
      if (s && b) { s.selectedIndex = 0; b.firstChild.textContent = s.options[0].textContent; b.classList.add('is-placeholder'); }
    });
  }
  function tutup(m) { m.classList.remove('open'); }
  function chip(td, teks, kelas) { td.innerHTML = '<span class="chip ' + kelas + '">' + teks + '</span>'; }

  /* ---- Lihat QR: QR semua unit di tabel (isi QR = ID unit), siap dicetak ---- */
  var mQr = document.getElementById('m-qr'), grid = document.getElementById('qr-grid');
  function qrSvg(teks) {
    if (!window.qrcode) return '<span class="qr-fallback">QR</span>';
    var q = window.qrcode(0, 'M'); q.addData(teks); q.make();
    return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  }
  document.addEventListener('click', function (e) {
    if (!mQr || !e.target.closest('[data-lihat-qr]')) return;
    grid.innerHTML = '';
    [].forEach.call(tbody.rows, function (r) {
      var id = r.cells[0].textContent.trim(), f = document.createElement('figure');
      f.innerHTML = '<div class="qr-img">' + qrSvg(id) + '</div><figcaption></figcaption>';
      f.querySelector('figcaption').textContent = id;
      grid.appendChild(f);
    });
    mQr.classList.add('open');
  });
  var cetak = document.getElementById('qr-cetak');
  if (cetak) cetak.addEventListener('click', function () {
    document.body.classList.add('print-qr');
    window.print();
    setTimeout(function () { document.body.classList.remove('print-qr'); }, 500);
  });

  if (fUbah) {
    document.addEventListener('click', function (e) {
      var b = e.target.closest('a[data-open="m-ubah"]'); if (!b) return;
      baris = b.closest('tr');
      fUbah.elements.id.value = b.dataset.id;
      pilih(fUbah, 'shelter', (b.dataset.lokasi || '').replace(/\s*\u00b7\s*/, ' - '));
      pilih(fUbah, 'status', b.dataset.status);
    });
    fUbah.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!fUbah.elements.shelter.value || !fUbah.elements.status.value || !baris) return;
      var sh = fUbah.elements.shelter.value, st = fUbah.elements.status.value;
      baris.cells[1].textContent = sh.split(' - ')[0];
      chip(baris.cells[2], st, CHIP[st] || 'chip-ok');
      var a = baris.querySelector('a[data-open="m-ubah"]');
      if (a) { a.dataset.lokasi = sh.replace(' - ', ' \u00b7 '); a.dataset.status = st; }
      tutup(mUbah);
    });
    mUbah.querySelectorAll('.modal-cancel').forEach(function (x) { x.addEventListener('click', function () { tutup(mUbah); }); });
  }

  if (fTambah) {
    document.addEventListener('click', function (e) {
      if (!e.target.closest('[data-open="m-tambah-unit"]')) return;
      var maks = 0;
      [].forEach.call(tbody.rows, function (r) { var n = parseInt((r.cells[0].textContent.match(/\d+/) || [0])[0], 10); if (n > maks) maks = n; });
      fTambah.elements.id.value = 'GB-' + (maks + 1 < 10 ? '0' : '') + (maks + 1);
    });
    fTambah.addEventListener('submit', function (e) {
      e.preventDefault();
      var sh = fTambah.elements.shelter.value;
      if (!sh) { var b = fTambah.querySelector('.dd-btn'); if (b) b.focus(); return; }
      var id = fTambah.elements.id.value, tr = document.createElement('tr');
      var tombol = tbody.querySelector('a[data-open="m-ubah"]');
      tr.innerHTML = '<td>' + id + '</td><td>' + sh.split(' - ')[0] + '</td><td><span class="chip chip-ok">Tersedia</span></td>' +
        '<td><span class="chip chip-ok">Baik</span></td>' +
        (tombol ? '<td><a class="btn-sm" href="#" data-open="m-ubah" data-id="' + id + '" data-lokasi="' + sh.replace(' - ', ' \u00b7 ') + '" data-status="Tersedia" data-kondisi="Baik">Ubah</a></td>' : '');
      tbody.appendChild(tr);
      kosongkan(fTambah); tutup(mTambah);
    });
    mTambah.querySelectorAll('.modal-cancel').forEach(function (x) { x.addEventListener('click', function () { tutup(mTambah); kosongkan(fTambah); }); });
  }
});
