/* GOWES — DIALOG DETAIL (Detail Peminjaman / Detail Pengembalian / Detail Riwayat Peminjaman).
   Tombol: <a class="btn-sm" href="#" data-detail="peminjaman|pengembalian|riwayat" data-nim=".." data-nama=".." ...>Detail</a>
   Dialog dibuat otomatis oleh file ini (tidak perlu markup dialog di HTML).
   Nanti dari backend cukup isi atribut data-* tiap baris dari database. */
document.addEventListener('DOMContentLoaded', function () {
  var tombol = document.querySelectorAll('[data-detail]');
  if (!tombol.length) return;

  var IDENTITAS = [['No. Identitas', 'nim'], ['Nama', 'nama'], ['No. Telp', 'telp'],
                   ['Jurusan', 'jurusan'], ['Unit', 'unit'], ['Shelter', 'shelter']];
  var JENIS = {
    peminjaman: { judul: 'Detail Peminjaman', tutup: 'Tutup',
      isi: [['Waktu Pinjam', 'mulai'], ['Batas Kembali', 'batas'], ['Durasi', 'durasi'], ['Status', 'status']] },
    pengembalian: { judul: 'Detail Pengembalian', tutup: 'Tutup',
      isi: [['Waktu Pengembalian', 'kembali'], ['Batas Kembali', 'batas'], ['Durasi', 'durasi'], ['Status', 'status']] },
    riwayat: { judul: 'Detail Riwayat Peminjaman', tutup: 'Tutup',
      isi: [['Waktu Peminjaman', 'mulai'], ['Waktu Pengembalian', 'kembali'], ['Durasi', 'durasi'],
            ['Status', 'status'], ['Sanksi', 'sanksi'], ['Kondisi Go-bike', 'kondisi']] }
  };

  var modal = document.createElement('div');
  modal.className = 'modal';
  modal.id = 'm-detail';
  modal.innerHTML = '<div class="modal-box detail-box" role="dialog" aria-modal="true" aria-labelledby="detail-judul">' +
    '<h2 id="detail-judul"></h2><dl class="detail-list"></dl>' +
    '<div class="modal-btns"><button type="button" class="detail-tutup"></button></div></div>';
  document.body.appendChild(modal);

  var judul = modal.querySelector('h2'), daftar = modal.querySelector('.detail-list'),
      tutupBtn = modal.querySelector('.detail-tutup');

  function tutup() { modal.classList.remove('open'); }
  function esc(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }

  tombol.forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      var j = JENIS[b.dataset.detail]; if (!j) return;
      judul.textContent = j.judul;
      tutupBtn.textContent = j.tutup;
      daftar.innerHTML = IDENTITAS.concat(j.isi).map(function (f) {
        var v = b.dataset[f[1]];
        if (f[1] === 'shelter' && !v) { var u = (b.dataset.unit || '').match(/\d+$/); v = u ? (parseInt(u[0], 10) <= 4 ? 'Shelter 1' : 'Shelter 2') : ''; }
        return '<div><dt>' + f[0] + '</dt><dd>' + esc(v || '-') + '</dd></div>';
      }).join('');
      modal.classList.add('open');
      tutupBtn.focus();
    });
  });
  tutupBtn.addEventListener('click', tutup);
  modal.addEventListener('click', function (e) { if (e.target === modal) tutup(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') tutup(); });
});
