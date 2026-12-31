/**
 * JANTEEZ Admin Paneli (/admin/)
 * Giriş doğrulama, ürün ekleme/silme/güncelleme, fiyat & stok yönetimi
 */

const ADMIN_TOKEN_KEY = 'janteez_admin_token';
const TECH_SLUG_MAP = {
  forged: 'forged-jantlar',
  flow: 'flow-forming-jantlar',
  cast: 'dokum-jantlar'
};

let adminProducts = [];
let currentModalImages = [];
let isUploadingImages = false;
let toastTimer = null;

function showAdminToast(msg, isError = false) {
  const el = document.getElementById('adminToast');
  if (!el) return;
  el.textContent = msg;
  el.className = `admin-toast show${isError ? ' error' : ''}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
  }, 3500);
}

function setUploadStatus(msg, type = '') {
  const el = document.getElementById('imageUploadStatus');
  if (!el) return;
  el.textContent = msg || '';
  el.className = `admin-upload-status${type ? ' ' + type : ''}`;
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Dosya okunamadı.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Geçersiz görsel dosyası.'));
      img.onload = () => {
        const maxDim = 1200;
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);

        let contentType = 'image/webp';
        let dataUrl = canvas.toDataURL('image/webp', 0.86);
        if (!dataUrl.startsWith('data:image/webp')) {
          contentType = 'image/jpeg';
          dataUrl = canvas.toDataURL('image/jpeg', 0.86);
        }
        const commaIdx = dataUrl.indexOf(',');
        resolve({
          contentType,
          base64: commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function renderModalImagePreviews() {
  const listEl = document.getElementById('imagePreviewList');
  if (!listEl) return;

  if (currentModalImages.length === 0) {
    listEl.innerHTML = '';
    return;
  }

  listEl.innerHTML = currentModalImages.map((src, idx) => `
    <div class="admin-upload-thumb">
      <button type="button" class="admin-thumb-remove" title="Görseli kaldır" onclick="removeModalImage(${idx})">&times;</button>
      <img src="${src}" alt="Jant görseli ${idx + 1}">
      ${idx === 0
        ? '<span class="admin-cover-badge">Kapak</span>'
        : `<button type="button" class="admin-cover-btn" onclick="setCoverModalImage(${idx})">Kapak Yap</button>`}
    </div>
  `).join('');
}

window.removeModalImage = (idx) => {
  currentModalImages.splice(idx, 1);
  renderModalImagePreviews();
};

window.setCoverModalImage = (idx) => {
  if (idx <= 0 || idx >= currentModalImages.length) return;
  const [chosen] = currentModalImages.splice(idx, 1);
  currentModalImages.unshift(chosen);
  renderModalImagePreviews();
};

async function uploadSelectedFiles(fileList) {
  const files = Array.from(fileList || []).filter(f => f && f.type && f.type.startsWith('image/'));
  const fileInput = document.getElementById('fImageFiles');
  const dropzone = document.getElementById('imageUploadDropzone');

  if (files.length === 0) {
    if (fileInput) fileInput.value = '';
    setUploadStatus('Lütfen geçerli bir görsel dosyası seçin (PNG, JPG veya WebP).', 'error');
    return;
  }

  if (dropzone) dropzone.classList.remove('error');
  isUploadingImages = true;
  let uploadedCount = 0;

  try {
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setUploadStatus(`${i + 1}/${files.length} fotoğraf optimize edilip yükleniyor...`);
      const { contentType, base64 } = await compressImageFile(file);
      const res = await apiRequest('/api/images', {
        method: 'POST',
        body: JSON.stringify({
          filename: file.name,
          contentType,
          data: base64
        })
      });
      if (res && res.url) {
        currentModalImages.push(res.url);
        uploadedCount++;
        renderModalImagePreviews();
      }
    }
    setUploadStatus(`${uploadedCount} fotoğraf veritabanına yüklendi.`, 'success');
    showAdminToast(`${uploadedCount} fotoğraf yüklendi.`);
  } catch (err) {
    setUploadStatus('Fotoğraf yüklenemedi: ' + err.message, 'error');
    showAdminToast('Fotoğraf yüklenemedi: ' + err.message, true);
  } finally {
    isUploadingImages = false;
    if (fileInput) fileInput.value = '';
  }
}

function getAdminToken() {
  return sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
}

function setAdminToken(token) {
  if (token) sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
  else sessionStorage.removeItem(ADMIN_TOKEN_KEY);
}

async function apiRequest(url, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getAdminToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    setAdminToken('');
  }
  if (!res.ok) {
    throw new Error(data.error || `İstek başarısız (${res.status})`);
  }
  return data;
}

document.addEventListener('DOMContentLoaded', () => {
  initAdminAuth();
});

async function initAdminAuth() {
  const loginSection = document.getElementById('adminLoginSection');
  const dashboardSection = document.getElementById('adminDashboardSection');
  const loginForm = document.getElementById('adminLoginForm');
  const errorMsg = document.getElementById('loginErrorMsg');
  const logoutBtn = document.getElementById('btnAdminLogout');

  const existingToken = getAdminToken();
  if (existingToken) {
    try {
      await apiRequest('/api/auth', { method: 'GET' });
      loginSection.style.display = 'none';
      dashboardSection.style.display = 'block';
      await initDashboard();
    } catch {
      setAdminToken('');
    }
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const user = document.getElementById('loginUsername').value.trim();
      const pass = document.getElementById('loginPassword').value;

      try {
        const res = await apiRequest('/api/auth', {
          method: 'POST',
          body: JSON.stringify({ username: user, password: pass })
        });
        setAdminToken(res.token);
        errorMsg.style.display = 'none';
        loginSection.style.display = 'none';
        dashboardSection.style.display = 'block';
        await initDashboard();
      } catch (err) {
        errorMsg.textContent = err.message || 'Kullanıcı adı veya şifre hatalı!';
        errorMsg.style.display = 'block';
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      setAdminToken('');
      window.location.reload();
    });
  }
}

async function loadAdminProducts() {
  try {
    const data = await apiRequest('/api/products', { method: 'GET' });
    if (Array.isArray(data.products) && data.products.length > 0) {
      syncLocalCache(data.products);
      return data.products;
    }
    // Veritabanı boşsa varsayılan 27 ürünü otomatik yükle (seed)
    const seeded = await apiRequest('/api/products', {
      method: 'POST',
      body: JSON.stringify({ action: 'seed', products: DEFAULT_WHEEL_PRODUCTS })
    });
    const list = seeded.products || DEFAULT_WHEEL_PRODUCTS.map(p => ({ ...p }));
    syncLocalCache(list);
    return list;
  } catch (err) {
    alert('MongoDB ürünleri yüklenemedi: ' + err.message);
    return DEFAULT_WHEEL_PRODUCTS.map(p => ({ ...p }));
  }
}

function syncLocalCache(list) {
  try {
    localStorage.setItem(JANTEEZ_STORAGE_KEY, JSON.stringify(list));
  } catch (e) {}
}

function formatPriceTR(num) {
  return '₺' + Number(num || 0).toLocaleString('tr-TR');
}

async function initDashboard() {
  adminProducts = await loadAdminProducts();

  const searchInput = document.getElementById('adminSearchInput');
  const catFilter = document.getElementById('adminCategoryFilter');
  const stockFilter = document.getElementById('adminStockFilter');

  searchInput.addEventListener('input', renderAdminTable);
  catFilter.addEventListener('change', renderAdminTable);
  stockFilter.addEventListener('change', renderAdminTable);

  document.getElementById('btnAddNewProduct').addEventListener('click', () => openProductModal(null));
  document.getElementById('btnCloseFormModal').addEventListener('click', closeProductModal);
  document.getElementById('btnCancelFormModal').addEventListener('click', closeProductModal);
  document.getElementById('btnResetCatalog').addEventListener('click', handleResetCatalog);
  document.getElementById('btnExportDataJs').addEventListener('click', handleExportDataJs);
  document.getElementById('adminProductForm').addEventListener('submit', handleSaveProductForm);

  // Fotoğraf yükleme (Dosya Seç + sürükle-bırak)
  const btnPickImages = document.getElementById('btnPickImages');
  const fileInput = document.getElementById('fImageFiles');
  const dropzone = document.getElementById('imageUploadDropzone');

  if (btnPickImages && fileInput) {
    btnPickImages.addEventListener('click', () => {
      if (!isUploadingImages) fileInput.click();
    });
    fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length > 0) {
        uploadSelectedFiles(e.target.files);
      }
    });
  }

  if (dropzone) {
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('dragover');
    });
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (!isUploadingImages && e.dataTransfer && e.dataTransfer.files.length > 0) {
        uploadSelectedFiles(e.dataTransfer.files);
      }
    });
  }

  // Marka, model veya üretim teknolojisi yazıldıkça yeni ürün için kanonik URL otomatik önerilsin
  const fBrand = document.getElementById('fBrand');
  const fName = document.getElementById('fName');
  const fTech = document.getElementById('fTech');
  const fUrl = document.getElementById('fUrl');
  const autoSlugUrl = () => {
    if (document.getElementById('editOriginalId').value) return;
    const b = slugify(fBrand.value);
    const n = slugify(fName.value);
    const techSlug = TECH_SLUG_MAP[fTech ? fTech.value : 'cast'] || 'dokum-jantlar';
    if (b && n) fUrl.value = `/kategori/${techSlug}/${b}/${n}/`;
  };
  fBrand.addEventListener('input', autoSlugUrl);
  fName.addEventListener('input', autoSlugUrl);
  if (fTech) fTech.addEventListener('change', autoSlugUrl);

  updateStats();
  renderAdminTable();
}

function slugify(str) {
  return (str || '')
    .toLowerCase()
    .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
    .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function updateStats() {
  const total = adminProducts.length;
  const inStock = adminProducts.filter(p => (p.stockStatus || 'instock') === 'instock').length;
  const lowStock = adminProducts.filter(p => p.stockStatus === 'lowstock').length;
  const outStock = adminProducts.filter(p => p.stockStatus === 'outofstock').length;

  document.getElementById('statTotal').textContent = total;
  document.getElementById('statInStock').textContent = inStock;
  document.getElementById('statLowStock').textContent = lowStock;
  document.getElementById('statOutStock').textContent = outStock;
}

function renderAdminTable() {
  const tbody = document.getElementById('adminProductsTbody');
  const query = document.getElementById('adminSearchInput').value.trim().toLowerCase();
  const cat = document.getElementById('adminCategoryFilter').value;
  const stock = document.getElementById('adminStockFilter').value;

  const filtered = adminProducts.filter(p => {
    const matchQ = !query || p.brand.toLowerCase().includes(query) || p.name.toLowerCase().includes(query);
    const matchCat = cat === 'all' || p.category === cat;
    const st = p.stockStatus || 'instock';
    const matchStock = stock === 'all' || st === stock;
    return matchQ && matchCat && matchStock;
  });

  document.getElementById('adminResultCount').textContent = `${filtered.length} ürün`;

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 40px; color: #94A3B8;">
          Filtreye uygun ürün bulunamadı.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(p => {
    const st = p.stockStatus || 'instock';
    const count = typeof p.stockCount === 'number' ? p.stockCount : 8;
    return `
      <tr>
        <td>
          <div class="admin-prod-cell">
            <img src="${p.image}" alt="${p.brand} ${p.name}" class="admin-prod-thumb">
            <div>
              <div style="font-size: 0.72rem; color: var(--primary-accent); font-weight: 800;">${p.brand}</div>
              <div style="font-weight: 700; color: #FFFFFF;">${p.name}</div>
              <div style="font-size: 0.72rem;"><a href="${p.canonicalUrl || p.url || '#'}" target="_blank" style="color: #64748B; text-decoration: underline;">${p.canonicalUrl || p.url || ''}</a></div>
            </div>
          </div>
        </td>
        <td>
          <span style="text-transform: uppercase; font-size: 0.74rem; font-weight: 700; color: #CBD5E1;">
            ${p.categoryLabel || p.category}
          </span>
        </td>
        <td>
          <input type="number" class="admin-inline-input" style="width: 110px;" value="${p.price}" min="0" step="100"
            onchange="quickUpdatePrice('${p.id}', this.value)">
        </td>
        <td>
          <select class="admin-stock-select ${st}" onchange="quickUpdateStockStatus('${p.id}', this.value, this)">
            <option value="instock" ${st === 'instock' ? 'selected' : ''}>Stokta</option>
            <option value="lowstock" ${st === 'lowstock' ? 'selected' : ''}>Son Adetler</option>
            <option value="outofstock" ${st === 'outofstock' ? 'selected' : ''}>Tükendi</option>
          </select>
        </td>
        <td>
          <input type="number" class="admin-inline-input" style="width: 68px;" value="${count}" min="0"
            onchange="quickUpdateStockCount('${p.id}', this.value)">
        </td>
        <td style="font-size: 0.78rem; color: #94A3B8;">
          <div>${p.specs?.diameter || '-'}</div>
          <div>${p.specs?.pcd || '-'}</div>
        </td>
        <td>
          <div style="display: flex; gap: 6px;">
            <button type="button" class="btn-admin-secondary" style="padding: 6px 10px; font-size: 0.75rem;" onclick="openProductModal('${p.id}')"><svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg> Düzenle</button>
            <button type="button" class="btn-admin-danger" style="padding: 6px 10px; font-size: 0.75rem;" onclick="deleteProduct('${p.id}')"><svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg> Sil</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

window.quickUpdatePrice = async (id, newVal) => {
  const p = adminProducts.find(x => x.id === id);
  if (!p) return;
  const num = Math.max(0, Number(newVal) || 0);
  p.price = num;
  p.priceFormatted = formatPriceTR(num);
  syncLocalCache(adminProducts);
  try {
    await apiRequest('/api/products', {
      method: 'PUT',
      body: JSON.stringify({ id, price: p.price, priceFormatted: p.priceFormatted })
    });
  } catch (err) {
    alert('Fiyat güncellenemedi: ' + err.message);
  }
};

window.quickUpdateStockStatus = async (id, status, selectEl) => {
  const p = adminProducts.find(x => x.id === id);
  if (!p) return;
  p.stockStatus = status;
  if (status === 'outofstock') p.stockCount = 0;
  if (status === 'instock' && (!p.stockCount || p.stockCount === 0)) p.stockCount = 8;
  selectEl.className = `admin-stock-select ${status}`;
  syncLocalCache(adminProducts);
  updateStats();
  renderAdminTable();
  try {
    await apiRequest('/api/products', {
      method: 'PUT',
      body: JSON.stringify({ id, stockStatus: p.stockStatus, stockCount: p.stockCount })
    });
  } catch (err) {
    alert('Stok durumu güncellenemedi: ' + err.message);
  }
};

window.quickUpdateStockCount = async (id, countVal) => {
  const p = adminProducts.find(x => x.id === id);
  if (!p) return;
  const num = Math.max(0, parseInt(countVal, 10) || 0);
  p.stockCount = num;
  if (num === 0) p.stockStatus = 'outofstock';
  else if (num <= 3) p.stockStatus = 'lowstock';
  else p.stockStatus = 'instock';
  syncLocalCache(adminProducts);
  updateStats();
  renderAdminTable();
  try {
    await apiRequest('/api/products', {
      method: 'PUT',
      body: JSON.stringify({ id, stockStatus: p.stockStatus, stockCount: p.stockCount })
    });
  } catch (err) {
    alert('Stok adedi güncellenemedi: ' + err.message);
  }
};

window.deleteProduct = async (id) => {
  const p = adminProducts.find(x => x.id === id);
  if (!p) return;
  if (!confirm(`"${p.brand} ${p.name}" ürününü silmek istediğinize emin misiniz?`)) return;
  try {
    await apiRequest(`/api/products?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    adminProducts = adminProducts.filter(x => x.id !== id);
    syncLocalCache(adminProducts);
    updateStats();
    renderAdminTable();
  } catch (err) {
    alert('Ürün silinemedi: ' + err.message);
  }
};

window.openProductModal = (id) => {
  const modal = document.getElementById('productFormModal');
  const titleEl = document.getElementById('productFormTitle');
  const form = document.getElementById('adminProductForm');
  form.reset();

  const dropzone = document.getElementById('imageUploadDropzone');
  if (dropzone) dropzone.classList.remove('error');
  setUploadStatus('');

  if (id) {
    const p = adminProducts.find(x => x.id === id);
    if (!p) return;
    titleEl.textContent = `ÜRÜN DÜZENLE: ${p.brand} ${p.name}`;
    document.getElementById('editOriginalId').value = p.id;
    document.getElementById('fBrand').value = p.brand || '';
    document.getElementById('fName').value = p.name || '';
    const fTechEl = document.getElementById('fTech');
    if (fTechEl) fTechEl.value = p.tech || 'cast';
    document.getElementById('fCategory').value = p.category || 'performans';
    document.getElementById('fPrice').value = p.price || 0;
    document.getElementById('fStockStatus').value = p.stockStatus || 'instock';
    document.getElementById('fStockCount').value = typeof p.stockCount === 'number' ? p.stockCount : 8;
    document.getElementById('fUrl').value = p.canonicalUrl || p.url || '';
    document.getElementById('fBadge').value = p.badge || '';
    document.getElementById('fRating').value = p.rating || 4.8;
    currentModalImages = p.images && p.images.length ? [...p.images] : (p.image ? [p.image] : []);
    document.getElementById('fDescription').value = p.description || '';
    document.getElementById('fMarketTitle').value = p.marketPowerTitle || '';
    document.getElementById('fMarketDesc').value = p.marketPowerDesc || '';
    document.getElementById('fDiameter').value = p.specs?.diameter || '';
    document.getElementById('fWidth').value = p.specs?.width || '';
    document.getElementById('fPcd').value = p.specs?.pcd || '';
    document.getElementById('fEt').value = p.specs?.et || '';
    document.getElementById('fMaterial').value = p.specs?.material || '';
    document.getElementById('fWeight').value = p.specs?.weight || '';
    document.getElementById('fFinish').value = p.specs?.finish || '';
    document.getElementById('fOrigin').value = p.specs?.origin || '';
    document.getElementById('fFeatures').value = (p.features || []).join('\n');
    document.getElementById('fCompat').value = (p.specs?.compatibility || []).join(', ');
  } else {
    titleEl.textContent = 'YENİ JANT EKLE';
    document.getElementById('editOriginalId').value = '';
    const fTechEl = document.getElementById('fTech');
    if (fTechEl) fTechEl.value = 'flow';
    document.getElementById('fStockStatus').value = 'instock';
    document.getElementById('fStockCount').value = 8;
    document.getElementById('fRating').value = 4.9;
    currentModalImages = [];
  }

  renderModalImagePreviews();
  modal.classList.add('open');
};

function closeProductModal() {
  document.getElementById('productFormModal').classList.remove('open');
}

async function handleSaveProductForm(e) {
  e.preventDefault();

  if (isUploadingImages) {
    alert('Fotoğraflar yükleniyor, lütfen birkaç saniye bekleyin.');
    return;
  }

  if (currentModalImages.length === 0) {
    const dropzone = document.getElementById('imageUploadDropzone');
    if (dropzone) dropzone.classList.add('error');
    setUploadStatus('Lütfen "Dosya Seç" butonuyla en az 1 jant fotoğrafı yükleyin.', 'error');
    return;
  }

  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Kaydediliyor...';
  }

  const originalId = document.getElementById('editOriginalId').value;
  const brand = document.getElementById('fBrand').value.trim().toUpperCase();
  const name = document.getElementById('fName').value.trim();
  const tech = document.getElementById('fTech') ? document.getElementById('fTech').value : 'cast';
  const techSlug = TECH_SLUG_MAP[tech] || 'dokum-jantlar';
  const category = document.getElementById('fCategory').value;
  const categoryMap = { performans: 'Performans', premium: 'Premium', konfor: 'Konfor' };
  const price = Math.max(0, Number(document.getElementById('fPrice').value) || 0);
  const stockStatus = document.getElementById('fStockStatus').value;
  const stockCount = Math.max(0, parseInt(document.getElementById('fStockCount').value, 10) || 0);
  let url = document.getElementById('fUrl').value.trim();
  if (url && !url.startsWith('/')) url = '/' + url;
  if (url && !url.endsWith('/')) url = url + '/';
  const canonicalUrl = url && url.startsWith('/kategori/')
    ? url
    : `/kategori/${techSlug}/${slugify(brand)}/${slugify(name)}/`;

  const images = [...currentModalImages];

  const features = document.getElementById('fFeatures').value
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean);

  const compatibility = document.getElementById('fCompat').value
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  const productObj = {
    id: originalId || `${slugify(brand)}-${slugify(name)}-${Date.now().toString().slice(-4)}`,
    url: url || canonicalUrl,
    canonicalUrl,
    tech,
    name,
    brand,
    category,
    categoryLabel: categoryMap[category] || 'Performans',
    badge: document.getElementById('fBadge').value.trim() || 'Yeni Sezon',
    marketPowerTitle: document.getElementById('fMarketTitle').value.trim(),
    marketPowerDesc: document.getElementById('fMarketDesc').value.trim(),
    image: images[0],
    images,
    price,
    priceFormatted: formatPriceTR(price),
    stockStatus: stockCount === 0 ? 'outofstock' : stockStatus,
    stockCount,
    rating: Number(document.getElementById('fRating').value) || 4.8,
    description: document.getElementById('fDescription').value.trim(),
    features: features.length ? features : ['TÜV Onaylı', 'TPMS Sensör Uyumlu'],
    specs: {
      diameter: document.getElementById('fDiameter').value.trim() || '18" - 19"',
      width: document.getElementById('fWidth').value.trim() || '8.0J - 9.5J',
      pcd: document.getElementById('fPcd').value.trim() || '5x112',
      et: document.getElementById('fEt').value.trim() || 'ET35 - ET45',
      material: document.getElementById('fMaterial').value.trim() || 'Hafif Alaşım',
      weight: document.getElementById('fWeight').value.trim() || '9.8 kg',
      finish: document.getElementById('fFinish').value.trim() || 'Gloss Black',
      origin: document.getElementById('fOrigin').value.trim() || 'Avrupa',
      compatibility: compatibility.length ? compatibility : ['BMW', 'Mercedes', 'VW']
    }
  };

  try {
    if (originalId) {
      const res = await apiRequest('/api/products', {
        method: 'PUT',
        body: JSON.stringify(productObj)
      });
      const saved = (res && res.product) || productObj;
      const idx = adminProducts.findIndex(x => x.id === originalId);
      if (idx !== -1) adminProducts[idx] = saved;
      showAdminToast(`${saved.brand} ${saved.name} güncellendi.`);
    } else {
      const res = await apiRequest('/api/products', {
        method: 'POST',
        body: JSON.stringify({ product: productObj })
      });
      const saved = (res && res.product) || productObj;
      adminProducts.unshift(saved);
      showAdminToast(`${saved.brand} ${saved.name} veritabanına eklendi.`);
    }

    syncLocalCache(adminProducts);
    updateStats();
    renderAdminTable();
    closeProductModal();
  } catch (err) {
    alert('Ürün kaydedilemedi: ' + err.message);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHtml;
    }
  }
}

async function handleResetCatalog() {
  if (!confirm(`Tüm değişiklikler silinip varsayılan ${DEFAULT_WHEEL_PRODUCTS.length} ürünlük kataloğa dönülecek. Onaylıyor musunuz?`)) return;
  try {
    const res = await apiRequest('/api/products', {
      method: 'POST',
      body: JSON.stringify({ action: 'seed', products: DEFAULT_WHEEL_PRODUCTS })
    });
    adminProducts = res.products || DEFAULT_WHEEL_PRODUCTS.map(p => ({ ...p }));
    syncLocalCache(adminProducts);
    updateStats();
    renderAdminTable();
  } catch (err) {
    alert('Katalog sıfırlanamadı: ' + err.message);
  }
}

function handleExportDataJs() {
  const fileContent = `/**
 * Janteez - Güncel Jant Kataloğu Veri Tabanı (${adminProducts.length} Model)
 * Admin Panelinden Dışa Aktarıldı
 */

const TURKEY_VEHICLE_MAP = ${JSON.stringify(TURKEY_VEHICLE_MAP, null, 2)};

const DEFAULT_WHEEL_PRODUCTS = ${JSON.stringify(adminProducts, null, 2)};

const JANTEEZ_STORAGE_KEY = 'janteez_products_v1';
let WHEEL_PRODUCTS = (() => {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(JANTEEZ_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    }
  } catch (e) {}
  return DEFAULT_WHEEL_PRODUCTS.map(p => ({ ...p }));
})();
`;

  const blob = new Blob([fileContent], { type: 'application/javascript;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'data.js';
  a.click();
  URL.revokeObjectURL(a.href);
}
