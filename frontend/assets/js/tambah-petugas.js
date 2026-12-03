/* GOWES — TAMBAH PETUGAS / ADMIN (superadmin/tambah-petugas-admin.html).
   Form [data-tambah="id-panel"]: isi wajib diisi, lalu baris baru ditambahkan ke tabel panel itu
   (hanya tampilan; belum disimpan ke server). Nilai kolom diambil urut dari input form,
   kecuali input password yang tidak pernah ditampilkan. */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('form[data-tambah]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var inputs = Array.prototype.slice.call(form.querySelectorAll('input, select'));
      var kosong = inputs.filter(function (i) { return !i.value.trim(); });
      if (kosong.length) { kosong[0].focus(); return; }

      var tbody = document.querySelector('#' + form.dataset.tambah + ' tbody');
      var tr = document.createElement('tr');
      var cols = form.dataset.cols ? form.dataset.cols.split(',') : null;
      inputs.forEach(function (i) {
        if (i.type === 'password') return;        // password sengaja TIDAK ditampilkan di tabel
        if (cols && cols.indexOf(i.name) === -1) return; // hanya kolom yang tampil (data-cols)
        var td = document.createElement('td');
        td.textContent = i.value.trim();          // textContent: aman dari HTML injection
        tr.appendChild(td);
      });
      if (cols) {                                  // kolom Status (selalu Aktif untuk data baru)
        var st = document.createElement('td');
        st.innerHTML = '<span class="chip chip-ok">Aktif</span>';
        tr.appendChild(st);
      }
      tbody.appendChild(tr);

      form.reset();
      var modal = form.closest('.modal');
      if (modal) modal.classList.remove('open');
    });
  });
});
/* EDIT PETUGAS: klik baris di tabel petugas -> dialog "Edit Data Petugas" terisi data baris itu.
   Simpan Perubahan memperbarui Shelter + Username di baris (password kosong = tidak diubah).
   Hanya tampilan; belum ke server. */
document.addEventListener('DOMContentLoaded', function () {
  var form = document.querySelector('form[data-edit]');
  if (!form) return;
  var tbody = document.querySelector('#' + form.dataset.edit + ' tbody');
  var modal = form.closest('.modal'), baris = null;

  tbody.addEventListener('click', function (e) {
    var tr = e.target.closest('tr');
    if (!tr) return;
    baris = tr;
    var shelter = tr.cells[0].textContent.trim();
    form.elements.shelter.value = shelter;
    var li = Array.prototype.filter.call(modal.querySelectorAll('.dd-list li'), function (x) { return x.textContent.trim() === shelter; })[0];
    if (li) li.click();                              // perbarui tampilan dropdown buatan (dropdown.js)
    form.elements.nim.value = tr.cells[1].textContent.trim();
    form.elements.password.value = '';
    modal.classList.add('open');
  });
  tbody.style.cursor = 'pointer';

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!baris || !form.elements.shelter.value || !form.elements.nim.value.trim()) return;
    baris.cells[0].textContent = form.elements.shelter.value;
    baris.cells[1].textContent = form.elements.nim.value.trim();
    modal.classList.remove('open');
  });
});
