// JANTEEZ catalog.js - Birleşik Marka + Üretim Tarzı filtreleme (SEO linkleri korunur)
const layout = document.querySelector('.catalog-layout[data-catalog-mode]');
const sidebar = layout?.querySelector('.catalog-sidebar');
const grid = layout?.querySelector('.wheel-grid');
let cards = grid ? [...grid.querySelectorAll('li[data-brand][data-tech]')] : [];

if (layout && sidebar && cards.length) {
  const mode = layout.dataset.catalogMode; // 'all' | 'brand' | 'diameter'
  const pageBrand = layout.dataset.pageBrand || 'all';
  let brandLinks = [...sidebar.querySelectorAll('[data-filter-brand]')];
  const techLinks = [...sidebar.querySelectorAll('[data-filter-tech]')];
  const diaLinks = (mode === 'all' || mode === 'brand')
    ? [...sidebar.querySelectorAll('.sidebar-pill-grid a[href*="-inc-jantlar/"]')]
    : [];
  const validDias = new Set();
  for (const a of diaLinks) {
    const m = (a.getAttribute('href') || '').match(/(\d+)-inc-jantlar\//);
    if (m) {
      a.dataset.filterDia = m[1];
      validDias.add(Number(m[1]));
    }
  }
  const pcdLinks = [...sidebar.querySelectorAll('[data-filter-pcd]')];
  const validPcds = new Set(pcdLinks.map((a) => a.dataset.filterPcd).filter(Boolean));
  const cardPcds = new Map();
  for (const li of cards) {
    const raw = li.dataset.pcd || li.querySelector('.wheel-card-specs')?.textContent || '';
    const hits = raw.match(/\b[45]x\d+(?:\.\d+)?\b/g) || [];
    cardPcds.set(li, new Set(hits));
  }
  const heading = document.getElementById('s-all') || document.getElementById('s-grid');
  const defaultHeading = heading ? heading.textContent : '';
  const hero = document.querySelector('.page-hero');
  const heroH1 = hero?.querySelector('h1');
  const heroCrumb = hero?.querySelector(".crumbs [aria-current='page']");
  const defaultH1 = heroH1 ? heroH1.textContent : '';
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
  let activeBrand = (mode === 'all' || mode === 'diameter') ? (params.get('marka') || 'all') : pageBrand;
  let activeTech = params.get('uretim') || '';
  let activeDia = (mode === 'all' || mode === 'brand') ? (Number(params.get('cap')) || 0) : 0;
  let activePcd = params.get('bijon') || '';
  if (activeBrand !== 'all' && !brandLabels[activeBrand]) activeBrand = (mode === 'all' || mode === 'diameter') ? 'all' : pageBrand;
  if (activeTech && !techLabels[activeTech]) activeTech = '';
  if (activeDia && !validDias.has(activeDia)) activeDia = 0;
  if (activePcd && !validPcds.has(activePcd)) activePcd = '';

  function syncUrl() {
    const next = new URLSearchParams();
    if ((mode === 'all' || mode === 'diameter') && activeBrand !== 'all') next.set('marka', activeBrand);
    if (activeTech) next.set('uretim', activeTech);
    if ((mode === 'all' || mode === 'brand') && activeDia) next.set('cap', String(activeDia));
    if (activePcd) next.set('bijon', activePcd);
    const q = next.toString();
    history.replaceState(null, '', q ? `${location.pathname}?${q}` : location.pathname);
  }

  function apply() {
    let shown = 0;
    let dMin = Infinity, dMax = -Infinity, kMin = Infinity, kMax = -Infinity;
    for (const li of cards) {
      const okBrand = activeBrand === 'all' || li.dataset.brand === activeBrand;
      const okTech = !activeTech || li.dataset.tech === activeTech;
      const liMin = Number(li.dataset.dmin);
      const liMax = Number(li.dataset.dmax);
      const okDia = !activeDia || (liMin <= activeDia && activeDia <= liMax);
      const okPcd = !activePcd || (cardPcds.get(li)?.has(activePcd) ?? false);
      const vis = okBrand && okTech && okDia && okPcd;
      li.hidden = !vis;
      if (vis) {
        shown++;
        const a = liMin, b = liMax, kg = Number(li.dataset.kg);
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
    for (const a of diaLinks) {
      const on = Number(a.dataset.filterDia) === activeDia;
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    for (const a of pcdLinks) {
      const on = a.dataset.filterPcd === activePcd;
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }

    const isDefault = (mode === 'all' && activeBrand === 'all' && !activeTech && !activeDia && !activePcd)
      || (mode === 'brand' && !activeTech && !activeDia && !activePcd)
      || (mode === 'diameter' && activeBrand === 'all' && !activePcd);
    const bName = activeBrand !== 'all' ? (brandLabels[activeBrand] || activeBrand) : '';
    const tName = activeTech ? techLabels[activeTech] : '';
    const dName = activeDia ? `${activeDia} İnç` : '';
    const pName = activePcd || '';
    const parts = [bName, tName, dName, pName].filter(Boolean);
    const heroText = isDefault
      ? defaultH1
      : (mode === 'diameter'
        ? [bName, pName, defaultH1].filter(Boolean).join(' · ')
        : (parts.length > 1 ? parts.join(' · ') : (bName ? `${bName} Jantlar` : (tName || (dName ? `${dName} Jantlar` : `${pName} Jantlar`)))));

    if (heading) {
      if (isDefault) heading.textContent = defaultHeading;
      else if (mode === 'diameter') heading.textContent = [bName, pName, defaultHeading].filter(Boolean).join(' · ');
      else if (parts.length > 1) heading.textContent = parts.join(' · ');
      else if (bName) heading.textContent = `Tüm ${bName} Jantlar`;
      else heading.textContent = tName || (dName ? `${dName} Jantlar` : `${pName} Jantlar`);
    }

    if (heroH1) heroH1.textContent = heroText;
    if (heroCrumb) heroCrumb.textContent = isDefault ? defaultCrumb : heroText;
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
      if (shown === 0 && msg) {
        if (!emptyBox.querySelector('.catalog-empty-icon')) {
          const ico = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          ico.setAttribute('class', 'catalog-empty-icon');
          ico.setAttribute('viewBox', '0 0 24 24');
          ico.setAttribute('fill', 'none');
          ico.setAttribute('stroke', 'currentColor');
          ico.setAttribute('stroke-width', '1.8');
          ico.setAttribute('stroke-linecap', 'round');
          ico.setAttribute('stroke-linejoin', 'round');
          ico.setAttribute('aria-hidden', 'true');
          ico.style.cssText = 'display:block;margin:0 auto 12px;width:44px;height:44px;color:#94A3B8';
          ico.innerHTML = '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8.5" y1="8.5" x2="13.5" y2="13.5"/><line x1="13.5" y1="8.5" x2="8.5" y2="13.5"/>';
          emptyBox.insertBefore(ico, msg);
        }
        if (parts.length > 1) {
          msg.textContent = `${parts.join(' · ')} filtresine uygun model bulunamadı.`;
        } else if (activePcd) {
          msg.textContent = `${activePcd} bijon aralığında model bulunamadı.`;
        } else if (activeDia) {
          msg.textContent = `${activeDia}" ölçüsünde model bulunamadı.`;
        } else {
          msg.textContent = 'Seçilen filtrelere uygun model bulunamadı.';
        }
      }
    }
  }

  for (const a of pcdLinks) {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const p = a.dataset.filterPcd;
      activePcd = activePcd === p ? '' : p;
      apply();
      syncUrl();
    });
  }

  for (const a of diaLinks) {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const d = Number(a.dataset.filterDia);
      activeDia = activeDia === d ? 0 : d;
      apply();
      syncUrl();
    });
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

  function bindBrandLink(a) {
    if (a.dataset.boundBrand === '1') return;
    a.dataset.boundBrand = '1';
    a.addEventListener('click', (e) => {
      const b = a.dataset.filterBrand;
      if (mode === 'all') {
        e.preventDefault();
        if (b === 'all') {
          activeBrand = 'all';
          activeTech = '';
          activeDia = 0;
          activePcd = '';
        } else {
          activeBrand = b;
        }
        apply();
        syncUrl();
      } else if (mode === 'diameter') {
        if (brandLinks.length <= 1) return;
        e.preventDefault();
        activeBrand = activeBrand === b ? 'all' : b;
        apply();
        syncUrl();
      } else if (activeTech || activeDia || activePcd) {
        // Marka sayfasında başka markaya geçerken seçili üretim tarzı, inç ve bijon ölçüsünü taşı
        e.preventDefault();
        const url = new URL(a.href, location.origin);
        if (activeTech) url.searchParams.set('uretim', activeTech);
        if (activeDia) url.searchParams.set('cap', String(activeDia));
        if (activePcd) url.searchParams.set('bijon', activePcd);
        location.href = url.pathname + url.search;
      }
    });
  }

  for (const a of brandLinks) {
    bindBrandLink(a);
  }

  window.addEventListener('janteez:wheels-synced', () => {
    cards = grid ? [...grid.querySelectorAll('li[data-brand][data-tech]')] : [];
    cardPcds.clear();
    for (const li of cards) {
      const raw = li.dataset.pcd || li.querySelector('.wheel-card-specs')?.textContent || '';
      const hits = raw.match(/\b[45]x\d+(?:\.\d+)?\b/g) || [];
      cardPcds.set(li, new Set(hits));
    }
    brandLinks = [...sidebar.querySelectorAll('[data-filter-brand]')];
    for (const a of brandLinks) {
      const k = a.dataset.filterBrand;
      if (k && k !== 'all') brandLabels[k] = a.textContent.replace(/\s+Jantlar$/i, '').trim();
      bindBrandLink(a);
    }
    if (hero) {
      for (const box of hero.querySelectorAll('.hero-metrics > div')) {
        const dt = box.querySelector('dt');
        const dd = box.querySelector('dd');
        if (dt && dd) metricMap[dt.textContent.trim().toLowerCase()] = { dd, def: dd.textContent };
      }
    }
    apply();
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      activeTech = '';
      activeDia = 0;
      activePcd = '';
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
      activeDia = 0;
      activePcd = '';
      apply();
      syncUrl();
    });
  }

  apply();
}
