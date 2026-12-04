/* GOWES — UBAH DATA PEMINJAM (admin/pengguna.html, superadmin/tambah-petugas-admin.html).
   Tombol pensil (.act-btn.edit) pada tabel #panel-peminjam membuka dialog "Ubah Data Peminjam" yang terisi data baris.
   Nomor identitas tidak bisa diubah; password kosong = tidak diganti. Tampilan saja (belum ke server).
   Muat SEBELUM dropdown.js (dialog dibuat di sini lalu <select> jurusan dibungkus dropdown.js). */
document.addEventListener('DOMContentLoaded', function () {
  var panel = document.getElementById('panel-peminjam');
  if (!panel) return;
  var JURUSAN = ['Teknologi Informasi', 'Teknik Elektro', 'Teknik Mesin', 'Teknik Sipil', 'Akuntansi', 'Administrasi Niaga', 'Teknik Kimia'];
  var m = document.createElement('div');
  m.className = 'modal'; m.id = 'm-ubah-peminjam'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'm-ubah-peminjam-t');
  m.innerHTML = '<div class="modal-box wide"><h2 id="m-ubah-peminjam-t">Ubah Data Peminjam</h2>' +
    '<p class="modal-sub">Perbarui data peminjam di bawah ini.</p>' +
    '<form class="modal-form" id="form-ubah-peminjam" novalidate>' +
    '<label class="fld"><span>Nomor Identitas (username)</span><input type="text" name="nim" readonly></label>' +
    '<label class="fld"><span>Nama Lengkap</span><input type="text" name="nama" placeholder="Masukkan Nama Lengkap"></label>' +
    '<label class="fld"><span>Nomor Telepon</span><input type="tel" name="telp" inputmode="tel" placeholder="Masukkan Nomor Telepon"></label>' +
    '<label class="fld"><span>Password</span><input type="password" name="password" autocomplete="new-password" placeholder="Kosongkan jika tidak diganti"></label>' +
    '<label class="fld"><span>Jurusan</span><select name="jurusan"><option value="" disabled selected>-- Pilih Jurusan --</option>' +
    JURUSAN.map(function (j) { return '<option>' + j + '</option>'; }).join('') + '</select></label>' +
    '<div class="modal-btns"><button type="button" class="modal-cancel">Batal</button><button type="submit" class="modal-ok">Simpan Perubahan</button></div>' +
    '</form></div>';
  document.body.appendChild(m);
  var f = m.querySelector('form'), baris = null;
  function tutup() { m.classList.remove('open'); }

  panel.addEventListener('click', function (e) {
    var b = e.target.closest('.act-btn.edit'); if (!b) return;
    baris = b.closest('tr');
    var c = baris.cells;
    f.elements.nama.value = c[0].textContent.trim();
    f.elements.nim.value = c[1].textContent.trim();
    f.elements.telp.value = c[2].textContent.trim();
    f.elements.password.value = '';
    var li = f.querySelector('.dd-list li[data-value="' + c[3].textContent.trim() + '"]');
    if (li) li.click(); else f.elements.jurusan.value = c[3].textContent.trim();
    var dd = f.querySelector('.dd'); if (dd) { dd.classList.remove('open'); var l = dd.querySelector('.dd-list'); if (l) l.hidden = true; }
    m.classList.add('open');
    f.elements.nama.focus();
  });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = f.elements;
    if (!v.nama.value.trim()) { v.nama.focus(); return; }
    if (!v.telp.value.trim()) { v.telp.focus(); return; }
    if (!v.jurusan.value) { var bt = f.querySelector('.dd-btn'); if (bt) bt.focus(); return; }
    baris.cells[0].textContent = v.nama.value.trim();
    baris.cells[2].textContent = v.telp.value.trim();
    baris.cells[3].textContent = v.jurusan.value;
    tutup();
  });
  m.querySelector('.modal-cancel').addEventListener('click', tutup);
  m.addEventListener('click', function (e) { if (e.target === m) tutup(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') tutup(); });
});
