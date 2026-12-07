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
/* EDIT & HAPUS (Data Petugas dan Data Admin): ikon pensil membuka dialog Edit yang terisi data baris;
   ikon tempat sampah membuka dialog "Hapus Data?". Password kosong = tidak diubah.
   Hanya tampilan; belum ke server. */
document.addEventListener('DOMContentLoaded', function () {
  var AKSI = '<td><div class="actions"><button type="button" class="act-btn edit" title="Ubah" aria-label="Ubah"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16h3l8.2-8.2a1.6 1.6 0 0 0-2.3-2.3L4.7 13.7 4 16z"/><path d="m12 6.5 1.5 1.5"/></svg></button><button type="button" class="act-btn del" title="Hapus" aria-label="Hapus"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 5.5h13M8 5.5V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M5.5 5.5l.7 10a1.5 1.5 0 0 0 1.5 1.4h4.6a1.5 1.5 0 0 0 1.5-1.4l.7-10M8.5 9v5M11.5 9v5"/></svg></button></div></td>';
  var baris = null, panelAktif = null;

  /* baris baru dari form Tambah juga mendapat kolom Aksi */
  document.querySelectorAll('form[data-tambah]').forEach(function (f) {
    f.addEventListener('submit', function () {
      setTimeout(function () {
        var tbody = document.querySelector('#' + f.dataset.tambah + ' tbody');
        var tr = tbody && tbody.lastElementChild;
        if (tr && !tr.querySelector('.act-btn')) tr.insertAdjacentHTML('beforeend', AKSI);
      }, 0);
    });
  });

  function nama(tr, id) { return tr.cells[id === 'panel-petugas' ? 1 : 0].textContent.trim(); }
  function tutup(m) { m.classList.remove('open'); }

  /* ---- Edit ---- */
  document.querySelectorAll('form[data-edit]').forEach(function (form) {
    var id = form.dataset.edit, modal = form.closest('.modal');
    var panel = document.getElementById(id);
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('.act-btn.edit'); if (!b) return;
      baris = b.closest('tr');
      if (id === 'panel-petugas') {
        var shelter = baris.cells[0].textContent.trim();
        form.elements.shelter.value = shelter;
        var li = [].filter.call(modal.querySelectorAll('.dd-list li'), function (x) { return x.textContent.trim() === shelter; })[0];
        if (li) li.click();                          // perbarui tampilan dropdown buatan (dropdown.js)
      }
      form.elements.nim.value = nama(baris, id);
      form.elements.password.value = '';
      modal.classList.add('open');
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!baris || !form.elements.nim.value.trim()) return;
      if (id === 'panel-petugas') {
        if (!form.elements.shelter.value) return;
        baris.cells[0].textContent = form.elements.shelter.value;
      }
      baris.cells[id === 'panel-petugas' ? 1 : 0].textContent = form.elements.nim.value.trim();
      tutup(modal);
    });
  });

  /* ---- Hapus ---- */
  var mHapus = document.getElementById('m-hapus'), isi = document.getElementById('m-hapus-isi');
  ['panel-petugas', 'panel-admin'].forEach(function (id) {
    document.getElementById(id).addEventListener('click', function (e) {
      var b = e.target.closest('.act-btn.del'); if (!b) return;
      baris = b.closest('tr'); panelAktif = id;
      isi.textContent = (id === 'panel-petugas' ? 'Petugas ' : 'Admin ') + nama(baris, id) + ' akan dihapus dan tidak dapat dikembalikan.';
      mHapus.classList.add('open');
    });
  });
  document.getElementById('m-hapus-ok').addEventListener('click', function () {
    if (baris) baris.remove();
    baris = null; tutup(mHapus);
  });
});
