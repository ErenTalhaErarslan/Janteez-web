// JANTEEZ seo-toggle.js - Kategori SEO metin açılır/kapanır paneli
document.querySelectorAll('.cat-seo-toggle').forEach((toggle) => {
  const panel = toggle.closest('.cat-seo-panel');
  const more = panel?.querySelector('.cat-seo-more');
  const label = toggle.querySelector('span');
  if (!panel || !more) return;
  toggle.addEventListener('click', () => {
    const open = panel.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    more.setAttribute('aria-hidden', String(!open));
    if (label) {
      label.textContent = open
        ? (toggle.dataset.less || 'Daha az göster')
        : (toggle.dataset.more || 'Daha fazlasını oku...');
    }
  });
});
