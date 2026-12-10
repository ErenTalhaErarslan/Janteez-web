/**
 * JANTEEZ - Modern E-Commerce Etkileşim Scripti
 * Sepet Sistemi, Filtreler ve Modal Entegrasyonu
 */

// Teklif Modu (Fiyatları ve sepete eklemeyi gizler; sayfalar/veriler korunur)
const QUOTE_ONLY_MODE = true;

// Global Sepet Durumu (localStorage destekli)
let cart = [];
try {
  cart = JSON.parse(localStorage.getItem('janteez_cart') || '[]');
} catch (e) {
  cart = [];
}

document.addEventListener('DOMContentLoaded', async () => {
  if (QUOTE_ONLY_MODE) {
    document.body.classList.add('quote-mode');
  }
  initNewYearBanner();
  initNewYearDecorations();
  initNewYearSnow();
  initMobileNav();
  initModal();
  initCartDrawer();
  updateCartBadges();
  initContactQuotePrefill();

  initHeroSelector();
  initFeaturedGrid();

  // Ürünler sayfası kataloğu
  if (document.getElementById('productsContainer')) {
    initCatalogPage();
  }

  // Tekil ürün detay sayfası
  if (document.getElementById('productDetailRoot')) {
    initProductDetailPage();
  }

  // Arka planda API'den güncel ürün/stok bilgisini çek; yalnızca değişiklik varsa yenile
  if (window.JANTEEZ_PRODUCTS_READY) {
    const result = await window.JANTEEZ_PRODUCTS_READY;
    if (result && result.updated) {
      initFeaturedGrid();
      if (document.getElementById('productsContainer')) {
        initCatalogPage();
      }
      if (document.getElementById('productDetailRoot')) {
        initProductDetailPage();
      }
    }
  }
});

/* ==========================================================================
   SEPET SİSTEMİ & CART DRAWER
   ========================================================================== */
function initCartDrawer() {
  // Eğer sayfada cart-drawer yoksa dinamik olarak oluştur
  if (!document.getElementById('cartDrawer')) {
    const drawerHtml = `
      <div class="cart-drawer-overlay" id="cartOverlay"></div>
      <div class="cart-drawer" id="cartDrawer">
        <div class="cart-drawer-header">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 1.25rem;"><svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg></span>
            <h3 style="font-family: var(--font-heading); font-size: 1.2rem; margin: 0;">ALIŞVERİŞ SEPETİM</h3>
          </div>
          <button class="cart-drawer-close" id="cartCloseBtn" aria-label="Kapat"><svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
        </div>

        <div class="cart-drawer-items" id="cartItemsList">
          <!-- Dinamik doldurulur -->
        </div>

        <div class="cart-drawer-footer" id="cartFooter">
          <div class="cart-summary-row">
            <span>Kargo & Sigortalı Sevkiyat</span>
            <span style="color: #16A34A; font-weight: 700;">ÜCRETSİZ</span>
          </div>
          <div class="cart-summary-row">
            <span>Fitment Kontrolü & Montaj</span>
            <span style="color: #16A34A; font-weight: 700;">HEDİYE</span>
          </div>
          <div class="cart-summary-row total-row">
            <span>Genel Toplam (KDV Dahil)</span>
            <span class="cart-total-price" id="cartTotalPrice">₺0</span>
          </div>

          <button class="btn-checkout-action" id="btnCheckout" onclick="proceedToCheckout()">
            SİPARİŞİ TAMAMLA & FİTMENT ONAYI →
          </button>
          <button class="btn-continue-shopping" id="btnContinueShopping" onclick="closeCartDrawer()">
            Alışverişe Devam Et
          </button>
        </div>
      </div>

      <!-- Toast Bildirim Kutusu -->
      <div class="cart-toast" id="cartToast">
        <span class="toast-icon"><svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg></span>
        <div class="toast-text" id="toastMessage">Ürün sepete eklendi!</div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', drawerHtml);
  }

  // Kapatma eventleri
  const closeBtn = document.getElementById('cartCloseBtn');
  const overlay = document.getElementById('cartOverlay');
  if (closeBtn) closeBtn.addEventListener('click', closeCartDrawer);
  if (overlay) overlay.addEventListener('click', closeCartDrawer);

  // Sepet butonlarını drawer açmaya bağla
  document.querySelectorAll('.btn-header-cart, .topbar-icon-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      openCartDrawer();
    });
  });
}

function updateCartBadges() {
  const totalCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  document.querySelectorAll('.cart-pill').forEach(badge => {
    badge.textContent = totalCount;
  });
  try {
    localStorage.setItem('janteez_cart', JSON.stringify(cart));
  } catch (e) {}
}

function openCartDrawer() {
  const drawer = document.getElementById('cartDrawer');
  const overlay = document.getElementById('cartOverlay');
  renderCartDrawerItems();
  if (drawer && overlay) {
    drawer.classList.add('open');
    overlay.classList.add('open');
  }
}

function closeCartDrawer() {
  const drawer = document.getElementById('cartDrawer');
  const overlay = document.getElementById('cartOverlay');
  if (drawer && overlay) {
    drawer.classList.remove('open');
    overlay.classList.remove('open');
  }
}

function addToCart(productId) {
  if (typeof WHEEL_PRODUCTS === 'undefined') return;
  const product = WHEEL_PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.quantity = (existing.quantity || 1) + 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      brand: product.brand,
      price: product.price,
      priceFormatted: product.priceFormatted,
      image: product.image,
      category: product.category,
      categoryLabel: product.categoryLabel,
      quantity: 1
    });
  }

  updateCartBadges();
  showToast(`${product.brand} - ${product.name} (Takım) sepete eklendi!`);
  openCartDrawer();
}

function updateCartItemQty(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;

  item.quantity = (item.quantity || 1) + delta;
  if (item.quantity <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }
  updateCartBadges();
  renderCartDrawerItems();
}

function removeCartItem(productId) {
  cart = cart.filter(i => i.id !== productId);
  updateCartBadges();
  renderCartDrawerItems();
}

function renderCartDrawerItems() {
  const listEl = document.getElementById('cartItemsList');
  const totalEl = document.getElementById('cartTotalPrice');
  const footerEl = document.getElementById('cartFooter');
  if (!listEl) return;

  if (cart.length === 0) {
    listEl.innerHTML = `
      <div style="text-align: center; padding: 50px 20px; color: var(--text-muted);">
        <div style="font-size: 3rem; margin-bottom: 12px; opacity: 0.6;"><svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg></div>
        <h4 style="font-family: var(--font-heading); font-size: 1.15rem; color: var(--text-main); margin-bottom: 6px;">Sepetiniz Henüz Boş</h4>
        <p style="font-size: 0.8125rem; margin-bottom: 20px;">Aracınıza uygun performans, premium veya konfor jant modellerini keşfedin.</p>
        <a href="/tum-jantlar/" class="btn-card-quote" style="display: inline-block; padding: 10px 20px;" onclick="closeCartDrawer()">Jant Kataloğunu İncele</a>
      </div>
    `;
    if (footerEl) footerEl.style.display = 'none';
    return;
  }

  if (footerEl) footerEl.style.display = 'block';

  let total = 0;
  listEl.innerHTML = cart.map(item => {
    const itemTotal = item.price * (item.quantity || 1);
    total += itemTotal;
    return `
      <div class="cart-drawer-item">
        <img src="${item.image}" alt="${item.brand} ${item.name}" class="cart-item-img">
        <div class="cart-item-info">
          <div style="font-family: var(--font-brand); font-size: 0.95rem; font-weight: 800; color: #0F172A;">${item.brand}</div>
          <div style="font-size: 0.8125rem; font-weight: 600; color: var(--text-muted); margin-bottom: 4px;">${item.name} (4 Adet Takım)</div>
          <div style="font-size: 0.875rem; font-weight: 800; color: var(--primary-accent); margin-bottom: 8px;">₺${itemTotal.toLocaleString('tr-TR')}</div>
          
          <div class="cart-item-controls">
            <div class="cart-qty-box">
              <button class="cart-qty-btn" onclick="updateCartItemQty('${item.id}', -1)">-</button>
              <span class="cart-qty-val">${item.quantity || 1}</span>
              <button class="cart-qty-btn" onclick="updateCartItemQty('${item.id}', 1)">+</button>
            </div>
            <button class="cart-item-del-btn" onclick="removeCartItem('${item.id}')" title="Kaldır">Kaldır</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (totalEl) {
    totalEl.textContent = `₺${total.toLocaleString('tr-TR')}`;
  }
}

function showToast(msg) {
  const toast = document.getElementById('cartToast');
  const msgEl = document.getElementById('toastMessage');
  if (toast && msgEl) {
    msgEl.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }
}

function proceedToCheckout() {
  if (cart.length === 0) {
    alert('Sepetinizde henüz ürün bulunmamaktadır.');
    return;
  }
  window.location.href = '/odeme/';
}

/* ==========================================================================
   MOBILE NAVIGATION
   ========================================================================== */
function initMobileNav() {
  const btn = document.getElementById('mobileMenuBtn');
  const nav = document.getElementById('siteNav');
  if (btn && nav) {
    btn.addEventListener('click', () => {
      const isVisible = nav.style.display === 'flex';
      nav.style.display = isVisible ? 'none' : 'flex';
      nav.style.flexDirection = 'column';
      nav.style.position = 'absolute';
      nav.style.top = window.innerWidth <= 768 ? '64px' : '76px';
      nav.style.left = '0';
      nav.style.width = '100%';
      nav.style.zIndex = '998';
      nav.style.background = '#FFFFFF';
      nav.style.padding = '20px';
      nav.style.boxShadow = '0 10px 20px rgba(0,0,0,0.1)';
      btn.innerHTML = isVisible ? '<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>' : '<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
    });
  }
}

/* ==========================================================================
   HERO SELECTOR TABS & SEARCH FORM
   ========================================================================== */
function initHeroSelector() {
  const tabWheel = document.getElementById('tabByWheel');
  const tabCar = document.getElementById('tabByCar');
  const form = document.getElementById('heroWheelSearchForm');
  const wheelFields = document.getElementById('wheelSearchFields');
  const carFields = document.getElementById('carSearchFields');
  const carMakeSel = document.getElementById('selCarMake');
  const carModelSel = document.getElementById('selCarModel');
  let searchMode = 'wheel';

  // Araç Markalarını Doldur
  if (carMakeSel && typeof TURKEY_VEHICLE_MAP !== 'undefined') {
    Object.keys(TURKEY_VEHICLE_MAP).forEach(make => {
      const opt = document.createElement('option');
      opt.value = make;
      opt.textContent = make;
      carMakeSel.appendChild(opt);
    });

    carMakeSel.addEventListener('change', () => {
      const make = carMakeSel.value;
      carModelSel.innerHTML = '';
      if (!make || !TURKEY_VEHICLE_MAP[make]) {
        carModelSel.disabled = true;
        carModelSel.innerHTML = '<option value="">Önce Marka Seçin</option>';
        return;
      }
      carModelSel.disabled = false;
      const allOpt = document.createElement('option');
      allOpt.value = '';
      allOpt.textContent = 'Tüm Modeller';
      carModelSel.appendChild(allOpt);
      TURKEY_VEHICLE_MAP[make].forEach(model => {
        const opt = document.createElement('option');
        opt.value = model;
        opt.textContent = model;
        carModelSel.appendChild(opt);
      });
    });
  }

  if (tabWheel && tabCar) {
    tabWheel.addEventListener('click', () => {
      searchMode = 'wheel';
      tabWheel.classList.add('active');
      tabCar.classList.remove('active');
      if (wheelFields) wheelFields.style.display = 'grid';
      if (carFields) carFields.style.display = 'none';
    });

    tabCar.addEventListener('click', () => {
      searchMode = 'car';
      tabCar.classList.add('active');
      tabWheel.classList.remove('active');
      if (wheelFields) wheelFields.style.display = 'none';
      if (carFields) carFields.style.display = 'grid';
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const params = [];

      if (searchMode === 'car') {
        const make = carMakeSel ? carMakeSel.value : '';
        const model = carModelSel ? carModelSel.value : '';
        const carDiam = document.getElementById('selCarDiameter') ? document.getElementById('selCarDiameter').value : '';
        if (make) params.push(`aracMarka=${encodeURIComponent(make)}`);
        if (model) params.push(`aracModel=${encodeURIComponent(model)}`);
        if (carDiam) params.push(`cap=${encodeURIComponent(carDiam)}`);
      } else {
        const diameter = document.getElementById('selDiameter') ? document.getElementById('selDiameter').value : '';
        const category = document.getElementById('selCategory') ? document.getElementById('selCategory').value : '';
        const brand = document.getElementById('selBrand') ? document.getElementById('selBrand').value : '';
        if (category) params.push(`kategori=${encodeURIComponent(category)}`);
        if (brand) params.push(`marka=${encodeURIComponent(brand)}`);
        if (diameter) params.push(`cap=${encodeURIComponent(diameter)}`);
      }

      let target = '/tum-jantlar/';
      if (params.length > 0) target += `?${params.join('&')}`;

      window.location.href = target;
    });
  }
}

/* ==========================================================================
   FEATURED WHEEL GRID (HOMEPAGE)
   ========================================================================== */
function initFeaturedGrid() {
  const container = document.getElementById('featuredGrid');
  if (!container || typeof WHEEL_PRODUCTS === 'undefined') return;

  const filterBtns = document.querySelectorAll('.cat-filter-btn');

  function renderFeatured(category = 'all') {
    let list = [...WHEEL_PRODUCTS];
    if (category !== 'all') {
      list = list.filter(p => p.category === category);
    }
    if (category === 'all') {
      list = list.slice(0, 8);
    }

    container.innerHTML = list.map(p => renderWheelCard(p)).join('');
    attachCardEvents();
  }

  if (!container.dataset.eventsBound) {
    container.dataset.eventsBound = '1';
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderFeatured(btn.dataset.filter);
      });
    });
  }

  renderFeatured('all');
}

/* ==========================================================================
   CATALOG PAGE (URUNLER.HTML)
   ========================================================================== */
function initCatalogPage() {
  const container = document.getElementById('productsContainer');
  const countBadge = document.getElementById('productCountBadge');
  const tabs = document.querySelectorAll('.filter-tab');
  const searchInput = document.getElementById('catalogSearch');
  const brandFilter = document.getElementById('brandFilter');
  const diameterFilter = document.getElementById('diameterFilter');
  const pcdFilter = document.getElementById('pcdFilter');
  const sortFilter = document.getElementById('sortFilter');

  if (QUOTE_ONLY_MODE && sortFilter && sortFilter.parentElement) {
    sortFilter.parentElement.style.display = 'none';
  }

  if (!container || typeof WHEEL_PRODUCTS === 'undefined') return;

  const urlParams = new URLSearchParams(window.location.search);
  let activeCategory = urlParams.get('kategori') || 'all';
  const initialBrand = urlParams.get('marka') || '';
  const initialDiameter = urlParams.get('cap') || '';
  const initialPcd = urlParams.get('bijon') || '';
  let activeCarMake = urlParams.get('aracMarka') || '';
  let activeCarModel = urlParams.get('aracModel') || '';

  if (diameterFilter && initialDiameter) {
    diameterFilter.value = initialDiameter;
  }
  if (pcdFilter && initialPcd) {
    pcdFilter.value = initialPcd;
  }

  function matchesVehicleCompatibility(product, make, model) {
    if (!make) return true;
    const compatText = (product.specs.compatibility || []).join(' ').toLowerCase();
    const pcdText = (product.specs.pcd || '').toLowerCase();

    const makeRules = {
      'BMW': { aliases: ['bmw'], pcds: ['5x112', '5x120'] },
      'Mercedes': { aliases: ['mercedes'], pcds: ['5x112'] },
      'Porsche': { aliases: ['porsche'], pcds: ['5x112', '5x120'], premiumOnly: true },
      'Ferrari': { aliases: ['ferrari'], pcds: ['5x112', '5x120'], premiumOnly: true },
      'Fiat': { aliases: ['fiat'], pcds: ['5x98', '4x100', '5x112'] },
      'Renault': { aliases: ['renault'], pcds: ['4x100', '5x114.3', '5x112'] },
      'Citroen': { aliases: ['citroen'], pcds: ['4x100', '5x112', '5x114.3'] },
      'Volkswagen': { aliases: ['vw', 'volkswagen'], pcds: ['5x112', '5x100'] },
      'Cupra': { aliases: ['cupra', 'seat'], pcds: ['5x112'] },
      'Seat': { aliases: ['seat', 'cupra'], pcds: ['5x112', '5x100'] },
      'Honda': { aliases: ['honda'], pcds: ['5x114.3'] },
      'Audi': { aliases: ['audi'], pcds: ['5x112', '5x100'] }
    };

    const rule = makeRules[make] || { aliases: [make.toLowerCase()], pcds: [] };
    const hasCompatAlias = rule.aliases.some(a => compatText.includes(a));
    const hasPcdMatch = rule.pcds.some(pcd => pcdText.includes(pcd));

    if (rule.premiumOnly) {
      if (!hasCompatAlias && product.category === 'konfor') return false;
      return hasCompatAlias || (hasPcdMatch && (product.category === 'performans' || product.category === 'premium'));
    }

    if (!hasCompatAlias && !hasPcdMatch) return false;
    if (!model) return true;

    // Eğer model adı veya kasa kodu ürünün uyumluluk listesinde birebir geçiyorsa öncelik ver,
    // aksi halde bijon/platform uyumuna göre listele
    const modelTokens = model.toLowerCase().replace(/[(),\/]/g, ' ').split(/\s+/).filter(t => t.length >= 2 && !['serisi', 'pro', 'sportback', 'sedan', 'hatchback', 'electric', 'elektrikli', 'nesil'].includes(t));
    const directModelMatch = modelTokens.some(tok => compatText.includes(tok));
    if (directModelMatch) return true;

    // Platform bazlı ek filtre: BMW eski E/F kasa -> 5x120, yeni G/F40/U kasa -> 5x112
    if (make === 'BMW') {
      const hasG = /\b(g\d{2}|f40|f44|f45|f46|f48|f49|f70|f74|f78|u06|u10|u11)\b/i.test(model);
      const hasEF = /\b(e\d{2}|f01|f02|f06|f07|f10|f11|f12|f13|f15|f16|f18|f20|f21|f22|f23|f25|f26|f30|f31|f32|f33|f34|f35|f36|f39|f80|f82|f83|f85|f86|f87)\b/i.test(model);
      if (hasG && !hasEF) return pcdText.includes('5x112');
      if (hasEF && !hasG) return pcdText.includes('5x120');
    }

    return hasCompatAlias || hasPcdMatch;
  }

  if (brandFilter && brandFilter.options.length <= 1) {
    const brands = [...new Set(WHEEL_PRODUCTS.map(p => p.brand))];
    brands.forEach(b => {
      const opt = document.createElement('option');
      opt.value = b;
      opt.textContent = b;
      if (b === initialBrand) opt.selected = true;
      brandFilter.appendChild(opt);
    });
  }

  if (!container.dataset.eventsBound) {
    container.dataset.eventsBound = '1';
    tabs.forEach(tab => {
      if (tab.dataset.category === activeCategory) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }

      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeCategory = tab.dataset.category;
        applyFilters();
      });
    });

    if (searchInput) searchInput.addEventListener('input', applyFilters);
    if (brandFilter) brandFilter.addEventListener('change', applyFilters);
    if (diameterFilter) diameterFilter.addEventListener('change', applyFilters);
    if (pcdFilter) pcdFilter.addEventListener('change', applyFilters);
    if (sortFilter) sortFilter.addEventListener('change', applyFilters);
  }

  function applyFilters() {
    let filtered = [...WHEEL_PRODUCTS];

    if (activeCategory !== 'all') {
      filtered = filtered.filter(p => p.category === activeCategory);
    }

    if (activeCarMake) {
      filtered = filtered.filter(p => matchesVehicleCompatibility(p, activeCarMake, activeCarModel));
    }

    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    if (query) {
      filtered = filtered.filter(p =>
        (p.name || '').toLowerCase().includes(query) ||
        (p.brand || '').toLowerCase().includes(query) ||
        (p.categoryLabel || '').toLowerCase().includes(query) ||
        (p.description || '').toLowerCase().includes(query)
      );
    }

    const selectedBrand = brandFilter ? brandFilter.value : '';
    if (selectedBrand) {
      filtered = filtered.filter(p => p.brand === selectedBrand);
    }

    const selectedDiameter = diameterFilter ? diameterFilter.value : '';
    if (selectedDiameter) {
      filtered = filtered.filter(p => (p.specs?.diameter || '').includes(selectedDiameter));
    }

    const selectedPcd = pcdFilter ? pcdFilter.value : '';
    if (selectedPcd) {
      filtered = filtered.filter(p => (p.specs?.pcd || '').includes(selectedPcd));
    }

    const sortVal = sortFilter ? sortFilter.value : 'default';
    if (sortVal === 'price-asc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sortVal === 'price-desc') {
      filtered.sort((a, b) => b.price - a.price);
    }

    if (countBadge) {
      if (activeCarMake) {
        const carLabel = activeCarModel ? `${activeCarMake} ${activeCarModel}` : activeCarMake;
        countBadge.innerHTML = `<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg> <strong>${carLabel}</strong> için ${filtered.length} Uyumlu Jant <button type="button" onclick="resetFilters()" style="margin-left:8px;background:#0F172A;color:#C6F566;border:none;padding:2px 8px;border-radius:4px;cursor:pointer;font-size:0.72rem;"><svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg> Temizle</button>`;
      } else {
        countBadge.textContent = `${filtered.length} Ürün Listeleniyor`;
      }
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; background: #FFFFFF; border: 1px solid var(--border-light); border-radius: var(--radius-sm);">
          <div style="font-size: 2.5rem; margin-bottom: 10px;"><svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div>
          <h3 style="font-family: var(--font-heading); font-size: 1.25rem; margin-bottom: 6px;">Aradığınız Kriterlere Uygun Jant Bulunamadı</h3>
          <p style="color: var(--text-muted); font-size: 0.875rem; margin-bottom: 16px;">Lütfen farklı bir filtre veya arama terimi deneyin.</p>
          <button class="btn-card-details" onclick="resetFilters()">Filtreleri Temizle</button>
        </div>
      `;
    } else {
      container.innerHTML = filtered.map(p => renderWheelCard(p)).join('');
    }

    attachCardEvents();
  }

  applyFilters();

  window.resetFilters = () => {
    if (searchInput) searchInput.value = '';
    if (brandFilter) brandFilter.value = '';
    if (diameterFilter) diameterFilter.value = '';
    if (pcdFilter) pcdFilter.value = '';
    if (sortFilter) sortFilter.value = 'default';
    activeCategory = 'all';
    activeCarMake = '';
    activeCarModel = '';
    tabs.forEach(t => t.classList.toggle('active', t.dataset.category === 'all'));
    applyFilters();
  };
}

/* ==========================================================================
   RENDER WHEEL CARD (SEPETE EKLE BUTONLU)
   ========================================================================== */
function renderWheelCard(p) {
  const badgeMap = {
    performans: { class: 'badge-perf', label: '<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> PERFORMANS' },
    premium: { class: 'badge-prem', label: '<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/></svg> PREMIUM' },
    konfor: { class: 'badge-comf', label: '<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/></svg> KONFOR' }
  };
  const badge = badgeMap[p.category] || badgeMap.performans;
  const productUrl = p.url || `urun.html?id=${p.id}`;
  const st = p.stockStatus || 'instock';
  const stockMap = {
    instock: { cls: 'stock-in', label: '● Stokta' },
    lowstock: { cls: 'stock-low', label: '● Son Adetler' },
    outofstock: { cls: 'stock-out', label: '● Tükendi' }
  };
  const stockInfo = stockMap[st] || stockMap.instock;
  const isOut = st === 'outofstock';

  return `
    <div class="wheel-card" data-id="${p.id}" data-category="${p.category}">
      <span class="wheel-card-badge ${badge.class}">${badge.label}</span>
      <span class="wheel-ny-tag">YILBAŞI %15</span>

      <a href="${productUrl}" class="wheel-card-img-wrap" style="display: flex;">
        <img src="${p.image}" alt="${p.brand} ${p.name}" loading="lazy">
      </a>

      <div class="wheel-brand-name">${p.brand}</div>
      <a href="${productUrl}" class="wheel-model-title" style="display: block;">${p.name}</a>
      <div class="wheel-price-row">
        <div class="wheel-price-text">${p.priceFormatted} <span style="font-size: 0.65rem; color: var(--text-muted); font-weight: normal;">/ Takım</span></div>
        <span class="wheel-stock-pill ${stockInfo.cls}">${stockInfo.label}</span>
      </div>

      <div class="wheel-card-actions">
        <a href="${productUrl}" class="btn-card-details" style="text-align: center;">İncele</a>
        ${QUOTE_ONLY_MODE
          ? `<a href="/iletisim/?jant=${encodeURIComponent(p.brand + ' ' + p.name)}" class="btn-card-quote" style="text-align:center; display:inline-flex; align-items:center; justify-content:center; gap:5px;">Teklif Al</a>`
          : `<button class="btn-card-quote add-to-cart-btn" data-id="${p.id}" ${isOut ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>
              ${isOut ? 'Stokta Yok' : '<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg> Sepete Ekle'}
            </button>`
        }
      </div>
    </div>
  `;
}

/* ==========================================================================
   PRODUCT DETAIL PAGE (URUN.HTML)
   ========================================================================== */
function initProductDetailPage() {
  const root = document.getElementById('productDetailRoot');
  if (!root || typeof WHEEL_PRODUCTS === 'undefined') return;

  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');
  const normPath = window.location.pathname.toLowerCase().replace(/\/+$/, '') + '/';

  const urlAliases = {
    '/urun/bbs/fi-r/': 'bbs-fir',
    '/urun/bbs/sr-xr/': 'bbs-sr',
    '/urun/rotiform/las-r/': 'rotiform-rse'
  };

  let product = null;
  if (productId) {
    product = WHEEL_PRODUCTS.find(p => p.id === productId);
  }
  if (!product && normPath.startsWith('/urun/')) {
    product = WHEEL_PRODUCTS.find(p => p.url && p.url.toLowerCase() === normPath);
    if (!product && urlAliases[normPath]) {
      product = WHEEL_PRODUCTS.find(p => p.id === urlAliases[normPath]);
    }
  }

  if (!product) {
    document.title = 'Ürün Bulunamadı | JANTEEZ';
    root.innerHTML = `
      <div class="product-not-found">
        <div style="font-size: 3rem; margin-bottom: 12px;"><svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div>
        <h1 style="font-family: var(--font-heading); font-size: 1.75rem; margin-bottom: 10px;">ÜRÜN BULUNAMADI</h1>
        <p style="color: var(--text-muted); margin-bottom: 24px;">Aradığınız jant modeli kataloğumuzda bulunamadı veya kaldırılmış olabilir.</p>
        <a href="/tum-jantlar/" class="btn-red-action">TÜM JANTLARA DÖN</a>
      </div>
    `;
    return;
  }

  document.title = `${product.brand} ${product.name} | JANTEEZ`;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && product.seoMetaDescription) {
    metaDesc.setAttribute('content', product.seoMetaDescription);
  }
  if (product.seoKeywords && product.seoKeywords.length) {
    let metaKw = document.querySelector('meta[name="keywords"]');
    if (!metaKw) {
      metaKw = document.createElement('meta');
      metaKw.setAttribute('name', 'keywords');
      document.head.appendChild(metaKw);
    }
    metaKw.setAttribute('content', product.seoKeywords.join(', '));
  }

  const badgeMap = {
    performans: { class: 'badge-perf', label: '<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> PERFORMANS' },
    premium: { class: 'badge-prem', label: '<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/></svg> PREMIUM' },
    konfor: { class: 'badge-comf', label: '<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/></svg> KONFOR' }
  };
  const badge = badgeMap[product.category] || badgeMap.performans;
  const installmentPrice = Math.round(product.price / 12).toLocaleString('tr-TR');
  const discountedPrice = Math.round(product.price * 0.85).toLocaleString('tr-TR');

  const images = (product.images && product.images.length > 0) ? product.images : [product.image];
  const st = product.stockStatus || 'instock';
  const stockCount = typeof product.stockCount === 'number' ? product.stockCount : 8;
  const stockMeta = {
    instock: { cls: 'stock-in', label: `<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> Stokta (${stockCount} Takım)` },
    lowstock: { cls: 'stock-low', label: `<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> Son ${stockCount} Takım` },
    outofstock: { cls: 'stock-out', label: '<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg> Stokta Yok' }
  }[st] || { cls: 'stock-in', label: '<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> Stokta' };
  const isOut = st === 'outofstock';

  root.innerHTML = `
    <nav class="pd-breadcrumb" aria-label="Breadcrumb">
      <a href="/anasayfa/">Ana Sayfa</a>
      <span>/</span>
      <a href="/tum-jantlar/">Tüm Jantlar</a>
      <span>/</span>
      <a href="/tum-jantlar/?kategori=${product.category}">${product.categoryLabel}</a>
      <span>/</span>
      <span class="current">${product.brand} ${product.name}</span>
    </nav>

    <div class="pd-hero-grid">
      <div class="pd-gallery-card">
        <div class="pd-badges-row">
          <span class="wheel-card-badge ${badge.class}" style="position: static;">${badge.label}</span>
          <span class="pd-tag-pill">${product.badge}</span>
          <span class="wheel-stock-pill ${stockMeta.cls}">${stockMeta.label}</span>
          <span class="pd-rating-pill"><svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> ${product.rating.toFixed(1)}</span>
        </div>
        <div class="pd-image-stage">
          <div class="pd-stage-badges">
            <span class="pd-ny-pill">YENİ YIL İNDİRİMLERİ • SEPETTE %15</span>
            <span class="pd-hot-pill">ÇOK SATAN</span>
          </div>
          <img id="pdMainImg" src="${images[0]}" alt="${product.brand} ${product.name}">
          ${images.length > 1 ? `
            <button type="button" class="pd-stage-arrow prev" id="pdPrevImg" aria-label="Önceki">‹</button>
            <button type="button" class="pd-stage-arrow next" id="pdNextImg" aria-label="Sonraki">›</button>
          ` : ''}
          <span class="pd-stage-counter" id="pdStageCounter">1 / ${images.length}</span>
        </div>
        ${images.length > 1 ? `
        <div class="pd-thumbs-row">
          ${images.map((imgSrc, idx) => `
            <button type="button" class="pd-thumb-btn ${idx === 0 ? 'active' : ''}" data-src="${imgSrc}" aria-label="Görsel ${idx + 1}">
              <img src="${imgSrc}" alt="${product.brand} ${product.name} ${idx + 1}">
            </button>
          `).join('')}
        </div>
        ` : ''}
        <div class="pd-quick-metrics">
          <div class="pd-metric-box">
            <span class="pd-metric-label">Menşei</span>
            <strong class="pd-metric-val">${product.specs.origin}</strong>
          </div>
          <div class="pd-metric-box">
            <span class="pd-metric-label">Birim Ağırlık</span>
            <strong class="pd-metric-val">${product.specs.weight}</strong>
          </div>
          <div class="pd-metric-box">
            <span class="pd-metric-label">Çap Aralığı</span>
            <strong class="pd-metric-val">${product.specs.diameter}</strong>
          </div>
        </div>

        ${product.seoText ? `
        <div class="pd-seo-box">
          <h3 class="pd-seo-title">${product.seoHeading || `${product.brand} ${product.name} Hakkında`}</h3>
          <p class="pd-seo-text">${product.seoText}</p>
          ${(product.seoKeywords && product.seoKeywords.length) ? `
          <div class="pd-seo-tags">
            ${product.seoKeywords.map(kw => `<span class="pd-seo-tag"># ${kw}</span>`).join('')}
          </div>
          ` : ''}
        </div>
        ` : ''}
      </div>

      <div class="pd-info-card">
        <div class="pd-brand-label">${product.brand}</div>
        <h1 class="pd-title">${product.name}</h1>

        <div class="pd-price-block">
          <div class="pd-price-main">${product.priceFormatted} <span class="pd-price-unit">/ 4 Adet Takım</span></div>
          <div class="pd-price-sub"><svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg> Taksitle aylık <strong>₺${installmentPrice}</strong> × 12 ay &nbsp;•&nbsp; KDV Dahil</div>
        </div>

        <!-- Yeni Yıl %15 İndirim Kupon Kartı -->
        <div class="pd-ny-ticket">
          <div class="pd-ny-ticket-left">
            <div class="pd-ny-ticket-top"><strong>Yeni Yıl İndirimleri</strong> &nbsp;Sepette kod ile</div>
            <div class="pd-ny-ticket-bottom">
              <span class="pd-ny-ticket-price">₺${discountedPrice}</span>
              <button type="button" class="pd-ny-code-btn" id="pdCopyCouponBtn" title="Kodu Kopyala">YENIYIL15</button>
            </div>
          </div>
          <div class="pd-ny-ticket-right">
            <strong>%15</strong>
            <span>İNDİRİM</span>
          </div>
        </div>

        <div class="pd-ny-countdown">
          <span>Bitiş: 31 Ocak 2027, 23:59</span>
          <div class="pd-cd-boxes" id="pdCountdownBoxes">
            <span class="pd-cd-box" id="cdDays">-- gün</span>
            <span class="pd-cd-box" id="cdHours">-- saat</span>
            <span class="pd-cd-box" id="cdMins">-- dk</span>
            <span class="pd-cd-box" id="cdSecs">-- sn</span>
          </div>
        </div>

        <!-- Araç Uyumluluk Kontrol Kutusu -->
        <div class="pd-fitment-check-card">
          <div class="pd-fitment-check-row">
            <div class="pd-fitment-check-info">
              <svg class="j-icon" style="width:20px;height:20px;" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>
              <div>
                <div style="font-weight: 800; color: var(--text-main);">Bu jant aracına uygun mu?</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">Aracını seç, hemen kontrol edelim.</div>
              </div>
            </div>
            <button type="button" class="pd-fitment-check-btn" id="pdToggleCarCheckBtn">Aracını seç</button>
          </div>
          <div class="pd-fitment-selector-drawer" id="pdCarCheckDrawer">
            <select id="pdCheckMake" class="selector-select" style="flex: 1; min-width: 140px;">
              <option value="">Araç Markası</option>
            </select>
            <select id="pdCheckModel" class="selector-select" style="flex: 1.4; min-width: 170px;" disabled>
              <option value="">Model / Kasa</option>
            </select>
          </div>
          <div class="pd-fitment-result" id="pdCarCheckResult"></div>
        </div>

        <p class="pd-description">${product.description}</p>

        ${product.marketPowerTitle ? `
        <div class="pd-market-power-box">
          <div class="pd-market-power-head">
            <span class="pd-market-badge"><svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg> MODEL ÖZETİ &amp; MÜHENDİSLİK</span>
            <strong>${product.marketPowerTitle}</strong>
          </div>
          <p>${product.marketPowerDesc}</p>
        </div>
        ` : ''}

        <div class="pd-spec-highlights">
          <div class="pd-highlight-row">
            <span>Bijon (PCD):</span>
            <strong>${product.specs.pcd}</strong>
          </div>
          <div class="pd-highlight-row">
            <span>Ofset (ET):</span>
            <strong>${product.specs.et}</strong>
          </div>
          <div class="pd-highlight-row">
            <span>Genişlik (J):</span>
            <strong>${product.specs.width}</strong>
          </div>
          <div class="pd-highlight-row">
            <span>Yüzey / Renk:</span>
            <strong>${product.specs.finish}</strong>
          </div>
        </div>

        <div class="pd-cta-group">
          ${QUOTE_ONLY_MODE
            ? `<a href="/iletisim/?jant=${encodeURIComponent(product.brand + ' ' + product.name)}" class="btn-red-action pd-add-btn" style="text-align:center; display:inline-flex; align-items:center; justify-content:center; gap:6px;">TEKLİF AL</a>`
            : `<button class="btn-red-action pd-add-btn" id="pdAddToCartBtn" ${isOut ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>
                ${isOut ? 'STOKTA YOK' : `<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg> SEPETE EKLE (${product.priceFormatted})`}
              </button>`
          }
          <a href="/iletisim/?jant=${encodeURIComponent(product.brand + ' ' + product.name)}" class="btn-card-details pd-consult-btn">
            <svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg> Fitment Danışmanı
          </a>
        </div>

        <div class="pd-trust-list">
          <div><svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> <strong>%100 Fitment Garantisi:</strong> Sipariş sonrası aracınıza göre şasi &amp; kaliper kontrolü</div>
          <div><svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> <strong>Ücretsiz &amp; Sigortalı Kargo:</strong> Türkiye geneli korumalı kutu sevkiyatı</div>
        </div>
      </div>
    </div>

    <div class="pd-details-grid">
      <div class="pd-panel-card">
        <h2 class="pd-panel-title">ÖNE ÇIKAN MÜHENDİSLİK ÖZELLİKLERİ</h2>
        <ul class="pd-features-list">
          ${product.features.map(f => `<li><span class="pd-check"><svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg></span><span>${f}</span></li>`).join('')}
        </ul>

        <h3 class="pd-sub-title">Uyumlu Popüler Araç Platformları</h3>
        <div class="pd-compat-chips">
          ${product.specs.compatibility.map(car => `<span class="pd-compat-chip"><svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg> ${car}</span>`).join('')}
        </div>
      </div>

      <div class="pd-panel-card">
        <h2 class="pd-panel-title">TEKNİK ÖZELLİKLER TABLOSU</h2>
        <table class="modal-spec-table" style="margin-bottom: 0;">
          <tbody>
            <tr><td class="label">Marka</td><td class="val">${product.brand}</td></tr>
            <tr><td class="label">Kategori</td><td class="val">${product.categoryLabel}</td></tr>
            <tr><td class="label">Çap Seçenekleri</td><td class="val">${product.specs.diameter}</td></tr>
            <tr><td class="label">Genişlik (J)</td><td class="val">${product.specs.width}</td></tr>
            <tr><td class="label">Bijon Aralığı (PCD)</td><td class="val">${product.specs.pcd}</td></tr>
            <tr><td class="label">Ofset (ET) Aralığı</td><td class="val">${product.specs.et}</td></tr>
            <tr><td class="label">Malzeme / Üretim</td><td class="val">${product.specs.material}</td></tr>
            <tr><td class="label">Birim Ağırlık</td><td class="val">${product.specs.weight}</td></tr>
            <tr><td class="label">Renk / Kaplama</td><td class="val">${product.specs.finish}</td></tr>
            <tr><td class="label">Menşei Ülke</td><td class="val">${product.specs.origin}</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `;

  const addBtn = document.getElementById('pdAddToCartBtn');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      addToCart(product.id);
    });
  }

  // Galeri thumbnail ve ok geçişleri
  let currentImgIdx = 0;
  const mainImg = document.getElementById('pdMainImg');
  const counterEl = document.getElementById('pdStageCounter');
  const thumbBtns = document.querySelectorAll('.pd-thumb-btn');

  const setActiveImage = (idx) => {
    currentImgIdx = (idx + images.length) % images.length;
    if (mainImg) mainImg.src = images[currentImgIdx];
    if (counterEl) counterEl.textContent = `${currentImgIdx + 1} / ${images.length}`;
    thumbBtns.forEach((b, i) => b.classList.toggle('active', i === currentImgIdx));
  };

  thumbBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => setActiveImage(idx));
  });
  const prevBtn = document.getElementById('pdPrevImg');
  const nextBtn = document.getElementById('pdNextImg');
  if (prevBtn) prevBtn.addEventListener('click', () => setActiveImage(currentImgIdx - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => setActiveImage(currentImgIdx + 1));

  // Kupon kodu kopyalama
  const copyBtn = document.getElementById('pdCopyCouponBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      if (navigator.clipboard) navigator.clipboard.writeText('YENIYIL15').catch(() => {});
      showToast('YENIYIL15 kupon kodu kopyalandı! Ödemede %15 indirim uygular.');
    });
  }

  // Canlı geri sayım (31 Ocak 2027, 23:59)
  const targetTs = new Date('2027-01-31T23:59:59+03:00').getTime();
  const updateCd = () => {
    const diff = Math.max(0, targetTs - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const dEl = document.getElementById('cdDays');
    if (!dEl) return;
    dEl.textContent = `${String(d).padStart(2, '0')} gün`;
    document.getElementById('cdHours').textContent = `${String(h).padStart(2, '0')} saat`;
    document.getElementById('cdMins').textContent = `${String(m).padStart(2, '0')} dk`;
    document.getElementById('cdSecs').textContent = `${String(s).padStart(2, '0')} sn`;
  };
  updateCd();
  if (window.__janteezCdTimer) clearInterval(window.__janteezCdTimer);
  window.__janteezCdTimer = setInterval(updateCd, 1000);

  // Hızlı araç uyumluluk kontrolü
  const toggleCarBtn = document.getElementById('pdToggleCarCheckBtn');
  const carDrawer = document.getElementById('pdCarCheckDrawer');
  const checkMake = document.getElementById('pdCheckMake');
  const checkModel = document.getElementById('pdCheckModel');
  const checkResult = document.getElementById('pdCarCheckResult');

  if (toggleCarBtn && carDrawer) {
    toggleCarBtn.addEventListener('click', () => {
      carDrawer.classList.toggle('open');
    });
  }
  if (checkMake && typeof TURKEY_VEHICLE_MAP !== 'undefined') {
    Object.keys(TURKEY_VEHICLE_MAP).forEach(mk => {
      const opt = document.createElement('option');
      opt.value = mk;
      opt.textContent = mk;
      checkMake.appendChild(opt);
    });
    const evaluateFit = () => {
      const mk = checkMake.value;
      const md = checkModel.value;
      if (!mk) {
        checkResult.style.display = 'none';
        return;
      }
      const pcd = (product.specs?.pcd || '').toLowerCase();
      const compat = (product.specs?.compatibility || []).join(' ').toLowerCase();
      const pcdHints = {
        BMW: ['5x112', '5x120'], Mercedes: ['5x112'], Porsche: ['5x112', '5x120'],
        Ferrari: ['5x112', '5x120'], Fiat: ['5x98', '4x100', '5x112'], Renault: ['4x100', '5x114.3', '5x112'],
        Citroen: ['4x100', '5x112', '5x114.3'], Volkswagen: ['5x112', '5x100'], Cupra: ['5x112'],
        Seat: ['5x112', '5x100'], Honda: ['5x114.3'], Audi: ['5x112', '5x100']
      }[mk] || [];
      const ok = compat.includes(mk.toLowerCase()) || pcdHints.some(x => pcd.includes(x));
      checkResult.style.display = 'block';
      if (ok) {
        checkResult.style.color = '#15803D';
        checkResult.textContent = `✓ ${mk}${md ? ' ' + md : ''} ile uyumlu (${product.specs.pcd} / ${product.specs.et}). Sipariş sonrası şasi bazlı son kontrol yapılır.`;
      } else {
        checkResult.style.color = '#B45309';
        checkResult.textContent = `⚠ ${mk}${md ? ' ' + md : ''} için özel spacer/ofset kontrolü gerekebilir. Fitment Danışmanı'na sorabilirsiniz.`;
      }
    };
    checkMake.addEventListener('change', () => {
      const mk = checkMake.value;
      checkModel.innerHTML = '';
      if (!mk || !TURKEY_VEHICLE_MAP[mk]) {
        checkModel.disabled = true;
        checkModel.innerHTML = '<option value="">Model / Kasa</option>';
      } else {
        checkModel.disabled = false;
        checkModel.innerHTML = '<option value="">Tüm Modeller</option>';
        TURKEY_VEHICLE_MAP[mk].forEach(m => {
          const opt = document.createElement('option');
          opt.value = m;
          opt.textContent = m;
          checkModel.appendChild(opt);
        });
      }
      evaluateFit();
    });
    checkModel.addEventListener('change', evaluateFit);
  }

  // Benzer jantlar
  const relatedSection = document.getElementById('relatedProductsSection');
  const relatedGrid = document.getElementById('relatedWheelsGrid');
  if (relatedSection && relatedGrid) {
    const sameCat = WHEEL_PRODUCTS.filter(p => p.id !== product.id && p.category === product.category);
    const others = WHEEL_PRODUCTS.filter(p => p.id !== product.id && p.category !== product.category);
    const related = [...sameCat, ...others].slice(0, 4);

    if (related.length > 0) {
      relatedSection.style.display = 'block';
      relatedGrid.innerHTML = related.map(p => renderWheelCard(p)).join('');
      attachCardEvents();
    }
  }
}

/* ==========================================================================
   ATTACH CARD EVENTS (INCELE & SEPETE EKLE)
   ========================================================================== */
function attachCardEvents() {
  document.querySelectorAll('.quick-view-btn').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.id));
  });

  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      addToCart(btn.dataset.id);
    });
  });
}

/* ==========================================================================
   MODAL LOGIC
   ========================================================================== */
function initModal() {
  const overlay = document.getElementById('productModal');
  const closeBtn = document.getElementById('modalCloseBtn');
  if (!overlay) return;

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) closeModal();
  });
}

function openModal(productId) {
  const overlay = document.getElementById('productModal');
  if (!overlay || typeof WHEEL_PRODUCTS === 'undefined') return;

  const product = WHEEL_PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  document.getElementById('modalImg').src = product.image;
  document.getElementById('modalImg').alt = `${product.brand} ${product.name}`;
  document.getElementById('modalBrand').textContent = product.brand;
  document.getElementById('modalTitle').textContent = product.name;
  document.getElementById('modalDesc').textContent = product.description;
  document.getElementById('modalPrice').textContent = `${product.priceFormatted} (4 Adet Takım)`;

  const specTbody = document.getElementById('modalSpecsBody');
  if (specTbody) {
    specTbody.innerHTML = `
      <tr><td class="label">Kategori</td><td class="val">${product.categoryLabel}</td></tr>
      <tr><td class="label">Çap Seçenekleri</td><td class="val">${product.specs.diameter}</td></tr>
      <tr><td class="label">Genişlik (J)</td><td class="val">${product.specs.width}</td></tr>
      <tr><td class="label">Bijon Aralığı (PCD)</td><td class="val">${product.specs.pcd}</td></tr>
      <tr><td class="label">Ofset (ET) Aralığı</td><td class="val">${product.specs.et}</td></tr>
      <tr><td class="label">Malzeme / Üretim</td><td class="val">${product.specs.material}</td></tr>
      <tr><td class="label">Birim Ağırlık</td><td class="val">${product.specs.weight}</td></tr>
      <tr><td class="label">Menşei Ülke</td><td class="val">${product.specs.origin}</td></tr>
      <tr><td class="label">Örnek Araç Uyumu</td><td class="val">${product.specs.compatibility.join(', ')}</td></tr>
    `;
  }

  // Modaldaki Sepete Ekle butonunu bağla
  const cartBtn = document.getElementById('modalAddToCartBtn') || document.getElementById('modalQuoteBtn');
  if (cartBtn) {
    cartBtn.textContent = '<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg> Sepete Ekle';
    cartBtn.onclick = () => {
      addToCart(product.id);
      closeModal();
    };
  }

  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const overlay = document.getElementById('productModal');
  if (!overlay) return;
  overlay.classList.remove('active');
  document.body.style.overflow = '';
}


/* ==========================================================================
   NEW YEAR LIGHT SNOWFALL (GPU FRIENDLY OFFSCREEN SPRITE CANVAS)
   ========================================================================== */
function initNewYearSnow() {
  if (document.getElementById('nySnowCanvas')) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'nySnowCanvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9998;';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  // Tek seferlik yumuşak parlamalı kar tanesi sprite'ı (her karede shadowBlur hesaplamasını önler)
  const sprite = document.createElement('canvas');
  sprite.width = 16;
  sprite.height = 16;
  const sctx = sprite.getContext('2d');
  const grad = sctx.createRadialGradient(8, 8, 1, 8, 8, 7.5);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.55, 'rgba(224, 242, 254, 0.75)');
  grad.addColorStop(1, 'rgba(148, 197, 255, 0)');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 16, 16);

  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);
  let resizeTimer = null;

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }, 150);
  });

  const count = w < 768 ? 50 : 90;
  const flakes = Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    size: 5 + Math.random() * 7,
    vy: 0.7 + Math.random() * 1.15,
    vx: (Math.random() - 0.5) * 0.4,
    alpha: 0.48 + Math.random() * 0.44,
    phase: Math.random() * Math.PI * 2
  }));

  let rafId = null;
  let lastTime = 0;
  const frameInterval = 1000 / 36; // 36fps sabit akıcı kar, yüksek Hz ekranlarda GPU yormaz

  function tick(now) {
    if (document.hidden) {
      rafId = null;
      return;
    }
    if (now - lastTime >= frameInterval) {
      const dt = Math.min(2.5, (now - lastTime) / 28 || 1);
      lastTime = now;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += 0.02 * dt;
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(f.phase) * 0.35) * dt;

        if (f.y > h + 10) {
          f.y = -10;
          f.x = Math.random() * w;
        }
        if (f.x > w + 10) f.x = -10;
        else if (f.x < -10) f.x = w + 10;

        ctx.globalAlpha = f.alpha;
        ctx.drawImage(sprite, f.x, f.y, f.size, f.size);
      }
      ctx.globalAlpha = 1;
    }
    rafId = requestAnimationFrame(tick);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  });

  rafId = requestAnimationFrame(tick);
}

/* ==========================================================================
   NEW YEAR ICY MARQUEE BANNER (ALL STOREFRONT PAGES)
   ========================================================================== */
function initNewYearBanner() {
  if (document.querySelector('.ny-marquee-bar')) return;
  const target = document.querySelector('.sub-feature-strip') || document.querySelector('.main-header');
  if (!target) return;

  const item = QUOTE_ONLY_MODE
    ? `
      <span>YENİ YIL ÖZEL</span>
      <span>•</span>
      <span>ÜCRETSİZ FİTMENT DANIŞMANLIĞI &amp; HIZLI TEKLİF</span>
      <span>•</span>
      <span>TÜRKİYE GENELİ ÜCRETSİZ &amp; SİGORTALI KARGO</span>
      <span>•</span>
    `
    : `
      <span>YENİ YIL İNDİRİMLERİ</span>
      <span>•</span>
      <span>TÜM ÜRÜNLERDE SEPETTE %15 İNDİRİM</span>
      <span>•</span>
      <span>KOD: <span class="ny-marquee-code">YENIYIL15</span></span>
      <span>•</span>
      <span>BİTİŞ: 31 OCAK 2027, 23:59</span>
      <span>•</span>
    `;

  const bar = document.createElement('div');
  bar.className = 'ny-marquee-bar';
  bar.innerHTML = `<div class="ny-marquee-track">${item.repeat(6)}</div>`;
  target.insertAdjacentElement('afterend', bar);
}

/* ==========================================================================
   NEW YEAR FAIRY LIGHTS & HERO FESTIVE BADGE
   ========================================================================== */
function initNewYearDecorations() {
  const marquee = document.querySelector('.ny-marquee-bar');
  if (marquee && !document.querySelector('.ny-lights-garland')) {
    const garland = document.createElement('div');
    garland.className = 'ny-lights-garland';
    garland.setAttribute('aria-hidden', 'true');
    const bulbCount = window.innerWidth < 768 ? 18 : 36;
    let html = '';
    for (let i = 0; i < bulbCount; i++) {
      html += `<span class="ny-bulb c${(i % 4) + 1}"></span>`;
    }
    garland.innerHTML = html;
    marquee.insertAdjacentElement('afterend', garland);
  }

  const selectorCard = document.querySelector('.hero-selector-card');
  if (selectorCard && !selectorCard.querySelector('.ny-festive-corner')) {
    selectorCard.style.position = 'relative';
    const badge = document.createElement('div');
    badge.className = 'ny-festive-corner';
    badge.innerHTML = `<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/></svg><span>${QUOTE_ONLY_MODE ? 'YENİ YIL ÖZEL • ÜCRETSİZ FİTMENT' : 'YILBAŞI ÖZEL • %15 İNDİRİM'}</span>`;
    selectorCard.appendChild(badge);
  }
}

function initContactQuotePrefill() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const params = new URLSearchParams(window.location.search);
  const wheel = params.get('jant');
  if (!wheel) return;
  const textarea = form.querySelector('textarea');
  if (textarea && !textarea.value.trim()) {
    textarea.value = `${wheel} modeli için fiyat, stok ve fitment teklifi almak istiyorum.`;
  }
}
