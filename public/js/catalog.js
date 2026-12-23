// JANTEEZ catalog.js - Birleşik Marka + Üretim Tarzı filtreleme (SEO linkleri korunur)
const layout = document.querySelector('.catalog-layout[data-catalog-mode]');
const sidebar = layout?.querySelector('.catalog-sidebar');
const grid = layout?.querySelector('.wheel-grid');
const cards = grid ? [...grid.querySelectorAll('li[data-brand][data-tech]')] : [];

if (layout && sidebar && cards.length) {
  const mode = layout.dataset.catalogMode; // 'all' | 'brand'
  const pageBrand = layout.dataset.pageBrand || 'all';
  const brandLinks = [...sidebar.querySelectorAll('[data-filter-brand]')];
  const techLinks = [...sidebar.querySelectorAll('[data-filter-tech]')];
  const heading = document.getElementById('s-all') || document.getElementById('s-grid');
  const defaultHeading = heading ? heading.textContent : '';
  const hero = document.querySelector('.page-hero');
  const heroH1 = hero?.querySelector('h1');
  const heroEyebrow = hero?.querySelector('.eyebrow-pill');
  const heroCrumb = hero?.querySelector(".crumbs [aria-current='page']");
  const defaultH1 = heroH1 ? heroH1.textContent : '';
  const defaultEyebrow = heroEyebrow ? heroEyebrow.textContent : '';
  const defaultCrumb = heroCrumb ? heroCrumb.textContent : '';
  const defaultTitle = document.title;
  const metricMap = {};
  if (hero) {
    for (const box of hero.querySelectorAll('.hero-metrics > div')) {
      const dt = box.querySelector('dt');
      const dd = box.querySelector('dd');
      if (dt && dd) metricMap[dt.textContent.trim().toLowerCase()] = { dd, def: dd.textContent };
    }
  }
  const fmtKg = (n) => n.toFixed(1).replace('.', ',');
  const emptyBox = document.getElementById('catEmpty');
  const resetBtn = emptyBox?.querySelector('button');

  const techLabels = {
    forged: 'Forged Jantlar',
    flow: 'Flow Forming Jantlar',
    cast: 'Döküm Jantlar'
  };
  const brandLabels = {};
  for (const a of brandLinks) {
    const k = a.dataset.filterBrand;
    if (k && k !== 'all') brandLabels[k] = a.textContent.replace(/\s+Jantlar$/i, '').trim();
  }

  const params = new URLSearchParams(location.search);
  let activeBrand = mode === 'all' ? (params.get('marka') || 'all') : pageBrand;
  let activeTech = params.get('uretim') || '';
  if (activeBrand !== 'all' && !brandLabels[activeBrand]) activeBrand = mode === 'all' ? 'all' : pageBrand;
  if (activeTech && !techLabels[activeTech]) activeTech = '';

  function syncUrl() {
    const next = new URLSearchParams();
    if (mode === 'all' && activeBrand !== 'all') next.set('marka', activeBrand);
    if (activeTech) next.set('uretim', activeTech);
    const q = next.toString();
    history.replaceState(null, '', q ? `${location.pathname}?${q}` : location.pathname);
  }

  function apply() {
    let shown = 0;
    let dMin = Infinity, dMax = -Infinity, kMin = Infinity, kMax = -Infinity;
    for (const li of cards) {
      const okBrand = activeBrand === 'all' || li.dataset.brand === activeBrand;
      const okTech = !activeTech || li.dataset.tech === activeTech;
      const vis = okBrand && okTech;
      li.hidden = !vis;
      if (vis) {
        shown++;
        const a = Number(li.dataset.dmin), b = Number(li.dataset.dmax), kg = Number(li.dataset.kg);
        if (a && a < dMin) dMin = a;
        if (b && b > dMax) dMax = b;
        if (kg && kg < kMin) kMin = kg;
        if (kg && kg > kMax) kMax = kg;
      }
    }

    for (const a of brandLinks) {
      const on = a.dataset.filterBrand === activeBrand;
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    for (const a of techLinks) {
      const on = a.dataset.filterTech === activeTech;
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }

    const isDefault = (mode === 'all' && activeBrand === 'all' && !activeTech) || (mode === 'brand' && !activeTech);
    const bName = activeBrand !== 'all' ? (brandLabels[activeBrand] || activeBrand) : '';
    const tName = activeTech ? techLabels[activeTech] : '';
    const heroText = isDefault
      ? defaultH1
      : (bName && tName ? `${bName} · ${tName}` : (bName ? `${bName} Jantlar` : tName));

    if (heading) {
      if (isDefault) heading.textContent = defaultHeading;
      else if (bName && tName) heading.textContent = `${bName} · ${tName}`;
      else if (bName) heading.textContent = `Tüm ${bName} Jantlar`;
      else heading.textContent = tName;
    }

    if (heroH1) heroH1.textContent = heroText;
    if (heroCrumb) heroCrumb.textContent = isDefault ? defaultCrumb : heroText;
    if (heroEyebrow) {
      heroEyebrow.textContent = isDefault
        ? defaultEyebrow
        : `${bName ? bName + ' · ' : ''}${shown} Model`;
    }
    document.title = isDefault ? defaultTitle : `${heroText} | JANTEEZ`;

    if (metricMap['model sayısı']) {
      metricMap['model sayısı'].dd.textContent = isDefault ? metricMap['model sayısı'].def : `${shown} Model`;
    }
    if (metricMap['çap aralığı']) {
      metricMap['çap aralığı'].dd.textContent = isDefault
        ? metricMap['çap aralığı'].def
        : (shown > 0 && dMin <= dMax ? (dMin === dMax ? `${dMin} inç` : `${dMin}–${dMax} inç`) : '—');
    }
    if (metricMap['birim ağırlık']) {
      metricMap['birim ağırlık'].dd.textContent = isDefault
        ? metricMap['birim ağırlık'].def
        : (shown > 0 && kMin <= kMax ? (kMin === kMax ? `${fmtKg(kMin)} kg` : `${fmtKg(kMin)} – ${fmtKg(kMax)} kg`) : '—');
    }

    if (emptyBox) {
      emptyBox.hidden = shown > 0;
      const msg = emptyBox.querySelector('p');
      if (msg && shown === 0) {
        msg.textContent = `${bName} markasında ${tName} sınıfında model bulunamadı.`;
      }
    }
  }

  for (const a of techLinks) {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const t = a.dataset.filterTech;
      activeTech = activeTech === t ? '' : t;
      apply();
      syncUrl();
    });
  }

  for (const a of brandLinks) {
    a.addEventListener('click', (e) => {
      const b = a.dataset.filterBrand;
      if (mode === 'all') {
        e.preventDefault();
        if (b === 'all') {
          activeBrand = 'all';
          activeTech = '';
        } else {
          activeBrand = b;
        }
        apply();
        syncUrl();
      } else if (activeTech) {
        // Marka sayfasında başka markaya geçerken seçili üretim tarzını taşı
        e.preventDefault();
        const url = new URL(a.href, location.origin);
        url.searchParams.set('uretim', activeTech);
        location.href = url.pathname + url.search;
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      activeTech = '';
      if (mode === 'all') activeBrand = 'all';
      apply();
      syncUrl();
    });
  }

  const sidebarReset = document.getElementById('sidebarReset');
  if (sidebarReset && mode === 'all') {
    sidebarReset.addEventListener('click', (e) => {
      e.preventDefault();
      activeBrand = 'all';
      activeTech = '';
      apply();
      syncUrl();
    });
  }

  apply();
}
