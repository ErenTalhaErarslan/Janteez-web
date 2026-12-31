// JANTEEZ db-sync.js - Tüm vitrin sayfalarını canlı MongoDB kataloğu (/api/products) ile senkronize eder
let liveProductsPromise = null;

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtKg(n) {
  const num = Number(n);
  return Number.isFinite(num) ? num.toFixed(1).replace('.', ',') : '0,0';
}

function normPath(p) {
  const clean = String(p || '/').split('?')[0].split('#')[0].toLowerCase();
  if (clean === '/') return '/';
  return clean.endsWith('/') ? clean : clean + '/';
}

export function fetchLiveProducts() {
  if (liveProductsPromise) return liveProductsPromise;
  liveProductsPromise = (async () => {
    try {
      if (typeof fetch === 'undefined' || location.protocol === 'file:') return null;
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 4500) : null;
      const res = await fetch('/api/products', {
        cache: 'no-store',
        signal: ctrl ? ctrl.signal : undefined
      });
      if (timer) clearTimeout(timer);
      if (!res.ok) return null;
      const data = await res.json();
      if (data && Array.isArray(data.products) && data.products.length > 0) {
        return data.products;
      }
      return null;
    } catch {
      return null;
    }
  })();
  return liveProductsPromise;
}

export function buildWheelCardHtml(w) {
  const badgeClass = w.badgeClass || (w.tech === 'forged' ? 'badge-forged' : (w.tech === 'flow' ? 'badge-flow' : 'badge-cast'));
  const badgeText = w.techShort || (w.tech === 'forged' ? 'Forged' : (w.tech === 'flow' ? 'Flow Forming' : 'Döküm'));
  const url = w.canonicalUrl || w.url || '#';
  const img = w.img || (w.image ? (w.image.startsWith('/') || /^https?:|^data:/.test(w.image) ? w.image : '/' + w.image) : '/assets/wheels-v2/arceo-roma/1.webp');
  const full = w.full || `${w.brandDisplay || w.brand || ''} ${w.name || ''}`.trim();
  const specs = w.specsSummary || `${w.diaText || ''} · ${w.specs?.pcd || '-'} · ${fmtKg(w.kg)} kg`;
  const pcdAttr = Array.isArray(w.pcds) ? w.pcds.join(' / ') : (w.specs?.pcd || '');

  return `<li data-brand='${esc(w.brandSlug || '')}' data-tech='${esc(w.tech || 'cast')}' data-dmin='${Number(w.dmin) || 18}' data-dmax='${Number(w.dmax) || 18}' data-kg='${Number(w.kg) || 9.8}' data-pcd='${esc(pcdAttr)}' data-wheel-id='${esc(w.id || '')}'><article class='wheel-card'><span class='wheel-card-badge ${esc(badgeClass)}'>${esc(badgeText)}</span><a href='${esc(url)}' class='wheel-card-img'><img src='${esc(img)}' width='760' height='760' alt='${esc(full)} jant' loading='lazy' decoding='async'></a><h3><a href='${esc(url)}'>${esc(full)}</a></h3><p class='wheel-card-specs'>${esc(specs)}</p><div class='wheel-card-actions'><a href='${esc(url)}' class='btn-card-details'>İncele</a><a href='${esc(url)}#talep' class='btn-card-quote'>Teklif Al</a></div></article></li>`;
}

function updateHeroMetrics(wheels) {
  const hero = document.querySelector('.page-hero');
  if (!hero) return;
  const boxes = [...hero.querySelectorAll('.hero-metrics > div')];
  if (!boxes.length) return;

  let dMin = Infinity;
  let dMax = -Infinity;
  let kMin = Infinity;
  let kMax = -Infinity;
  for (const w of wheels) {
    const a = Number(w.dmin);
    const b = Number(w.dmax);
    const k = Number(w.kg);
    if (a && a < dMin) dMin = a;
    if (b && b > dMax) dMax = b;
    if (k && k < kMin) kMin = k;
    if (k && k > kMax) kMax = k;
  }

  for (const box of boxes) {
    const dt = box.querySelector('dt')?.textContent?.trim().toLowerCase() || '';
    const dd = box.querySelector('dd');
    if (!dd) continue;
    if (dt === 'model sayısı') {
      dd.textContent = `${wheels.length} Model`;
    } else if (dt === 'çap aralığı') {
      dd.textContent = wheels.length > 0 && dMin <= dMax ? (dMin === dMax ? `${dMin} inç` : `${dMin}–${dMax} inç`) : '—';
    } else if (dt === 'birim ağırlık') {
      dd.textContent = wheels.length > 0 && kMin <= kMax ? (kMin === kMax ? `${fmtKg(kMin)} kg` : `${fmtKg(kMin)} – ${fmtKg(kMax)} kg`) : '—';
    }
  }
}

function updateComparisonTable(wheels) {
  const tbody = document.querySelector('.spec-table-wrap .spec-table tbody');
  if (!tbody || !wheels.length) return;
  const rows = wheels.map((w) => {
    const url = w.canonicalUrl || w.url || '#';
    const specs = w.specs || {};
    return `<tr><th scope='row'><a href='${esc(url)}'>${esc(w.full)}</a></th><td>${esc(w.techShort || '')}</td><td>${esc(w.diaText || '-')}</td><td>${esc(specs.width || '-')}</td><td>${esc(specs.pcd || '-')}</td><td>${esc(specs.et || '-')}</td><td>${esc(w.weightText || `${fmtKg(w.kg)} kg`)}</td></tr>`;
  });
  // Only replace if column count matches standard 7-col comparison table
  const headerCells = tbody.closest('table')?.querySelectorAll('thead th').length || 0;
  if (headerCells === 7) {
    tbody.innerHTML = rows.join('');
  }
}

function addMissingBrandPills(products) {
  const layout = document.querySelector('.catalog-layout[data-catalog-mode]');
  if (!layout) return;
  const mode = layout.dataset.catalogMode;
  if (mode !== 'all' && mode !== 'diameter') return;
  const sidebar = layout.querySelector('.catalog-sidebar');
  if (!sidebar) return;

  const existingLinks = [...sidebar.querySelectorAll('[data-filter-brand]')];
  if (!existingLinks.length) return;
  const existingSet = new Set(existingLinks.map((a) => a.dataset.filterBrand));
  const pillContainer = existingLinks[existingLinks.length - 1].parentElement;
  if (!pillContainer) return;

  const seen = new Set();
  for (const w of products) {
    const slug = w.brandSlug;
    if (!slug || existingSet.has(slug) || seen.has(slug)) continue;
    seen.add(slug);
    const a = document.createElement('a');
    a.href = `/kategori/tum-jantlar/?marka=${encodeURIComponent(slug)}`;
    a.className = 'filter-pill';
    a.dataset.filterBrand = slug;
    a.textContent = w.brandDisplay || w.brand || slug;
    pillContainer.appendChild(a);
  }
}

function matchCatalogRoute(path, products) {
  if (path === '/kategori/tum-jantlar/') {
    return { kind: 'all', items: products };
  }
  if (path === '/kategori/forged-jantlar/') {
    return { kind: 'tech', items: products.filter((w) => w.tech === 'forged') };
  }
  if (path === '/kategori/flow-forming-jantlar/') {
    return { kind: 'tech', items: products.filter((w) => w.tech === 'flow') };
  }
  if (path === '/kategori/dokum-jantlar/') {
    return { kind: 'tech', items: products.filter((w) => w.tech === 'cast') };
  }
  const diaMatch = path.match(/^\/kategori\/(\d+)-inc-jantlar\/$/);
  if (diaMatch) {
    const dia = Number(diaMatch[1]);
    return { kind: 'diameter', items: products.filter((w) => w.dmin <= dia && dia <= w.dmax) };
  }
  const pcdMatch = path.match(/^\/kategori\/(5x112|5x114-3|5x120)-jantlar\/$/);
  if (pcdMatch) {
    const pcd = pcdMatch[1] === '5x114-3' ? '5x114.3' : pcdMatch[1];
    return {
      kind: 'pcd',
      items: products.filter((w) => Array.isArray(w.pcds) && w.pcds.includes(pcd))
    };
  }
  const brandMatch = path.match(/^\/marka\/([a-z0-9-]+)-jant\/$/);
  if (brandMatch) {
    const slug = brandMatch[1];
    return { kind: 'brand', items: products.filter((w) => w.brandSlug === slug) };
  }
  return null;
}

function syncHomepage(products) {
  const grid = document.querySelector('.featured-section .wheel-grid');
  if (!grid) return;
  const staticCards = [...grid.querySelectorAll('li')];
  const staticUrls = staticCards
    .map((li) => normPath(li.querySelector('a')?.getAttribute('href') || ''))
    .filter(Boolean);

  const byUrl = new Map(products.map((w) => [normPath(w.canonicalUrl || w.url), w]));
  const picked = [];
  const usedIds = new Set();

  // Keep newly added products (not in original static list) visible first, then refresh static featured slots
  const staticIdSet = new Set(staticUrls.map((u) => byUrl.get(u)?.id).filter(Boolean));
  const brandNew = products.filter((w) => !staticIdSet.has(w.id) && w.sortOrder < 0);
  // Actually rely on API ordering: newly added wheels via POST get sortOrder = -Date.now() so they appear at the front
  for (const w of products) {
    if (picked.length >= 8) break;
    if (!staticUrls.includes(normPath(w.canonicalUrl || w.url)) && products.indexOf(w) < 3) {
      picked.push(w);
      usedIds.add(w.id);
    }
  }
  for (const u of staticUrls) {
    if (picked.length >= 8) break;
    const match = byUrl.get(u);
    if (match && !usedIds.has(match.id)) {
      picked.push(match);
      usedIds.add(match.id);
    }
  }
  for (const w of products) {
    if (picked.length >= 8) break;
    if (!usedIds.has(w.id)) {
      picked.push(w);
      usedIds.add(w.id);
    }
  }

  if (picked.length) {
    grid.innerHTML = picked.map(buildWheelCardHtml).join('');
  }
  void brandNew;
}

function syncStaticProductPage(path, products) {
  const article = document.querySelector('main article');
  if (!article || article.dataset.ssr === '1') return;

  const match = products.find((w) => {
    const cu = normPath(w.canonicalUrl || '');
    const ou = normPath(w.url || '');
    return (cu && cu === path) || (ou && ou === path);
  });

  if (!match) {
    article.innerHTML = `<section class='page-hero'><div class='container'><h1>Bu jant artık katalogda bulunmuyor</h1><p>Seçtiğiniz model yönetim panelinden kaldırılmış olabilir. Güncel tüm modelleri katalogdan inceleyebilirsiniz.</p><div style='margin-top:20px'><a href='/kategori/tum-jantlar/' class='btn-volt'>Tüm Jantları Gör →</a></div></div></section>`;
    return;
  }

  const specs = match.specs || {};
  const imgs = Array.isArray(match.imagesNormalized) && match.imagesNormalized.length
    ? match.imagesNormalized
    : [match.img];
  const primarySrc = imgs[1] || imgs[0];
  const secondarySrc = imgs[0];

  const h1 = article.querySelector('.acg-h1');
  if (h1) {
    h1.innerHTML = `${esc(match.name)}<span>${esc(match.techTitle || '')}</span>`;
  }
  const whisper = article.querySelector('.acg-whisper');
  if (whisper && match.description) {
    whisper.textContent = match.description;
  }
  const quickSpecs = article.querySelector('.acg-quick-specs');
  if (quickSpecs) {
    quickSpecs.innerHTML = `${esc(match.diaText)} <span>/</span> ${esc(specs.pcd || '-')} <span>/</span> ${esc(fmtKg(match.kg))} kg`;
  }
  const subCaption = article.querySelector('.acg-sub-caption');
  if (subCaption) {
    subCaption.textContent = [match.badge || match.techTitle, specs.origin || ''].filter(Boolean).join(' · ');
  }

  const setImg = (sel, src) => {
    const el = article.querySelector(sel);
    if (el && src) {
      el.src = src;
      el.dataset.origSrc = src;
    }
  };
  setImg('.acg-wheel-primary img', primarySrc);
  setImg('.acg-wheel-secondary img', secondarySrc);
  setImg('.acg-float-detail img', secondarySrc);
  setImg('.acg-card-foot-wheel img', primarySrc);

  const fitBox = document.getElementById('pdFitBox');
  if (fitBox) {
    if (specs.pcd) fitBox.dataset.pcd = specs.pcd;
    if (specs.et) fitBox.dataset.et = specs.et;
    const fitSpec = fitBox.querySelector('.acg-fit-spec');
    if (fitSpec) fitSpec.textContent = `${specs.pcd || '-'} · ${specs.et || '-'}`;
    const compatUl = fitBox.querySelector('.acg-compat-list');
    if (compatUl && Array.isArray(specs.compatibility) && specs.compatibility.length) {
      compatUl.innerHTML = specs.compatibility.map((c) => `<li>${esc(c)}</li>`).join('');
    }
  }

  const specTable = article.querySelector('.acg-spec-table tbody');
  if (specTable) {
    const brandUrl = `/marka/${match.brandSlug}-jant/`;
    const techUrl = `/kategori/${match.techSlug}/`;
    specTable.innerHTML = `<tr><th scope='row'>Marka</th><td><a href='${esc(brandUrl)}'>${esc(match.brandDisplay)}</a></td></tr><tr><th scope='row'>Kategori</th><td><a href='${esc(techUrl)}'>${esc(match.techTitle)}</a></td></tr><tr><th scope='row'>Çap</th><td>${esc(match.diaText)}</td></tr><tr><th scope='row'>Genişlik</th><td>${esc(specs.width || '-')}</td></tr><tr><th scope='row'>Bijon (PCD)</th><td>${esc(specs.pcd || '-')}</td></tr><tr><th scope='row'>Ofset (ET)</th><td>${esc(specs.et || '-')}</td></tr><tr><th scope='row'>Üretim</th><td>${esc(specs.material || match.techLabel)}</td></tr><tr><th scope='row'>Ağırlık</th><td>${esc(match.weightText || `${fmtKg(match.kg)} kg`)}</td></tr><tr><th scope='row'>Renk Seçenekleri</th><td>${esc(specs.finish || '-')}</td></tr><tr><th scope='row'>Menşei</th><td>${esc(specs.origin || '-')}</td></tr>`;
  }

  const engCard = article.querySelector('.acg-eng-card');
  if (engCard) {
    const engH2 = engCard.querySelector('h2');
    const engP = engCard.querySelector('p');
    const engUl = engCard.querySelector('.acg-feat-list');
    if (engH2 && (match.marketPowerTitle || match.seoHeading)) {
      engH2.textContent = match.marketPowerTitle || match.seoHeading;
    }
    if (engP && (match.marketPowerDesc || match.description)) {
      engP.textContent = match.marketPowerDesc || match.description;
    }
    if (engUl && Array.isArray(match.features) && match.features.length) {
      engUl.innerHTML = match.features.map((f) => `<li>${esc(f)}</li>`).join('');
    }
  }

  const relGrid = article.querySelector('.acg-related .wheel-grid');
  if (relGrid) {
    const others = products.filter((x) => x.id !== match.id);
    const sameBrand = others.filter((x) => x.brandSlug === match.brandSlug);
    const sameTech = others.filter((x) => x.brandSlug !== match.brandSlug && x.tech === match.tech);
    const related = [...sameBrand, ...sameTech, ...others]
      .filter((x, i, arr) => arr.findIndex((y) => y.id === x.id) === i)
      .slice(0, 4);
    relGrid.innerHTML = related.map(buildWheelCardHtml).join('');
  }
}

export function bootDbSync() {
  const path = normPath(location.pathname);
  if (path.startsWith('/admin')) return;

  const isHome = path === '/';
  const routeMatch = matchCatalogRoute(path, []);
  const isProductPage = /^\/kategori\/(?:forged-jantlar|flow-forming-jantlar|dokum-jantlar)\/[^/]+\/[^/]+\/$/.test(path);

  if (!isHome && !routeMatch && !isProductPage) return;

  fetchLiveProducts().then((products) => {
    if (!products || !products.length) return;

    if (isHome) {
      syncHomepage(products);
      return;
    }

    if (isProductPage) {
      syncStaticProductPage(path, products);
      return;
    }

    const matched = matchCatalogRoute(path, products);
    if (!matched) return;
    const grid = document.querySelector('.catalog-content .wheel-grid');
    if (grid) {
      grid.innerHTML = matched.items.map(buildWheelCardHtml).join('');
    }
    addMissingBrandPills(products);
    updateHeroMetrics(matched.items);
    if (matched.kind === 'brand' || matched.kind === 'tech') {
      updateComparisonTable(matched.items);
    }
    window.dispatchEvent(new CustomEvent('janteez:wheels-synced', {
      detail: { products, pageWheels: matched.items }
    }));
  });
}
