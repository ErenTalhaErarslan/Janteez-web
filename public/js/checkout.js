/**
 * JANTEEZ - Ödeme & Sipariş Tamamlama Scripti
 */

let checkoutCart = [];
try {
  checkoutCart = JSON.parse(localStorage.getItem('janteez_cart') || '[]');
} catch (e) {
  checkoutCart = [];
}

let discountRate = 0;
let paymentMethod = 'creditcard';

document.addEventListener('DOMContentLoaded', async () => {
  if (window.JANTEEZ_PRODUCTS_READY) {
    await window.JANTEEZ_PRODUCTS_READY;
  }
  initCheckoutCart();
  initPaymentTabs();
  initCreditCardMirror();
});

/* ==========================================================================
   SEPET YÜKLEME & HESAPLAMA
   ========================================================================== */
function initCheckoutCart() {
  const container = document.getElementById('checkoutCartItems');
  if (!container) return;

  // Eğer sepet boşsa kullanıcıya bildirim ve örnek ürün
  if (checkoutCart.length === 0) {
    if (typeof WHEEL_PRODUCTS !== 'undefined' && WHEEL_PRODUCTS.length > 0) {
      // Örnek olarak ilk jantı ekleyelim ki sayfa boş kalmasın
      checkoutCart = [{
        id: WHEEL_PRODUCTS[0].id,
        name: WHEEL_PRODUCTS[0].name,
        brand: WHEEL_PRODUCTS[0].brand,
        price: WHEEL_PRODUCTS[0].price,
        priceFormatted: WHEEL_PRODUCTS[0].priceFormatted,
        image: WHEEL_PRODUCTS[0].image,
        quantity: 1
      }];
    }
  }

  renderCheckoutSummary();
}

function renderCheckoutSummary() {
  const container = document.getElementById('checkoutCartItems');
  const subtotalEl = document.getElementById('summarySubtotal');
  const discountEl = document.getElementById('summaryDiscount');
  const totalEl = document.getElementById('summaryTotal');

  if (!container) return;

  let subtotal = 0;
  container.innerHTML = checkoutCart.map(item => {
    const itemTotal = item.price * (item.quantity || 1);
    subtotal += itemTotal;
    return `
      <div class="summary-item-row">
        <img src="${item.image}" alt="${item.brand} ${item.name}" class="summary-item-img">
        <div class="summary-item-details">
          <div class="summary-item-brand">${item.brand}</div>
          <div class="summary-item-name">${item.name} (${item.quantity || 1} Takım)</div>
          <div class="summary-item-price">₺${itemTotal.toLocaleString('tr-TR')}</div>
        </div>
      </div>
    `;
  }).join('');

  const discountAmount = subtotal * discountRate;
  const grandTotal = subtotal - discountAmount;

  if (subtotalEl) subtotalEl.textContent = `₺${subtotal.toLocaleString('tr-TR')}`;
  if (discountEl) discountEl.textContent = discountAmount > 0 ? `-₺${discountAmount.toLocaleString('tr-TR')}` : '₺0';
  if (totalEl) totalEl.textContent = `₺${grandTotal.toLocaleString('tr-TR')}`;

  // Taksit Tablosunu güncelle
  updateInstallmentTable(grandTotal);
}

function updateInstallmentTable(amount) {
  const p1 = document.getElementById('instPrice1');
  const p3 = document.getElementById('instPrice3');
  const p6 = document.getElementById('instPrice6');
  const p12 = document.getElementById('instPrice12');

  if (p1) p1.textContent = `₺${amount.toLocaleString('tr-TR')}`;
  if (p3) p3.textContent = `₺${Math.round(amount / 3).toLocaleString('tr-TR')} x 3`;
  if (p6) p6.textContent = `₺${Math.round(amount / 6).toLocaleString('tr-TR')} x 6`;
  if (p12) {
    const totalWithVade = amount * 1.045;
    p12.textContent = `₺${Math.round(totalWithVade / 12).toLocaleString('tr-TR')} x 12`;
  }
}

/* ==========================================================================
   ÖDEME SEÇENEKLERİ TAB GEÇİŞLERİ
   ========================================================================== */
function initPaymentTabs() {
  const tabs = document.querySelectorAll('.payment-tab-btn');
  const panes = document.querySelectorAll('.payment-pane');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      panes.forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      const targetId = tab.dataset.target;
      const targetPane = document.getElementById(targetId);
      if (targetPane) targetPane.classList.add('active');

      if (targetId === 'paneHavale') {
        discountRate = 0.05; // %5 havale indirimi
        paymentMethod = 'havale';
      } else if (targetId === 'paneAtolye') {
        discountRate = 0;
        paymentMethod = 'atolye';
      } else {
        discountRate = 0;
        paymentMethod = 'creditcard';
      }
      renderCheckoutSummary();
    });
  });
}

/* ==========================================================================
   KREDİ KARTI CANLI ÖNİZLEME
   ========================================================================== */
function initCreditCardMirror() {
  const numInput = document.getElementById('cardNumber');
  const holderInput = document.getElementById('cardHolder');
  const expiryInput = document.getElementById('cardExpiry');

  const numPrev = document.getElementById('prevCardNumber');
  const holderPrev = document.getElementById('prevCardHolder');
  const expiryPrev = document.getElementById('prevCardExpiry');

  if (numInput && numPrev) {
    numInput.addEventListener('input', (e) => {
      let val = e.target.value.replace(/\D/g, '');
      val = val.substring(0, 16);
      val = val.replace(/(.{4})/g, '$1 ').trim();
      e.target.value = val;
      numPrev.textContent = val || '•••• •••• •••• ••••';
    });
  }

  if (holderInput && holderPrev) {
    holderInput.addEventListener('input', (e) => {
      holderPrev.textContent = e.target.value.toUpperCase() || 'AD SOYAD';
    });
  }

  if (expiryInput && expiryPrev) {
    expiryInput.addEventListener('input', (e) => {
      let val = e.target.value.replace(/\D/g, '');
      if (val.length >= 2) {
        val = val.substring(0, 2) + '/' + val.substring(2, 4);
      }
      e.target.value = val;
      expiryPrev.textContent = val || 'AA/YY';
    });
  }
}

/* ==========================================================================
   KUPON KODU UYGULAMA
   ========================================================================== */
function applyCoupon() {
  const input = document.getElementById('couponCodeInput');
  const notice = document.getElementById('couponNotice');
  if (!input || !notice) return;

  const code = input.value.trim().toUpperCase();
  if (code === 'JANTEEZ10' || code === 'JANTEEZ2026') {
    discountRate = 0.10;
    notice.style.display = 'block';
    notice.style.color = '#16A34A';
    notice.innerHTML = '<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> Tebrikler! %10 Janteez kupon indirimi uygulandı.';
  } else if (code === 'VIPFITMENT' || code === 'YENIYIL15') {
    discountRate = 0.15;
    notice.style.display = 'block';
    notice.style.color = '#16A34A';
    notice.innerHTML = code === 'YENIYIL15'
      ? '<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> Yeni Yıl İndirimi! Sepette %15 indirim uygulandı.'
      : '<svg class="j-icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> %15 VIP Fitment indirimi uygulandı.';
  } else {
    notice.style.display = 'block';
    notice.style.color = '#EF4444';
    notice.textContent = 'Geçersiz veya süresi dolmuş kupon kodu.';
  }

  renderCheckoutSummary();
}

/* ==========================================================================
   SİPARİŞİ TAMAMLAMA & ONAY
   ========================================================================== */
function completeOrder() {
  const brand = document.getElementById('carBrand').value;
  const model = document.getElementById('carModel').value;
  const name = document.getElementById('custName').value;
  const phone = document.getElementById('custPhone').value;
  const contract = document.getElementById('contractAgree').checked;

  if (!brand || !model) {
    alert('Lütfen kusursuz fitment kontrolü için araç marka ve modelinizi giriniz.');
    document.getElementById('carBrand').focus();
    return;
  }

  if (!name || !phone) {
    alert('Lütfen teslimat ve iletişim bilgilerinizi doldurunuz.');
    document.getElementById('custName').focus();
    return;
  }

  if (!contract) {
    alert('Lütfen mesafeli satış sözleşmesini ve fitment şartlarını onaylayınız.');
    return;
  }

  // Rastgele Sipariş Kodu Üret
  const randomCode = 'JNT-' + new Date().getFullYear() + '-' + Math.floor(10000 + Math.random() * 90000);
  
  // Ekrana yansıt
  document.getElementById('successOrderCode').textContent = randomCode;
  document.getElementById('successCarInfo').textContent = `${brand} ${model}`;

  // Ekranları değiştir
  document.getElementById('checkoutMainSection').style.display = 'none';
  document.getElementById('orderSuccessScreen').style.display = 'block';

  // Sepeti temizle
  try {
    localStorage.removeItem('janteez_cart');
  } catch (e) {}

  window.scrollTo({ top: 100, behavior: 'smooth' });
}
