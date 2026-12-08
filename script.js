
// [state, projected population, seats before, seats after]
const raw = [
  ['Andaman and Nicobar', 406000, 1, 1], ['Andhra Pradesh', 53709000, 25, 38],
  ['Arunachal Pradesh', 1604000, 2, 3], ['Assam', 36717000, 14, 21],
  ['Bihar', 132265000, 40, 60], ['Chandigarh', 1267000, 1, 2],
  ['Chhattisgarh', 31211000, 11, 16], ['Dadra & NH and Daman & Diu', 1541000, 2, 2],
  ['Delhi', 22540000, 7, 11], ['Goa', 1599000, 2, 3],
  ['Gujarat', 74086000, 26, 39], ['Haryana', 31299000, 10, 15],
  ['Himachal Pradesh', 7579000, 4, 6], ['Jammu and Kashmir', 13896000, 5, 7],
  ['Jharkhand', 40958000, 14, 21], ['Karnataka', 68962000, 28, 42],
  ['Keralam', 36207000, 20, 30], ['Ladakh', 305000, 1, 1],
  ['Lakshadweep', 70000, 1, 1], ['Madhya Pradesh', 89673000, 29, 43],
  ['Maharashtra', 129308000, 48, 72], ['Manipur', 3311000, 2, 3],
  ['Meghalaya', 3440000, 2, 3], ['Mizoram', 1272000, 1, 2],
  ['Nagaland', 2294000, 1, 2], ['Odisha', 47147000, 21, 31],
  ['Puducherry', 1757000, 1, 2], ['Punjab', 31318000, 13, 20],
  ['Rajasthan', 83642000, 25, 38], ['Sikkim', 708000, 1, 2],
  ['Tamil Nadu', 77546000, 39, 59], ['Telangana', 38636000, 17, 26],
  ['Tripura', 4260000, 2, 3], ['Uttar Pradesh', 242859000, 80, 120],
  ['Uttarakhand', 11993000, 5, 8], ['West Bengal', 100522000, 42, 63]
];

const all = raw.map(r => ({
  n: r[0], p: r[1], sb: r[2], sa: r[3],
  b: Math.round(r[1] / r[2]), a: Math.round(r[1] / r[3])
}));

const fmt = v => v.toLocaleString('en-IN');
const lbl = v => (v / 1e6).toFixed(2) + 'M';

let rows = [];
let chart;

const endLabels = {
  id: 'endLabels',
  afterDatasetsDraw(c) {
    const ctx = c.ctx;
    ctx.save();
    ctx.font = '11px Arial';
    ctx.fillStyle = '#1a1a1a';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    c.data.datasets.forEach((ds, i) => {
      c.getDatasetMeta(i).data.forEach((bar, j) => {
        ctx.fillText(lbl(ds.data[j]), bar.x + 5, bar.y);
      });
    });
    ctx.restore();
  }
};

function build(ascending) {
  rows = all.slice().sort((x, y) => ascending ? x.b - y.b : y.b - x.b);
  if (chart) chart.destroy();
  chart = new Chart(document.getElementById('chart'), {
    type: 'bar',
    plugins: [endLabels],
    data: {
      labels: rows.map(r => r.n),
      datasets: [
        { label: 'Before', data: rows.map(r => r.b), backgroundColor: '#257de0', borderRadius: 3, barThickness: 14 },
        { label: 'After',  data: rows.map(r => r.a), backgroundColor: '#f47230', borderRadius: 3, barThickness: 14 }
      ]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: c => {
              const r = rows[c.dataIndex];
              const seats = c.datasetIndex === 0 ? r.sb : r.sa;
              return c.dataset.label + ': ' + fmt(c.parsed.x) + ' per MP (' + seats + ' seats)';
            },
            afterBody: i => ['Projected population ' + fmt(rows[i[0].dataIndex].p)]
          }
        }
      },
      scales: {
        x: { min: 0, max: 4000000, grid: { color: '#e7e7e7' },
             ticks: { color: '#666', stepSize: 1000000, callback: v => (v / 1e6).toFixed(1) + 'M' } },
        y: { grid: { display: false }, ticks: { color: '#444', font: { size: 12 }, autoSkip: false } }
      }
    }
  });
}

document.getElementById('low').onclick = function () {
  this.classList.add('on'); document.getElementById('high').classList.remove('on'); build(true);
};
document.getElementById('high').onclick = function () {
  this.classList.add('on'); document.getElementById('low').classList.remove('on'); build(false);
};

build(true);
