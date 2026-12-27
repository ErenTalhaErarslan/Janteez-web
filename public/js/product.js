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

const fitBox = document.getElementById('pdFitBox');
const makeSel = document.getElementById('pdMake');
const modelSel = document.getElementById('pdModel');
const fitRes = document.getElementById('pdFitRes');
const quoteMakeSel = document.querySelector('#talep select[data-car-make]');
const quoteModelSel = document.querySelector('#talep select[data-car-model]');

if (fitBox && makeSel && modelSel && fitRes) {
  const wheelPcdTokens = (fitBox.dataset.pcd || '')
    .toLowerCase()
    .split(/[\/,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const wheelEt = fitBox.dataset.et || '';
  let vehicleMap = {};

  fetch('/js/vehicles.json?v=20261220_48')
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

  makeSel.addEventListener('change', () => {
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
  });

  modelSel.addEventListener('change', evaluate);
}

// Hero Renk & Boyut Konfigüratörü + Fotoğraf Tonuna Kalibreli Gerçekçi Renk Geçişi
const cfg = document.getElementById('acgConfig');
const colorLabel = document.getElementById('acgColorLabel');
const colorSwatches = [...document.querySelectorAll('#acgConfig .acg-color-swatch[data-color]')];
const sizeChips = [...document.querySelectorAll('#acgConfig .acg-size-chip[data-size]')];
const colorSel = document.querySelector('#talep select[name="renk"]');
const sizeSel = document.querySelector('#talep select[name="cap"]');
const wheelImgs = [...document.querySelectorAll('.acg-wheel-fig img, .acg-float-detail img, .acg-card-foot-wheel img')];

const sourceImgCache = new Map();
const recolorUrlCache = new Map();

function clamp255(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

function loadSourceImage(src) {
  if (sourceImgCache.has(src)) return sourceImgCache.get(src);
  const p = new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
  sourceImgCache.set(src, p);
  return p;
}

function finishProfile(name, base, tone) {
  if (!name || name === base) return null;
  const n = name.toLowerCase();
  const t = tone || 'mid';

  if (/red lettering/.test(n)) {
    if (t === 'dark') return { mul: 0.95, contrast: 1.06, sat: 1.0, pow: 1.0, tint: null, mix: 0 };
    return { mul: 0.48, contrast: 1.24, sat: 0.12, pow: 1.15, tint: [22, 24, 28], mix: 0.12 };
  }
  if (/copper/.test(n)) {
    if (t === 'dark') return { mul: 1.55, contrast: 0.94, sat: 0.15, pow: 0.85, tint: [184, 108, 62], mix: 0.56 };
    if (t === 'mid') return { mul: 0.96, contrast: 1.08, sat: 0.15, pow: 1.0, tint: [176, 98, 52], mix: 0.55 };
    return { mul: 0.84, contrast: 1.08, sat: 0.15, pow: 1.05, tint: [172, 95, 50], mix: 0.55 };
  }
  if (/bronze/.test(n)) {
    if (t === 'dark') return { mul: 1.32, contrast: 0.98, sat: 0.15, pow: 0.88, tint: [148, 118, 82], mix: 0.48 };
    if (t === 'mid') return { mul: 0.86, contrast: 1.08, sat: 0.15, pow: 1.05, tint: [138, 108, 74], mix: 0.46 };
    return { mul: 0.78, contrast: 1.10, sat: 0.15, pow: 1.08, tint: [134, 104, 70], mix: 0.46 };
  }
  if (/machined|diamond.*black|black.*diamond/.test(n)) {
    if (t === 'dark') return { mul: 1.28, contrast: 1.22, sat: 0.12, pow: 0.92, tint: null, mix: 0 };
    if (t === 'mid') return { mul: 0.84, contrast: 1.34, sat: 0.12, pow: 1.08, tint: null, mix: 0 };
    return { mul: 0.70, contrast: 1.36, sat: 0.12, pow: 1.12, tint: null, mix: 0 };
  }
  if (/gloss.*black|liquid black|tinted.*black/.test(n)) {
    if (t === 'dark') return { mul: 0.86, contrast: 1.12, sat: 0.06, pow: 1.12, tint: [10, 12, 16], mix: 0.20 };
    if (t === 'mid') return { mul: 0.44, contrast: 1.34, sat: 0.06, pow: 1.28, tint: [8, 10, 14], mix: 0.24 };
    return { mul: 0.34, contrast: 1.38, sat: 0.06, pow: 1.32, tint: [8, 10, 14], mix: 0.24 };
  }
  if (/tarmac|matt.*black|matte.*black|satin.*black/.test(n)) {
    if (t === 'dark') return { mul: 0.90, contrast: 1.06, sat: 0.06, pow: 1.06, tint: [28, 30, 35], mix: 0.16 };
    if (t === 'mid') return { mul: 0.50, contrast: 1.18, sat: 0.06, pow: 1.18, tint: [26, 28, 33], mix: 0.22 };
    return { mul: 0.40, contrast: 1.22, sat: 0.06, pow: 1.24, tint: [24, 26, 31], mix: 0.22 };
  }
  if (/charcoal|brushed dark|gunmetal|anthracite|graphite|stone dark|himalaya|vulcano|storm|matte grey|titan|grigio/.test(n)) {
    if (t === 'dark') return { mul: 1.42, contrast: 0.94, sat: 0.10, pow: 0.88, tint: [92, 98, 106], mix: 0.18 };
    if (t === 'mid') return { mul: 0.88, contrast: 1.08, sat: 0.10, pow: 1.04, tint: [84, 90, 98], mix: 0.18 };
    return { mul: 0.68, contrast: 1.14, sat: 0.10, pow: 1.10, tint: [78, 84, 92], mix: 0.18 };
  }
  if (/brushed clear|platinum|liquid metal|brushed|fog|silver/.test(n)) {
    if (t === 'dark') return { mul: 1.95, contrast: 0.86, sat: 0.06, pow: 0.78, tint: [215, 220, 226], mix: 0.22 };
    if (t === 'mid') return { mul: 1.18, contrast: 1.00, sat: 0.06, pow: 0.94, tint: [220, 224, 230], mix: 0.12 };
    return { mul: 1.04, contrast: 1.02, sat: 0.06, pow: 0.98, tint: [225, 229, 234], mix: 0.08 };
  }
  return null;
}

function renderRecoloredUrl(src, colorName, base, tone) {
  const key = `${src}|${colorName}`;
  if (recolorUrlCache.has(key)) return Promise.resolve(recolorUrlCache.get(key));

  const prof = finishProfile(colorName, base, tone);
  if (!prof) return Promise.resolve(src);

  return loadSourceImage(src).then((img) => {
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h) return src;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return src;

    ctx.drawImage(img, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;

    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3];
      if (a === 0) continue;

      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];

      // Merkez kapak/logo gibi belirgin renkli pikselleri koru
      if (Math.max(r, g, b) - Math.min(r, g, b) > 45) continue;

      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      let nr = lum + (r - lum) * prof.sat;
      let ng = lum + (g - lum) * prof.sat;
      let nb = lum + (b - lum) * prof.sat;

      nr = Math.pow(clamp255(nr) / 255, prof.pow) * 255 * prof.mul;
      ng = Math.pow(clamp255(ng) / 255, prof.pow) * 255 * prof.mul;
      nb = Math.pow(clamp255(nb) / 255, prof.pow) * 255 * prof.mul;

      nr = (nr - 128) * prof.contrast + 128;
      ng = (ng - 128) * prof.contrast + 128;
      nb = (nb - 128) * prof.contrast + 128;

      if (prof.tint && prof.mix > 0) {
        const shade = Math.min(1, Math.max(0, (0.2126 * nr + 0.7152 * ng + 0.0722 * nb) / 255));
        const tFactor = prof.mix * (0.35 + 0.65 * shade);
        nr = nr * (1 - tFactor) + prof.tint[0] * (0.45 + 1.05 * shade) * tFactor;
        ng = ng * (1 - tFactor) + prof.tint[1] * (0.45 + 1.05 * shade) * tFactor;
        nb = nb * (1 - tFactor) + prof.tint[2] * (0.45 + 1.05 * shade) * tFactor;
      }

      d[i] = clamp255(nr);
      d[i + 1] = clamp255(ng);
      d[i + 2] = clamp255(nb);
    }

    ctx.putImageData(imgData, 0, 0);
    return new Promise((resolve) => {
      if (canvas.toBlob) {
        canvas.toBlob((blob) => {
          const out = blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png');
          recolorUrlCache.set(key, out);
          resolve(out);
        }, 'image/webp', 0.92);
      } else {
        const out = canvas.toDataURL('image/png');
        recolorUrlCache.set(key, out);
        resolve(out);
      }
    });
  }).catch(() => src);
}

for (const im of wheelImgs) {
  im.dataset.origSrc = im.getAttribute('src') || '';
  im.style.filter = '';
}

if (cfg && colorSwatches.length) {
  const baseColor = cfg.dataset.baseColor || colorSwatches[0].dataset.color;
  const photoTone = cfg.dataset.photoTone || 'mid';
  let activeColor = baseColor;

  const setColor = (val) => {
    if (!val) return;
    activeColor = val;
    for (const btn of colorSwatches) btn.classList.toggle('active', btn.dataset.color === val);
    if (colorLabel) colorLabel.textContent = val;
    if (colorSel && colorSel.value !== val) colorSel.value = val;

    if (val === baseColor || !finishProfile(val, baseColor, photoTone)) {
      for (const im of wheelImgs) {
        im.style.filter = '';
        if (im.dataset.origSrc) im.src = im.dataset.origSrc;
      }
      return;
    }

    const uniqueSrcs = [...new Set(wheelImgs.map((im) => im.dataset.origSrc).filter(Boolean))];
    for (const src of uniqueSrcs) {
      renderRecoloredUrl(src, val, baseColor, photoTone).then((url) => {
        if (activeColor !== val) return;
        for (const im of wheelImgs) {
          if (im.dataset.origSrc === src) {
            im.style.filter = '';
            im.src = url;
          }
        }
      });
    }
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
