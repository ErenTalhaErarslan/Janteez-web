// JANTEEZ nav.js - Mobil menü ve açılır üst menü etkileşimi
const btn = document.getElementById('mobileMenuBtn');
const nav = document.getElementById('siteNav');
const header = document.querySelector('.main-header');
const dropdowns = [...document.querySelectorAll('.nav-dd')];
const mobMQ = window.matchMedia('(max-width: 860px)');

const ICO_MENU = "<svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><line x1='3' y1='6' x2='21' y2='6'/><line x1='3' y1='12' x2='21' y2='12'/><line x1='3' y1='18' x2='21' y2='18'/></svg>";
const ICO_CLOSE = "<svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/></svg>";

function resetAccordions() {
  dropdowns.forEach((dd) => {
    dd.classList.remove('mob-open');
    const t = dd.querySelector('.nav-dd-trigger');
    if (t) t.setAttribute('aria-expanded', 'false');
  });
}

function setMenuOpen(open) {
  if (!btn || !nav) return;
  nav.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', String(open));
  btn.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
  btn.innerHTML = open ? ICO_CLOSE : ICO_MENU;
  if (!open) resetAccordions();
}

function closeMobileMenu() {
  setMenuOpen(false);
}

if (btn && nav) {
  btn.addEventListener('click', () => {
    setMenuOpen(!nav.classList.contains('open'));
  });

  nav.querySelectorAll('a:not(.nav-dd-trigger)').forEach((link) => {
    link.addEventListener('click', () => {
      if (mobMQ.matches) closeMobileMenu();
    });
  });

  document.addEventListener('click', (e) => {
    if (mobMQ.matches && nav.classList.contains('open') && header && !header.contains(e.target)) {
      closeMobileMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobMQ.matches && nav.classList.contains('open')) {
      closeMobileMenu();
      btn.focus();
    }
  });

  const onMQChange = (e) => {
    if (!e.matches) closeMobileMenu();
  };
  if (mobMQ.addEventListener) mobMQ.addEventListener('change', onMQChange);
  else if (mobMQ.addListener) mobMQ.addListener(onMQChange);
}

dropdowns.forEach((dd) => {
  const trigger = dd.querySelector('.nav-dd-trigger');
  if (!trigger) return;
  const setExp = (v) => trigger.setAttribute('aria-expanded', String(v));

  trigger.addEventListener('click', (e) => {
    if (!mobMQ.matches) return;
    e.preventDefault();
    const willOpen = !dd.classList.contains('mob-open');
    dropdowns.forEach((other) => {
      if (other !== dd) {
        other.classList.remove('mob-open');
        const ot = other.querySelector('.nav-dd-trigger');
        if (ot) ot.setAttribute('aria-expanded', 'false');
      }
    });
    dd.classList.toggle('mob-open', willOpen);
    setExp(willOpen);
  });

  dd.addEventListener('mouseenter', () => { if (!mobMQ.matches) setExp(true); });
  dd.addEventListener('mouseleave', () => { if (!mobMQ.matches) setExp(false); });
  dd.addEventListener('focusin', () => { if (!mobMQ.matches) setExp(true); });
  dd.addEventListener('focusout', (e) => {
    if (!mobMQ.matches && !dd.contains(e.relatedTarget)) setExp(false);
  });
  dd.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !mobMQ.matches) {
      setExp(false);
      document.activeElement?.blur();
    }
  });
});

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
