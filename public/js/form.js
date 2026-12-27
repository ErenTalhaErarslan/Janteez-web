// JANTEEZ form.js - Fitment talep/iletişim formu doğrulaması + Lazy Araç Marka/Model seçici
import { loadVehicles } from './vehicles-loader.js?v=20261220_55';

const WA = '905300000000';

const carForms = [...document.querySelectorAll('form')].filter(
  (f) => f.querySelector('[data-car-make]') && f.querySelector('[data-car-model]')
);

for (const form of carForms) {
  const makeSel = form.querySelector('[data-car-make]');
  const modelSel = form.querySelector('[data-car-model]');
  if (!makeSel || !modelSel) continue;

  let cachedMap = null;
  let loadStarted = false;
  let changeSeq = 0;

  const populateModels = (vehicleMap) => {
    const mk = makeSel.value;
    const pending = modelSel.dataset.pendingModel || '';
    modelSel.length = 0;
    if (!mk) {
      modelSel.disabled = true;
      modelSel.add(new Option('Önce Marka Seçin', ''));
    } else if (mk === 'Diğer' || !Array.isArray(vehicleMap[mk])) {
      modelSel.disabled = false;
      modelSel.add(new Option('Diğer / Belirtilecek', 'Diğer / Belirtilecek'));
      modelSel.value = 'Diğer / Belirtilecek';
    } else {
      modelSel.disabled = false;
      modelSel.add(new Option('Model / Kasa Seçin', ''));
      for (const model of vehicleMap[mk]) modelSel.add(new Option(model, model));
      if (pending && vehicleMap[mk].includes(pending)) {
        modelSel.value = pending;
      }
    }
    delete modelSel.dataset.pendingModel;
  };

  const ensureVehicles = () => {
    if (cachedMap) return Promise.resolve(cachedMap);
    if (!loadStarted) {
      loadStarted = true;
      return loadVehicles().then((data) => {
        cachedMap = data || {};
        if (makeSel.options.length <= 1) {
          for (const mk of Object.keys(cachedMap)) makeSel.add(new Option(mk, mk));
          makeSel.add(new Option('Diğer', 'Diğer'));
        }
        return cachedMap;
      });
    }
    return loadVehicles().then((data) => {
      cachedMap = data || {};
      return cachedMap;
    });
  };

  const warmLoad = () => {
    ensureVehicles();
  };

  makeSel.addEventListener('pointerdown', warmLoad, { once: true });
  makeSel.addEventListener('focus', warmLoad, { once: true });
  makeSel.addEventListener('change', () => {
    const seq = ++changeSeq;
    if (cachedMap) {
      populateModels(cachedMap);
      return;
    }
    ensureVehicles().then((vehicleMap) => {
      if (seq === changeSeq) populateModels(vehicleMap);
    });
  });

  if (makeSel.value) {
    ensureVehicles().then((vehicleMap) => populateModels(vehicleMap));
  }
}

for (const tel of document.querySelectorAll('input[name="tel"]')) {
  tel.addEventListener('input', () => {
    const clean = tel.value.replace(/\D/g, '').slice(0, 11);
    if (tel.value !== clean) tel.value = clean;
  });
}

for (const form of document.querySelectorAll('form[data-wa]')) {
  const out = form.querySelector('.j-form-err');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let first = null;
    for (const el of form.elements) {
      if (!el.name) continue;
      const ok = el.checkValidity();
      el.setAttribute('aria-invalid', String(!ok));
      if (!ok && !first) first = el;
    }
    if (first) {
      if (out) {
        out.textContent =
          first.name === 'tel'
            ? 'Lütfen sadece rakam kullanarak geçerli bir telefon numarası girin (10–11 hane).'
            : 'Lütfen zorunlu alanları doldurun.';
      }
      first.focus();
      return;
    }
    if (out) out.textContent = '';
    const lines = [form.dataset.wa];
    for (const el of form.elements) {
      const v = el.name ? el.value.trim() : '';
      if (v) lines.push(`${el.dataset.l || el.name}: ${v}`);
    }
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  });
}
