// JANTEEZ product.js - Diyagonal Çift Açı Jant Sahnesi + TURKEY_VEHICLE_MAP Şasi/PCD Uyum Motoru
const stage = document.getElementById('acgStage');
const figPrimary = document.querySelector('.acg-wheel-primary');
const figSecondary = document.querySelector('.acg-wheel-secondary');
if (stage && figPrimary && figSecondary) {
  figPrimary.addEventListener('click', () => stage.classList.remove('swap'));
  figSecondary.addEventListener('click', () => stage.classList.add('swap'));
}

function inferPcds(brand, model) {
  const m = model.toLowerCase();
  if (brand === 'BMW') {
    const has120 = /\b(e39|e46|e53|e60|e61|e63|e64|e65|e66|e70|e71|e72|e81|e82|e83|e84|e85|e86|e87|e88|e89|e90|e91|e92|e93|f01|f02|f06|f07|f10|f11|f12|f13|f15|f16|f18|f20|f21|f22|f23|f25|f26|f30|f31|f32|f33|f34|f35|f36|f80|f82|f83|f85|f86|f87)\b/.test(m);
    const has112 = /\b(f39|f40|f44|f45|f46|f48|f49|f70|f74|f78|f90|f91|f92|f93|f95|f96|f97|f98|g01|g02|g05|g06|g07|g08|g09|g11|g12|g14|g15|g16|g18|g20|g21|g22|g23|g26|g28|g29|g30|g31|g32|g38|g42|g45|g60|g61|g68|g70|g80|g81|g82|g83|g87|g90|g99|u06|u10|u11)\b/.test(m);
    if (has120 && has112) return ['5x112', '5x120'];
    if (has120) return ['5x120'];
    return ['5x112'];
  }
  if (brand === 'Mercedes' || brand === 'Cupra') return ['5x112'];
  if (brand === 'Audi') return /\b(a1|a2|tt\s*\(8n\))\b/.test(m) ? ['5x100'] : ['5x112'];
  if (brand === 'Volkswagen') return /\b(polo|taigo|fox|up)\b/.test(m) ? ['5x100'] : ['5x112'];
  if (brand === 'Seat') return /\b(ibiza|arona|toledo|cordoba|mii)\b/.test(m) ? ['5x100'] : ['5x112'];
  if (brand === 'Porsche') return /\bmacan\b/.test(m) ? ['5x112'] : ['5x130'];
  if (brand === 'Ferrari') return /\b(360|f430|456|550|575|612|enzo|599)\b/.test(m) ? ['5x108'] : ['5x114.3'];
  if (brand === 'Fiat') return /\b(egea|tipo|linea|doblo|fiorino|scudo|ducato)\b/.test(m) ? ['5x98'] : ['4x98', '4x100'];
  if (brand === 'Renault') return /\b(megane|austral|talisman|koleos|kadjar|laguna|espace|scenic|rafale)\b/.test(m) ? ['5x114.3'] : ['4x100'];
  if (brand === 'Citroen') return /\b(c5|c6|berlingo|spacetourer|jumpy)\b/.test(m) ? ['5x108'] : ['4x108'];
  if (brand === 'Honda') {
    if (/type[- ]?r|\b(fk8|fl5)\b/.test(m)) return ['5x120'];
    if (/\b(jazz|city)\b/.test(m)) return ['4x100'];
    return ['5x114.3'];
  }
  return [];
}

const fitBox = document.getElementById('pdFitBox');
const makeSel = document.getElementById('pdMake');
const modelSel = document.getElementById('pdModel');
const fitRes = document.getElementById('pdFitRes');
const quoteMakeSel = document.querySelector('#talep select[data-car-make]');
const quoteModelSel = document.querySelector('#talep select[data-car-model]');

if (fitBox && makeSel && modelSel && fitRes) {
  const wheelPcd = (fitBox.dataset.pcd || '').toLowerCase();
  const wheelEt = fitBox.dataset.et || '';
  let vehicleMap = {};

  fetch('/js/vehicles.json')
    .then((r) => (r.ok ? r.json() : {}))
    .then((data) => {
      vehicleMap = data || {};
      for (const mk of Object.keys(vehicleMap)) makeSel.add(new Option(mk, mk));
    })
    .catch(() => {});

  function syncQuoteForm(mk, model) {
    if (!quoteMakeSel || !quoteModelSel || !mk) return;
    quoteModelSel.dataset.pendingModel = model || '';
    quoteMakeSel.value = mk;
    quoteMakeSel.dispatchEvent(new Event('change'));
  }

  function evaluate() {
    const mk = makeSel.value;
    const model = modelSel.value;
    if (!mk || !model) {
      fitRes.className = 'acg-fit-res';
      fitRes.textContent = '';
      return;
    }

    syncQuoteForm(mk, model);
    const pcds = inferPcds(mk, model);
    const matched = pcds.filter((p) => wheelPcd.includes(p.toLowerCase()));
    const pcdLabel = pcds.join(' / ');

    if (matched.length > 0) {
      fitRes.className = 'acg-fit-res ok';
      fitRes.textContent = `✓ ${mk} ${model} (${matched.join(' / ')}) ile uyumlu (${wheelEt}). Teklif formu araç bilginizle güncellendi.`;
    } else if (pcdLabel) {
      fitRes.className = 'acg-fit-res warn';
      fitRes.textContent = `ℹ ${mk} ${model} (${pcdLabel}), standart bijondan (${fitBox.dataset.pcd}) farklıdır; özel aplikasyon için danışın.`;
    } else {
      fitRes.className = 'acg-fit-res warn';
      fitRes.textContent = `ℹ ${mk} ${model} için bijon ve kaliper doğrulaması teklif aşamasında yapılacaktır.`;
    }
  }

  makeSel.addEventListener('change', () => {
    const mk = makeSel.value;
    modelSel.length = 0;
    if (!mk || !Array.isArray(vehicleMap[mk])) {
      modelSel.disabled = true;
      modelSel.add(new Option('Önce Marka Seçin', ''));
    } else {
      modelSel.disabled = false;
      modelSel.add(new Option('Model / Kasa Seçin', ''));
      for (const model of vehicleMap[mk]) modelSel.add(new Option(model, model));
    }
    evaluate();
  });

  modelSel.addEventListener('change', evaluate);
}
