// JANTEEZ fitment.js - Lazy yüklenen şasi/PCD uyum kontrol motoru
import { loadVehicles } from './vehicles-loader.js?v=20261220_55';

export function inferPcds(brand, model) {
  const m = model.toLowerCase();
  if (brand === 'BMW') {
    if (/\b(e39|e46|e53|e60|e61|e63|e64|e65|e66|e70|e71|e72|e81|e82|e83|e84|e85|e86|e87|e88|e89|e90|e91|e92|e93|f01|f02|f06|f07|f10|f11|f12|f13|f15|f16|f18|f20|f21|f22|f23|f25|f26|f30|f31|f32|f33|f34|f35|f36|f80|f82|f83|f85|f86|f87)\b/.test(m)) return ['5x120'];
    return ['5x112'];
  }
  if (brand === 'Mercedes') {
    if (/\b(g\s*serisi|w463)\b/.test(m)) return ['5x130'];
    return ['5x112'];
  }
  if (brand === 'Cupra') return ['5x112'];
  if (brand === 'Audi') {
    if (/\b(a1|a2|8n)\b/.test(m)) return ['5x100'];
    if (/\b4l\b/.test(m)) return ['5x130'];
    return ['5x112'];
  }
  if (brand === 'Volkswagen') {
    if (/\b(polo|t-cross|taigo|fox|up)\b/.test(m)) return ['5x100'];
    if (/\b(7l|7p)\b/.test(m)) return ['5x130'];
    if (/\b(transporter|t5|t6)\b/.test(m)) return ['5x120'];
    return ['5x112'];
  }
  if (brand === 'Seat') {
    if (/\b(ibiza|arona|toledo|cordoba|mii)\b/.test(m)) return ['5x100'];
    return ['5x112'];
  }
  if (brand === 'Porsche') {
    if (/\bmacan\b/.test(m) && !/electric/.test(m)) return ['5x112'];
    return ['5x130'];
  }
  if (brand === 'Ferrari') {
    if (/\b(360|f430|456|550|575|612|enzo|599)\b/.test(m)) return ['5x108'];
    return ['5x114.3'];
  }
  if (brand === 'Fiat') {
    if (/\b(egea|tipo|500l|doblo)\b/.test(m)) return ['5x98'];
    if (/\b500x\b/.test(m)) return ['5x110'];
    if (/\bpunto\b/.test(m)) return ['4x100'];
    return ['4x98'];
  }
  if (brand === 'Renault') {
    if (/\b(clio|taliant|symbol|twingo|zoe)\b/.test(m)) return ['4x100'];
    return ['5x114.3'];
  }
  if (brand === 'Citroen') {
    if (/\b(c5|c6|berlingo|spacetourer|jumpy)\b/.test(m)) return ['5x108'];
    return ['4x108'];
  }
  if (brand === 'Honda') {
    if (/type[- ]?r|\b(fk8|fl5)\b/.test(m)) return ['5x120'];
    if (/\b(jazz|city)\b/.test(m)) return ['4x100'];
    return ['5x114.3'];
  }
  return [];
}

let initialized = false;

export function initFitment(triggerChange = false) {
  const fitBox = document.getElementById('pdFitBox');
  const makeSel = document.getElementById('pdMake');
  const modelSel = document.getElementById('pdModel');
  const fitRes = document.getElementById('pdFitRes');
  if (initialized || !fitBox || !makeSel || !modelSel || !fitRes) return Promise.resolve();
  initialized = true;

  const quoteMakeSel = document.querySelector('#talep select[data-car-make]');
  const quoteModelSel = document.querySelector('#talep select[data-car-model]');
  const wheelPcdTokens = (fitBox.dataset.pcd || '')
    .toLowerCase()
    .split(/[\/,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const wheelEt = fitBox.dataset.et || '';
  let vehicleMap = {};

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
    const matched = pcds.filter((p) => wheelPcdTokens.includes(p.toLowerCase()));
    const pcdLabel = pcds.join(' / ');

    if (matched.length > 0) {
      fitRes.className = 'acg-fit-res ok';
      fitRes.textContent = `✓ ${mk} ${model} (${matched.join(' / ')}) ile uyumlu · ${wheelEt}. Teklif formuna aktarıldı.`;
    } else if (pcdLabel) {
      fitRes.className = 'acg-fit-res warn';
      fitRes.textContent = `✕ ${mk} ${model} (${pcdLabel}) bu jantın bijon ölçüsüyle (${fitBox.dataset.pcd}) uyumlu değil.`;
    } else {
      fitRes.className = 'acg-fit-res warn';
      fitRes.textContent = `ℹ ${mk} ${model} için bijon ve kaliper uyumu teklif aşamasında doğrulanır.`;
    }
  }

  function populateModels() {
    const mk = makeSel.value;
    modelSel.length = 0;
    if (!mk || !Array.isArray(vehicleMap[mk])) {
      modelSel.disabled = true;
      modelSel.add(new Option('Önce Marka Seçin', ''));
    } else {
      modelSel.disabled = false;
      modelSel.add(new Option('Model / Kasa', ''));
      for (const model of vehicleMap[mk]) modelSel.add(new Option(model, model));
    }
    evaluate();
  }

  makeSel.addEventListener('change', populateModels);
  modelSel.addEventListener('change', evaluate);

  return loadVehicles().then((data) => {
    vehicleMap = data || {};
    if (makeSel.options.length <= 1) {
      for (const mk of Object.keys(vehicleMap)) makeSel.add(new Option(mk, mk));
    }
    if (triggerChange || makeSel.value) populateModels();
  });
}
