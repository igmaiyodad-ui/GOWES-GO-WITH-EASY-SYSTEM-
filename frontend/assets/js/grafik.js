/* GRAFIK dashboard. Data di bawah ini data CONTOH.
   Saat backend siap, ganti isi objek DATA dengan hasil query (json_encode dari PHP). */
(function () {
  if (typeof Chart === 'undefined') return;
  var C = { p: '#3a32a5', pd: '#241f78', pl: '#b9b6ea', grid: '#e2e2ee', ink: '#1a1a2e', muted: '#7a7a90' };
  Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
  Chart.defaults.font.size = 11;
  Chart.defaults.color = C.ink;

  var DATA = {
    tanggal: ['25/11', '27/11', '1/12', '3/12', '5/12', '7/12'],
    unit: {
      1: [1, 12, 5, 5, 2, 1], 2: [2, 5, 0, 7, 10, 4], 3: [0, 0, 3, 5, 8, 5],
      4: [8, 9, 5, 4, 3, 7], 5: [3, 8, 6, 3, 13, 2], 6: [10, 10, 4, 3, 6, 4],
      7: [11, 17, 7, 3, 4, 8], 8: [5, 6, 2, 0, 1, 3], 9: [9, 10, 2, 9, 1, 9],
      10: [9, 10, 2, 9, 1, 9], 11: [11, 6, 7, 5, 5, 7], 12: [5, 3, 9, 8, 6, 4]
    },
    pie: { tepat: 27, terlambat: 6 },
    shelter: { label: ['Week1', 'Week2', 'Week3', 'Week4'], s1: [15, 26, 40, 11], s2: [28, 8, 13, 3] },
    sering: { label: ['GB01', 'GB02', 'GB03', 'GB04', 'GB05', 'GB06', 'GB08', 'GB09', 'GB10', 'GB11', 'GB12'], nilai: [10, 8, 15, 4, 4, 9, 13, 2, 6, 1, 8] }
  };
  var WARNA = ['#3a32a5', '#b9b6ea', '#241f78', '#d9d8f4', '#8f8ad8', '#c9c7f2', '#e6e5f7', '#f0effb', '#ece8f5', '#d64545', '#f6eeb0', '#8a6a00'];

  function el(id) { return document.getElementById(id); }
  var scaleXY = { x: { grid: { color: C.grid, borderDash: [3, 3] } }, y: { beginAtZero: true, grid: { color: C.grid, borderDash: [3, 3] } } };

  if (el('chartJumlah')) {
    var ds = [];
    for (var i = 1; i <= 12; i++) ds.push({ label: String(i), data: DATA.unit[i], borderColor: WARNA[i - 1], backgroundColor: WARNA[i - 1] + '33', pointBackgroundColor: '#fff', pointBorderColor: WARNA[i - 1], fill: true, tension: 0, borderWidth: 1.6, pointRadius: 3 });
    new Chart(el('chartJumlah'), { type: 'line', data: { labels: DATA.tanggal, datasets: ds }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } } }, scales: scaleXY } });
  }
  if (el('chartPie')) {
    var tot = DATA.pie.tepat + DATA.pie.terlambat;
    new Chart(el('chartPie'), {
      type: 'pie',
      data: { labels: ['Tepat Waktu', 'Terlambat'], datasets: [{ data: [DATA.pie.tepat, DATA.pie.terlambat], backgroundColor: [C.p, C.pl], borderWidth: 0 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } },
        tooltip: { callbacks: { label: function (c) { return ' ' + c.label + ': ' + c.parsed + ' (' + (c.parsed / tot * 100).toFixed(2) + '%)'; } } } } }
    });
  }
  if (el('chartShelter')) {
    new Chart(el('chartShelter'), {
      type: 'line',
      data: { labels: DATA.shelter.label, datasets: [
        { label: 'Shelter1', data: DATA.shelter.s1, borderColor: C.p, pointBackgroundColor: '#fff', pointBorderColor: C.p, tension: .4, borderWidth: 1.8 },
        { label: 'Shelter2', data: DATA.shelter.s2, borderColor: C.pl, pointBackgroundColor: '#fff', pointBorderColor: C.pl, tension: .4, borderWidth: 1.8 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } } }, scales: scaleXY }
    });
  }
  if (el('chartSering')) {
    new Chart(el('chartSering'), {
      type: 'bar',
      data: { labels: DATA.sering.label, datasets: [{ label: 'Jumlah Sepeda', data: DATA.sering.nilai, backgroundColor: C.p, borderRadius: 4, barThickness: 20 }] },
      options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10 } } }, scales: { x: { position: 'top', beginAtZero: true, grid: { color: C.grid, borderDash: [3, 3] } }, y: { grid: { display: false } } } }
    });
  }
})();
