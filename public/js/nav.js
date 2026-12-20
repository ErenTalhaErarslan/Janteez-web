// JANTEEZ nav.js - Mobil menü ve açılır üst menü etkileşimi
const btn = document.getElementById('mobileMenuBtn');
const nav = document.getElementById('siteNav');
if (btn && nav) {
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
}

const dropdowns = document.querySelectorAll('.nav-dd');
dropdowns.forEach((dd) => {
  const trigger = dd.querySelector('.nav-dd-trigger');
  if (!trigger) return;
  const setExp = (v) => trigger.setAttribute('aria-expanded', String(v));
  dd.addEventListener('mouseenter', () => setExp(true));
  dd.addEventListener('mouseleave', () => setExp(false));
  dd.addEventListener('focusin', () => setExp(true));
  dd.addEventListener('focusout', (e) => {
    if (!dd.contains(e.relatedTarget)) setExp(false);
  });
  dd.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setExp(false);
      document.activeElement?.blur();
    }
  });
});
