/* GOWES — HITUNG MUNDUR (mahasiswa/peminjaman.html, kembali.html, waktu_habis.html).
   Menghitung mundur dari jam sebenarnya (WIB) sampai batas pengembalian (mulai + durasi, maksimal 15.30). */
document.addEventListener('DOMContentLoaded', function () {
  var G = window.GOWES;
  var cd = document.getElementById('countdown');
  if (!cd) return;
  var sisa = G.batasMenit(G.getDurasi()) * 60 - G.sekarang().detik;   // hitung mundur sungguhan sampai batas (maks 15.30)
  function tampil() {
    var s = Math.max(sisa, 0);
    cd.textContent = G.pad(Math.floor(s / 3600)) + ':' + G.pad(Math.floor((s % 3600) / 60)) + ':' + G.pad(s % 60);
  }
  tampil();
  setInterval(function () {
    sisa -= 1; tampil();
    /* waktu habis -> tampilkan dialog "Waktu Peminjaman Habis!" */
    if (sisa <= 0 && !/waktu_habis|kembali/.test(location.pathname)) location.href = 'waktu_habis.html';
  }, 1000);
});
