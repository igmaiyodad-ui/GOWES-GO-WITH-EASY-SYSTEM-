/* GOWES — KONFIRMASI KTM (petugas: Peminjaman & Pengembalian). Tampilan saja (belum ke server).
   Peminjaman  : "KTM Diterima" harus ditekan dulu, baru "Konfirmasi Pinjam" aktif.
   Pengembalian: "Konfirmasi Kembali" ditekan dulu, baru "KTM Diserahkan" aktif.
   Tombol yang sudah ditekan menjadi abu-abu (nonaktif) dengan teks yang sama. */
document.addEventListener('DOMContentLoaded', function () {
  function mati(el) { el.setAttribute('aria-disabled', 'true'); el.classList.add('is-disabled'); if (el.tagName === 'BUTTON') el.disabled = true; }
  function hidup(el) { el.removeAttribute('aria-disabled'); el.classList.remove('is-disabled'); if (el.tagName === 'BUTTON') el.disabled = false; }

  document.querySelectorAll('table.tbl tbody tr').forEach(function (tr) {
    var ktm = tr.querySelector('[data-ktm]'), kon = tr.querySelector('[data-konfirmasi]');
    if (!ktm || !kon) return;
    var pinjam = kon.dataset.konfirmasi === 'pinjam';
    if (pinjam) mati(kon); else mati(ktm);

    ktm.addEventListener('click', function () {
      if (ktm.disabled) return;
      mati(ktm);
      if (pinjam) hidup(kon);
    });
    kon.addEventListener('click', function (e) {
      e.preventDefault();
      if (kon.getAttribute('aria-disabled') === 'true') return;
      mati(kon);
      if (!pinjam) hidup(ktm);
    });
  });
});
