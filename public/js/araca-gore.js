// JANTEEZ araca-gore.js - Marka akordiyon sidebar + araç teknik bilgisi + tercih edilen jantlar vitrini
import { loadVehicles } from './vehicles-loader.js?v=20261220_55';
import { inferPcds as baseInferPcds } from './fitment.js?v=20261220_55';

const EXTRA_VEHICLES = {
  Tesla: ['Model Y'],
};

const MODEL_URLS = {
  'BMW|3 Serisi / M3 (E46, E90, F30, F80)': '/araca-gore/bmw/3-serisi-f30/',
  'BMW|3 Serisi / M3 (G20, G21, G80)': '/araca-gore/bmw/3-serisi-g20/',
  'BMW|5 Serisi / M5 (E60, F10)': '/araca-gore/bmw/5-serisi-f10/',
  'BMW|5 Serisi / M5 (G30, F90, G60)': '/araca-gore/bmw/5-serisi-g30/',
  'Mercedes|C Serisi (W204, W205, W206)': '/araca-gore/mercedes/c-serisi/',
  'Mercedes|E Serisi (W211, W212, W213, W214)': '/araca-gore/mercedes/e-serisi/',
  'Mercedes|CLA (C117, C118)': '/araca-gore/mercedes/cla/',
  'Audi|A3 (8P, 8V, 8Y)': '/araca-gore/audi/a3/',
  'Audi|A4 (B7, B8, B9)': '/araca-gore/audi/a4/',
  'Volkswagen|Golf (Mk5, Mk6, Mk7, Mk8)': '/araca-gore/volkswagen-golf/',
  'Cupra|Formentor': '/araca-gore/cupra-formentor/',
  'Honda|Civic (FD, FB, FC, FK, FE)': '/araca-gore/honda-civic/',
  'Tesla|Model Y': '/araca-gore/tesla-model-y/',
};

const URL_TO_SELECTION = Object.fromEntries(
  Object.entries(MODEL_URLS).map(([k, url]) => {
    const idx = k.indexOf('|');
    return [url, { brand: k.slice(0, idx), model: k.slice(idx + 1) }];
  })
);

const PATH_TO_BRAND = {
  '/araca-gore/bmw/': 'BMW',
  '/araca-gore/mercedes/': 'Mercedes',
  '/araca-gore/audi/': 'Audi',
  '/araca-gore/volkswagen-golf/': 'Volkswagen',
  '/araca-gore/cupra-formentor/': 'Cupra',
  '/araca-gore/honda-civic/': 'Honda',
  '/araca-gore/tesla-model-y/': 'Tesla',
};

function inferPcds(brand, model) {
  if (brand === 'Tesla') return ['5x114.3'];
  return baseInferPcds(brand, model);
}

function inferCb(brand, model) {
  const m = model.toLowerCase();
  if (brand === 'BMW') {
    if (/\be39\b/.test(m)) return '74,1 mm';
    if (/\b(e46|e53|e60|e61|e63|e64|e65|e66|e70|e71|e72|e81|e82|e83|e84|e85|e86|e87|e88|e89|e90|e91|e92|e93|f01|f02|f06|f07|f10|f11|f12|f13|f15|f16|f18|f20|f21|f22|f23|f25|f26|f30|f31|f32|f33|f34|f35|f36|f80|f82|f83|f85|f86|f87)\b/.test(m)) return '72,6 mm';
    return '66,6 mm';
  }
  if (brand === 'Mercedes') return /\b(g\s*serisi|w463)\b/.test(m) ? '84,1 mm' : '66,6 mm';
  if (brand === 'Audi') {
    if (/\b(a4|a5|a6|a7|a8|q5|q7|q8|e-tron)\b/.test(m) && !/\b(b7|c6|4l)\b/.test(m)) return '66,5 mm';
    return '57,1 mm';
  }
  if (brand === 'Volkswagen') {
    if (/\b(7l|7p)\b/.test(m)) return '71,6 mm';
    if (/\b(transporter|t5|t6)\b/.test(m)) return '65,1 mm';
    if (/\b(cr)\b/.test(m)) return '66,5 mm';
    return '57,1 mm';
  }
  if (brand === 'Cupra' || brand === 'Seat') return '57,1 mm';
  if (brand === 'Porsche') return /\bmacan\b/.test(m) && !/electric/.test(m) ? '66,5 mm' : '71,6 mm';
  if (brand === 'Ferrari') return '67,1 mm';
  if (brand === 'Fiat') return /\b500x\b/.test(m) ? '65,1 mm' : (/\bpunto\b/.test(m) ? '56,6 mm' : '58,1 mm');
  if (brand === 'Renault') return /\b(clio|taliant|symbol|twingo|zoe)\b/.test(m) ? '60,1 mm' : '66,1 mm';
  if (brand === 'Citroen') return '65,1 mm';
  if (brand === 'Honda') return /\b(s2000)\b/.test(m) ? '70,1 mm / 64,1 mm' : (/\b(jazz|city)\b/.test(m) ? '56,1 mm' : '64,1 mm');
  if (brand === 'Tesla') return '64,1 mm';
  return 'Kasa koduna göre doğrulanır';
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const TECH_RANK = { forged: 0, flow: 1, cast: 2 };
const CUSTOM_FALLBACK_URLS = [
  '/kategori/forged-jantlar/bbs/fi-r/',
  '/kategori/forged-jantlar/bbs/lm/',
  '/kategori/forged-jantlar/hre/p101/',
  '/kategori/flow-forming-jantlar/vossen/hf-5/',
];

let wheelsPromise = null;
function loadWheels() {
  if (!wheelsPromise) {
    wheelsPromise = fetch('/api/wheels-index', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('api fail'))))
      .catch(() => fetch('/js/wheels-index.json?v=20261220_60').then((r) => (r.ok ? r.json() : [])).catch(() => []));
  }
  return wheelsPromise;
}

const sidebar = document.querySelector('.catalog-sidebar[aria-label="Araç listesi"]');
const content = document.querySelector('.catalog-content');

if (sidebar && content) {
  const brandGroups = [...sidebar.querySelectorAll('.fit-brand-group[data-car-brand]')];
  let vehicleMap = null;
  let vehiclesLoading = null;

  function ensureVehicles() {
    if (vehicleMap) return Promise.resolve(vehicleMap);
    if (!vehiclesLoading) {
      vehiclesLoading = loadVehicles().then((data) => {
        vehicleMap = { ...(data || {}), ...EXTRA_VEHICLES };
        return vehicleMap;
      });
    }
    return vehiclesLoading;
  }

  const normPath = location.pathname.endsWith('/') ? location.pathname : location.pathname + '/';
  const params = new URLSearchParams(location.search);
  const queryBrand = params.get('marka') || '';
  const queryModel = params.get('model') || '';
  const staticSel = URL_TO_SELECTION[normPath] || null;
  let activeSelection = queryBrand && queryModel
    ? { brand: queryBrand, model: queryModel }
    : staticSel;

  const heroH1 = document.querySelector('.page-hero h1');
  const heroCrumb = document.querySelector(".page-hero .crumbs [aria-current='page']");
  const defaultTitle = document.title;

  function markActiveModel() {
    for (const el of sidebar.querySelectorAll('.fit-model-link')) {
      const on = Boolean(activeSelection && el.dataset.brand === activeSelection.brand && el.dataset.model === activeSelection.model);
      if (on) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    }
  }

  function populateGroup(group) {
    const brand = group.dataset.carBrand;
    const inner = group.querySelector('.fit-brand-models-inner');
    if (!inner || inner.dataset.loaded === '1') return Promise.resolve();
    return ensureVehicles().then((map) => {
      const models = Array.isArray(map[brand]) ? map[brand] : [];
      inner.innerHTML = '';
      for (const model of models) {
        const key = `${brand}|${model}`;
        const url = MODEL_URLS[key];
        const btn = document.createElement(url ? 'a' : 'button');
        btn.className = 'fit-model-link';
        btn.dataset.brand = brand;
        btn.dataset.model = model;
        btn.textContent = model;
        if (url) {
          btn.href = url;
        } else {
          btn.type = 'button';
          btn.addEventListener('click', () => handleModelSelect(brand, model));
        }
        inner.appendChild(btn);
      }
      inner.dataset.loaded = '1';
      markActiveModel();
    });
  }

  function setGroupOpen(target, open) {
    for (const g of brandGroups) {
      const isTarget = g === target;
      const shouldOpen = isTarget ? open : false;
      g.classList.toggle('is-open', shouldOpen);
      const btn = g.querySelector('.fit-brand-btn');
      if (btn) btn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
    }
  }

  function renderWheelCard(w) {
    return `<li><article class='wheel-card'>` +
      `<span class='wheel-card-badge ${esc(w.badgeClass)}'>${esc(w.badge)}</span>` +
      `<a href='${esc(w.url)}' class='wheel-card-img'><img src='${esc(w.img)}' width='760' height='760' alt='${esc(w.full)} jant' loading='lazy' decoding='async'></a>` +
      `<h3><a href='${esc(w.url)}'>${esc(w.full)}</a></h3>` +
      `<p class='wheel-card-specs'>${esc(w.specs)}</p>` +
      `<div class='wheel-card-actions'>` +
        `<a href='${esc(w.url)}' class='btn-card-details'>İncele</a>` +
        `<a href='${esc(w.url)}#talep' class='btn-card-quote'>Teklif Al</a>` +
      `</div></article></li>`;
  }

  function renderVehiclePanel(brand, model, updateUrl = false) {
    activeSelection = { brand, model };
    markActiveModel();

    const pcds = inferPcds(brand, model);
    const cb = inferCb(brand, model);
    const pcdLabel = pcds.length ? pcds.join(' / ') : 'Kasa koduna göre doğrulanır';

    if (updateUrl && normPath === '/araca-gore/') {
      const q = new URLSearchParams({ marka: brand, model }).toString();
      history.replaceState(null, '', `/araca-gore/?${q}`);
    }

    const titleText = `${brand} ${model} İçin Jant Uyumu`;
    if (heroH1) heroH1.textContent = titleText;
    if (heroCrumb) heroCrumb.textContent = `${brand} ${model}`;
    document.title = `${titleText} | JANTEEZ`;

    loadWheels().then((wheels) => {
      const exact = pcds.length
        ? wheels.filter((w) => Array.isArray(w.pcds) && w.pcds.some((p) => pcds.includes(p)))
        : [];
      exact.sort((a, b) => (TECH_RANK[a.tech] ?? 9) - (TECH_RANK[b.tech] ?? 9) || a.kg - b.kg);

      const isCustomOnly = exact.length === 0;
      const shown = isCustomOnly
        ? CUSTOM_FALLBACK_URLS.map((u) => wheels.find((w) => w.url === u)).filter(Boolean)
        : exact.slice(0, 9);

      const dMin = exact.length ? Math.min(...exact.map((w) => w.dmin)) : null;
      const dMax = exact.length ? Math.max(...exact.map((w) => w.dmax)) : null;
      const diaText = dMin && dMax ? (dMin === dMax ? `${dMin} inç` : `${dMin}–${dMax} inç`) : 'Özel Ölçü';

      let panel = document.getElementById('fitVehiclePanel');
      if (!panel) {
        panel = document.createElement('section');
        panel.id = 'fitVehiclePanel';
        panel.className = 'fit-veh-panel';
        content.prepend(panel);
      }

      const customMsg = isCustomOnly
        ? `<div class='fit-veh-custom'><strong>${esc(brand)} ${esc(model)} (${esc(pcdLabel)})</strong> için stok dışı özel bijon ve ofset üretimi desteklenmektedir. Aşağıdaki özel sipariş alınabilen modellerimizi inceleyebilir veya doğrudan kasa kodunuzla teklif alabilirsiniz.</div>`
        : '';

      const gridHtml = shown.length
        ? `<ul class='wheel-grid'>${shown.map(renderWheelCard).join('')}</ul>`
        : '';

      panel.innerHTML =
        `<div class='fit-veh-head'>` +
          `<div><span class='fit-veh-eyebrow'>Seçilen Araç Teknik Özeti</span><h2>${esc(brand)} ${esc(model)}</h2></div>` +
          `<a href='/iletisim/' class='btn-volt'>${isCustomOnly ? 'Özel Ölçü Teklifi Al' : 'Bu Araç İçin Teklif Al'}</a>` +
        `</div>` +
        `<dl class='fit-veh-specs'>` +
          `<div class='fit-veh-spec'><dt>Bijon Aralığı (PCD)</dt><dd>${esc(pcdLabel)}</dd></div>` +
          `<div class='fit-veh-spec'><dt>Göbek Çapı (CB)</dt><dd>${esc(cb)}</dd></div>` +
          `<div class='fit-veh-spec'><dt>Uyumlu Model</dt><dd>${isCustomOnly ? 'Özel Sipariş' : `${exact.length} Model`}</dd></div>` +
          `<div class='fit-veh-spec'><dt>Önerilen Çap</dt><dd>${esc(diaText)}</dd></div>` +
        `</dl>` +
        `<p class='fit-veh-note'>Jant montajında bijon aralığına ek olarak fren kaliperi boşluğu, ofset (ET) değeri ve bilezik/göbek çapı uyumu teklif aşamasında kasa koduna göre doğrulanır.</p>` +
        customMsg +
        `<h3 class='fit-veh-rec-title'>Aracınıza Bu Jant Modelleri Tercih Ediliyor</h3>` +
        gridHtml;

      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function handleModelSelect(brand, model) {
    const dedicatedUrl = MODEL_URLS[`${brand}|${model}`];
    if (dedicatedUrl && normPath !== dedicatedUrl) {
      location.href = dedicatedUrl;
      return;
    }
    if (normPath !== '/araca-gore/') {
      const q = new URLSearchParams({ marka: brand, model }).toString();
      location.href = `/araca-gore/?${q}`;
      return;
    }
    renderVehiclePanel(brand, model, true);
  }

  for (const group of brandGroups) {
    const btn = group.querySelector('.fit-brand-btn');
    if (!btn) continue;
    btn.addEventListener('click', () => {
      const opening = !group.classList.contains('is-open');
      if (opening) {
        populateGroup(group).then(() => setGroupOpen(group, true));
      } else {
        setGroupOpen(group, false);
      }
    });
  }

  // Tüm Araçlar linki aktif seçimi temizlesin
  if (normPath === '/araca-gore/' && !queryBrand) {
    document.title = defaultTitle;
  }

  // Sayfa açılışında aktif markayı otomatik aç
  let autoBrand = queryBrand || (staticSel ? staticSel.brand : '');
  if (!autoBrand) {
    for (const [prefix, br] of Object.entries(PATH_TO_BRAND)) {
      if (normPath.startsWith(prefix)) {
        autoBrand = br;
        break;
      }
    }
  }
  if (autoBrand) {
    const g = brandGroups.find((x) => x.dataset.carBrand === autoBrand);
    if (g) {
      populateGroup(g).then(() => setGroupOpen(g, true));
    }
  }
  if (queryBrand && queryModel && normPath === '/araca-gore/') {
    renderVehiclePanel(queryBrand, queryModel, false);
  }
}
