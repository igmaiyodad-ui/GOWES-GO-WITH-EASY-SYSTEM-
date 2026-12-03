/* GOWES — MANAJEMEN PENGGUNA (admin/pengguna.html).
   Tambah baris peminjam ke tabel (tampilan saja, belum ke server) dan hapus baris dengan konfirmasi.
   Password tidak pernah ditampilkan di tabel. */
document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('form-peminjam');
  var tbody = document.querySelector('#panel-peminjam tbody');
  if (!form || !tbody) return;

  var ICON_EDIT = tbody.querySelector('.act-btn.edit');
  var ICON_DEL = tbody.querySelector('.act-btn.del');
  var htmlEdit = ICON_EDIT ? ICON_EDIT.innerHTML : '';
  var htmlDel = ICON_DEL ? ICON_DEL.innerHTML : '';

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, kosong = ['nim', 'nama', 'telp', 'password', 'jurusan'].filter(function (n) { return !f[n].value.trim(); });
    if (kosong.length) { f[kosong[0]].focus(); return; }
    var tr = document.createElement('tr');
    [f.nama.value, f.nim.value, f.telp.value, f.jurusan.value].forEach(function (v) {
      var td = document.createElement('td'); td.textContent = v.trim(); tr.appendChild(td);
    });
    var st = document.createElement('td'); st.innerHTML = '<span class="chip chip-ok">Aktif</span>'; tr.appendChild(st);
    var ak = document.createElement('td');
    ak.innerHTML = '<div class="actions"><button type="button" class="act-btn edit" title="Ubah" aria-label="Ubah">' + htmlEdit + '</button><button type="button" class="act-btn del" title="Hapus" aria-label="Hapus">' + htmlDel + '</button></div>';
    tr.appendChild(ak);
    tbody.appendChild(tr);
    form.reset();
    form.querySelectorAll('.dd-btn').forEach(function (b) { b.classList.add('is-placeholder'); });
    var m = form.closest('.modal'); if (m) m.classList.remove('open');
  });

  tbody.addEventListener('click', function (e) {
    var del = e.target.closest('.act-btn.del');
    if (!del) return;
    var tr = del.closest('tr');
    var nama = tr.cells[0] ? tr.cells[0].textContent : 'pengguna ini';
    if (window.confirm('Hapus data ' + nama + '?')) tr.remove();
  });
});
