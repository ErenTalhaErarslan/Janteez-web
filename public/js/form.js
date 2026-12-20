// JANTEEZ form.js - Fitment talep ve iletişim formu doğrulaması
const WA = '905300000000';

for (const form of document.querySelectorAll('form[data-wa]')) {
  const out = form.querySelector('.j-form-err');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let first = null;
    for (const el of form.elements) {
      if (!el.name) continue;
      const ok = el.checkValidity();
      el.setAttribute('aria-invalid', String(!ok));
      if (!ok && !first) first = el;
    }
    if (first) {
      if (out) out.textContent = 'Lütfen zorunlu alanları doldurun.';
      first.focus();
      return;
    }
    if (out) out.textContent = '';
    const lines = [form.dataset.wa];
    for (const el of form.elements) {
      const v = el.name ? el.value.trim() : '';
      if (v) lines.push(`${el.dataset.l || el.name}: ${v}`);
    }
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  });
}
