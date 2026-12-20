// JANTEEZ product.js - Diyagonal Çift Açı Jant Sahnesi + Anlık Şasi/PCD Uyum Motoru
const stage = document.getElementById('acgStage');
const figPrimary = document.querySelector('.acg-wheel-primary');
const figSecondary = document.querySelector('.acg-wheel-secondary');
if (stage && figPrimary && figSecondary) {
  figPrimary.addEventListener('click', () => stage.classList.remove('swap'));
  figSecondary.addEventListener('click', () => stage.classList.add('swap'));
}

const CARS = {
  'BMW': [
    ['1 Serisi (F40 / F70)', '5x112'], ['1 Serisi (E87 / F20)', '5x120'],
    ['2 Serisi / M2 (G42 / G87)', '5x112'], ['2 Serisi / M2 (F22 / F87)', '5x120'],
    ['3 Serisi / M3 (G20 / G80)', '5x112'], ['3 Serisi / M3 (E90 / F30 / F80)', '5x120'],
    ['4 Serisi / M4 (G22 / G82)', '5x112'], ['4 Serisi / M4 (F32 / F82)', '5x120'],
    ['5 Serisi / M5 (G30 / G60 / F90)', '5x112'], ['5 Serisi (E60 / F10)', '5x120'],
    ['X1 / X2 / X3 / X5 (G & U Kasa)', '5x112']
  ],
  'Mercedes-Benz': [
    ['A / CLA Serisi (W177 / C118)', '5x112'], ['C Serisi (W204 / W205 / W206)', '5x112'],
    ['E Serisi (W212 / W213 / W214)', '5x112'], ['CLE / CLS / AMG GT', '5x112'],
    ['GLA / GLB / GLC (X253 / X254)', '5x112'], ['S Serisi (W222 / W223)', '5x112']
  ],
  'Audi': [
    ['A3 / S3 / RS3 (8P / 8V / 8Y)', '5x112'], ['A4 / S4 / RS4 (B8 / B9)', '5x112'],
    ['A5 / S5 / RS5 (8T / F5)', '5x112'], ['A6 / RS6 / A7 (C7 / C8)', '5x112'],
    ['Q3 / Q5 / Q7 / e-tron', '5x112'], ['A1 / TT (8N)', '5x100']
  ],
  'Volkswagen': [
    ['Golf 7 / 7.5 / 8 / GTI / R', '5x112'], ['Passat B8 / Arteon', '5x112'],
    ['Tiguan / T-Roc / Caddy', '5x112'], ['Scirocco / Jetta', '5x112'],
    ['Polo (6R / AW) / Taigo', '5x100']
  ],
  'Porsche': [
    ['Macan (95B)', '5x112'], ['911 / Taycan / Panamera / Cayenne', '5x130']
  ],
  'Cupra / Seat / Skoda': [
    ['Cupra Formentor / Leon', '5x112'], ['Seat Leon (5F / KL) / Ateca', '5x112'],
    ['Skoda Octavia / Superb / Kodiaq', '5x112'], ['Seat Ibiza / Skoda Fabia / Scala', '5x100']
  ],
  'Togg & Tesla': [
    ['Togg T10X / T10F', '5x114.3'], ['Tesla Model Y / Model 3', '5x114.3']
  ],
  'Honda & Toyota': [
    ['Honda Civic (FD6 / FC5 / FE1)', '5x114.3'], ['Civic Type-R (FK8 / FL5)', '5x120'],
    ['Toyota Corolla (E170 / E210) / C-HR', '5x114.3'], ['Honda Jazz / City', '4x100']
  ],
  'Renault & Fiat': [
    ['Renault Megane 4 / Austral / Talisman', '5x114.3'], ['Renault Clio 4 / Clio 5', '4x100'],
    ['Fiat Egea / Doblo', '5x98'], ['Fiat Punto / 500', '4x100']
  ],
  'Chery / Hyundai / Kia': [
    ['Chery Omoda 5 / Tiggo 7 & 8 Pro', '5x114.3'], ['Hyundai Tucson / i30 / Kona', '5x114.3'],
    ['Kia Sportage / Ceed / Proceed', '5x114.3'], ['Hyundai i20 / Bayon', '4x100']
  ]
};

const fitBox = document.getElementById('pdFitBox');
const makeSel = document.getElementById('pdMake');
const modelSel = document.getElementById('pdModel');
const fitRes = document.getElementById('pdFitRes');
const quoteCarInput = document.querySelector('#talep input[name="arac"]');

if (fitBox && makeSel && modelSel && fitRes) {
  const wheelPcd = (fitBox.dataset.pcd || '').toLowerCase();
  const wheelEt = fitBox.dataset.et || '';

  for (const mk of Object.keys(CARS)) makeSel.add(new Option(mk, mk));

  function evaluate() {
    const mk = makeSel.value;
    const idxOpt = modelSel.selectedIndex;
    if (!mk || idxOpt <= 0) {
      fitRes.className = 'acg-fit-res';
      fitRes.textContent = '';
      return;
    }
    const [label, carPcd] = CARS[mk][idxOpt - 1];
    if (quoteCarInput) quoteCarInput.value = `${mk.split(' ')[0]} ${label}`;

    if (wheelPcd.includes(carPcd.toLowerCase())) {
      fitRes.className = 'acg-fit-res ok';
      fitRes.textContent = `✓ ${label} (${carPcd}) ile uyumlu (${wheelEt}). Yan sütundan teklif isteyebilirsiniz.`;
    } else {
      fitRes.className = 'acg-fit-res warn';
      fitRes.textContent = `ℹ ${label} (${carPcd}), standart bijondan (${fitBox.dataset.pcd}) farklıdır; özel aplikasyon için danışın.`;
    }
  }

  makeSel.addEventListener('change', () => {
    const mk = makeSel.value;
    modelSel.length = 0;
    if (!mk || !CARS[mk]) {
      modelSel.disabled = true;
      modelSel.add(new Option('Önce Marka Seçin', ''));
    } else {
      modelSel.disabled = false;
      modelSel.add(new Option('Model / Kasa Seçin', ''));
      for (const [label, pcd] of CARS[mk]) modelSel.add(new Option(`${label} (${pcd})`, label));
    }
    evaluate();
  });

  modelSel.addEventListener('change', evaluate);
}
