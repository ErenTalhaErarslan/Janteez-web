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
    for (const li of cards) {
      const okBrand = activeBrand === 'all' || li.dataset.brand === activeBrand;
      const okTech = !activeTech || li.dataset.tech === activeTech;
      const vis = okBrand && okTech;
      li.hidden = !vis;
      if (vis) shown++;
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

    if (heading) {
      if (activeBrand === 'all' && !activeTech) {
        heading.textContent = defaultHeading;
      } else if (activeBrand !== 'all' && activeTech) {
        heading.textContent = `${brandLabels[activeBrand] || activeBrand} · ${techLabels[activeTech]}`;
      } else if (activeBrand !== 'all') {
        heading.textContent = `Tüm ${brandLabels[activeBrand] || activeBrand} Jantlar`;
      } else {
        heading.textContent = techLabels[activeTech];
      }
    }

    if (emptyBox) {
      emptyBox.hidden = shown > 0;
      const msg = emptyBox.querySelector('p');
      if (msg && shown === 0) {
        const bName = brandLabels[activeBrand] || '';
        const tName = techLabels[activeTech] || '';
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
