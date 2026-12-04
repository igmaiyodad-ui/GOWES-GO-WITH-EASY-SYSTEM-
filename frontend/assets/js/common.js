/* GOWES — JS BERSAMA (dimuat di semua halaman).
   Isi: penyimpanan sederhana (localStorage), pengisian teks otomatis [data-fill],
   navigasi formulir tanpa server [data-go], dan reset status [data-reset].
   Fungsi yang dipakai file lain disimpan di window.GOWES. */
(function () {
  'use strict';

  var KEY_DURASI = 'gowes_durasi';
  var KEY_USER = 'gowes_user';
  var KEY_ROLE = 'gowes_role';
  var DUMMY = { nim: '244107060001', nama: 'Marry Antoine' };

  function store(fn) { try { return fn(); } catch (e) { return null; } }
  function pad(n) { return String(n).padStart(2, '0'); }

  function getDurasi() {
    var d = parseInt(store(function () { return localStorage.getItem(KEY_DURASI); }), 10);
    return d >= 1 && d <= 3 ? d : 2;
  }
  function getUser() {
    var saved = store(function () { return JSON.parse(localStorage.getItem(KEY_USER)); });
    return Object.assign({}, DUMMY, saved || {});
  }
  /* ---- Waktu & aturan jam operasional (Senin-Jumat 08.00-15.30 WIB) ----
     Jam mulai = jam sebenarnya (WIB) saat peminjaman dikonfirmasi. Batas pengembalian = mulai + durasi,
     tetapi tidak pernah melewati 15.30. Pinjam 1 jam pada 14.45 tetap boleh; waktunya berakhir 15.30. */
  var KEY_MULAI = 'gowes_mulai';
  var BUKA = 8 * 60, TUTUP = 15 * 60 + 30;
  function sekarang() {                         // {hari: 1..7 (Sen=1), detik: detik sejak 00.00 WIB}
    try {
      var p = {};
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', weekday: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      var hari = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[p.weekday];
      return { hari: hari, detik: (+p.hour) * 3600 + (+p.minute) * 60 + (+p.second) };
    } catch (e) { var d = new Date(); return { hari: d.getDay() || 7, detik: d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds() }; }
  }
  function getMulai() {                          // menit sejak 00.00; yang tersimpan (setelah konfirmasi) atau jam sekarang
    var s = parseInt(store(function () { return localStorage.getItem(KEY_MULAI); }), 10);
    return s >= 0 ? s : Math.floor(sekarang().detik / 60);
  }
  function simpanMulai() { var m = Math.floor(sekarang().detik / 60); store(function () { localStorage.setItem(KEY_MULAI, m); }); return m; }
  function bukaSekarang() { var n = sekarang(); return n.hari <= 5 && n.detik >= BUKA * 60 && n.detik < TUTUP * 60; }
  function batasMenit(d) { return Math.min(getMulai() + d * 60, TUTUP); }
  function batas(d) { var m = batasMenit(d); return jam(m); }
  function jam(m) { return pad(Math.floor(m / 60)) + '.' + pad(m % 60); }
  function dipersingkat(d) { return getMulai() + d * 60 > TUTUP; }
  function tersisa(d) { return Math.max(batasMenit(d) - getMulai(), 0); }

  window.GOWES = {
    KEY_DURASI: KEY_DURASI, store: store, pad: pad,
    getDurasi: getDurasi, getUser: getUser, batasMenit: batasMenit, batas: batas,
    KEY_MULAI: KEY_MULAI, TUTUP: TUTUP, sekarang: sekarang, getMulai: getMulai, simpanMulai: simpanMulai,
    bukaSekarang: bukaSekarang, jam: jam, dipersingkat: dipersingkat, tersisa: tersisa
  };

  document.addEventListener('DOMContentLoaded', function () {
    var durasi = getDurasi();
    var user = getUser();

    /* Isi teks dinamis: <span data-fill="nama"> */
    document.querySelectorAll('[data-fill]').forEach(function (el) {
      switch (el.dataset.fill) {
        case 'nama': el.textContent = user.nama; break;
        case 'nim': el.textContent = user.nim; break;
        case 'inisial': el.textContent = user.nama.charAt(0).toUpperCase(); break;
        case 'durasi': el.textContent = durasi + ' jam'; break;
        case 'cek-durasi': el.textContent = dipersingkat(durasi) ? 'Durasi ' + durasi + ' jam dipersingkat sampai 15.30 WIB' : 'Durasi ' + durasi + ' jam, tidak melewati 15.30 WIB'; break;
        case 'batas': el.textContent = batas(durasi) + ' WIB'; break;
        case 'mulai': el.textContent = jam(getMulai()) + ' WIB'; break;
        case 'catatan':
          if (dipersingkat(durasi) && bukaSekarang()) {
            el.textContent = 'Durasi dipersingkat, tersisa ' + tersisa(durasi) + ' menit (batas 15.30 WIB).'; el.hidden = false;
          } else el.hidden = true;
          break;
        case 'info-tutup':
          if (!bukaSekarang()) { el.textContent = 'Peminjaman hanya bisa dilakukan Senin–Jumat, 08.00–15.30 WIB.'; el.hidden = false; } else el.hidden = true;
          break;
        case 'cek-jam':
          el.textContent = bukaSekarang() ? 'Lolos' : 'Tidak lolos';
          el.className = 'chip ' + (bukaSekarang() ? 'chip-ok' : 'chip-bad');
          break;
        case 'batas-pendek': el.textContent = batas(durasi); break;
      }
    });

    /* Tombol yang butuh jam operasional: nonaktif di luar Senin-Jumat 08.00-15.30 */
    document.querySelectorAll('[data-butuh-jam]').forEach(function (a) {
      if (!bukaSekarang()) { a.classList.add('is-disabled'); a.setAttribute('aria-disabled', 'true'); a.addEventListener('click', function (e) { e.preventDefault(); }); }
    });
    /* Konfirmasi peminjaman: kunci jam mulai = jam sebenarnya saat ditekan */
    document.querySelectorAll('[data-simpan-mulai]').forEach(function (a) {
      a.addEventListener('click', function () { if (bukaSekarang()) simpanMulai(); });
    });

    /* Formulir tanpa server: <form data-go="halaman.html">
       data-save="user" -> simpan NIM/nama; <select name="peran"> -> pilih folder tujuan */
    document.querySelectorAll('form[data-go]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (form.dataset.save === 'user') {
          var nim = (form.querySelector('[name=nim]') || {}).value;
          var nama = (form.querySelector('[name=nama]') || {}).value;
          var data = {};
          if (nim && nim.trim()) data.nim = nim.trim();
          if (nama && nama.trim()) data.nama = nama.trim();
          store(function () { localStorage.setItem(KEY_USER, JSON.stringify(data)); });
        }
        var peran = form.querySelector('[name=peran]');
        location.href = peran ? peran.value : form.dataset.go;
      });
    });

    /* Reset status: <a data-reset="durasi|all"> */
    document.querySelectorAll('[data-reset]').forEach(function (a) {
      a.addEventListener('click', function () {
        store(function () {
          localStorage.removeItem(KEY_DURASI);
          localStorage.removeItem(KEY_MULAI);
          if (a.dataset.reset === 'all') localStorage.removeItem(KEY_USER);
        });
      });
    });
  });
})();

/* GOWES-LABEL — isi data-label tiap <td> dari <th> supaya tabel di HP (<=640px) tampil sebagai kartu berlabel. */
(function () {
  'use strict';
  function beri(t) {
    var h = [].map.call(t.querySelectorAll('thead th'), function (th) { return th.textContent.trim(); });
    [].forEach.call(t.querySelectorAll('tbody tr'), function (tr) {
      [].forEach.call(tr.children, function (td, i) {
        if (td.tagName === 'TD' && !td.hasAttribute('data-label')) td.setAttribute('data-label', h[i] || '');
      });
    });
  }
  document.addEventListener('DOMContentLoaded', function () {
    [].forEach.call(document.querySelectorAll('table.tbl'), function (t) {
      beri(t);
      if (window.MutationObserver) new MutationObserver(function () { beri(t); }).observe(t, { childList: true, subtree: true });
    });
  });
})();
