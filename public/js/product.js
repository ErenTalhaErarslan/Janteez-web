// JANTEEZ product.js - Hafif ürün sayfası başlangıcı; recolor ve fitment modülleri etkileşimde yüklenir
const stage = document.getElementById('acgStage');
const figPrimary = document.querySelector('.acg-wheel-primary');
const figSecondary = document.querySelector('.acg-wheel-secondary');
if (stage && figPrimary && figSecondary) {
  figPrimary.addEventListener('click', () => stage.classList.remove('swap'));
  figSecondary.addEventListener('click', () => stage.classList.add('swap'));
}

// Lazy Şasi/PCD Kontrolü
const pdMake = document.getElementById('pdMake');
if (pdMake) {
  let fitmentPromise = null;
  const bootFitment = (fromChange = false) => {
    if (!fitmentPromise) {
      fitmentPromise = import('./fitment.js?v=20261220_55').then((m) => m.initFitment(fromChange));
    }
    return fitmentPromise;
  };
  pdMake.addEventListener('pointerdown', () => bootFitment(false), { once: true });
  pdMake.addEventListener('focus', () => bootFitment(false), { once: true });
  pdMake.addEventListener('change', () => bootFitment(true), { once: true });
  if (pdMake.value) bootFitment(true);
}

// Hero Renk & Boyut Konfigüratörü
const cfg = document.getElementById('acgConfig');
const colorLabel = document.getElementById('acgColorLabel');
const colorSwatches = [...document.querySelectorAll('#acgConfig .acg-color-swatch[data-color]')];
const sizeChips = [...document.querySelectorAll('#acgConfig .acg-size-chip[data-size]')];
const colorSel = document.querySelector('#talep select[name="renk"]');
const sizeSel = document.querySelector('#talep select[name="cap"]');
const wheelImgs = [...document.querySelectorAll('.acg-wheel-fig img, .acg-float-detail img, .acg-card-foot-wheel img')];

for (const im of wheelImgs) {
  im.dataset.origSrc = im.getAttribute('src') || '';
}

if (cfg && colorSwatches.length) {
  const baseColor = cfg.dataset.baseColor || colorSwatches[0].dataset.color;
  const photoTone = cfg.dataset.photoTone || 'mid';
  let activeColor = baseColor;
  let recolorPromise = null;

  const setColor = (val) => {
    if (!val) return;
    activeColor = val;
    for (const btn of colorSwatches) btn.classList.toggle('active', btn.dataset.color === val);
    if (colorLabel) colorLabel.textContent = val;
    if (colorSel && colorSel.value !== val) colorSel.value = val;

    if (val === baseColor) {
      for (const im of wheelImgs) {
        im.style.filter = '';
        if (im.dataset.origSrc) im.src = im.dataset.origSrc;
      }
      return;
    }

    if (!recolorPromise) recolorPromise = import('./recolor.js?v=20261220_55');
    recolorPromise.then(({ applyRecolor }) => {
      if (activeColor !== val) return;
      applyRecolor(wheelImgs, val, baseColor, photoTone, () => activeColor === val);
    });
  };

  for (const btn of colorSwatches) {
    btn.addEventListener('click', () => setColor(btn.dataset.color));
  }
  if (colorSel) colorSel.addEventListener('change', () => setColor(colorSel.value));
  setColor(baseColor);
}

if (sizeChips.length) {
  const setSize = (val) => {
    if (!val) return;
    for (const btn of sizeChips) btn.classList.toggle('active', btn.dataset.size === val);
    if (sizeSel && sizeSel.value !== val) sizeSel.value = val;
  };

  for (const btn of sizeChips) {
    btn.addEventListener('click', () => setSize(btn.dataset.size));
  }
  if (sizeSel) sizeSel.addEventListener('change', () => setSize(sizeSel.value));
  setSize(sizeChips[0].dataset.size);
}
