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
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    setMenuOpen(!nav.classList.contains('open'));
  });

  nav.querySelectorAll('a:not(.nav-dd-trigger)').forEach((link) => {
    link.addEventListener('click', () => {
      if (mobMQ.matches) closeMobileMenu();
    });
  });

  document.addEventListener('click', (e) => {
    if (!mobMQ.matches || !nav.classList.contains('open') || !header) return;
    const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
    if (path.includes(header) || path.includes(btn)) return;
    if (e.target && e.target.isConnected && header.contains(e.target)) return;
    closeMobileMenu();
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

// Kaydırma sırasında hover hit-test ve repaint takılmalarını önle
{
  const rootEl = document.documentElement;
  let scrollTimer = 0;
  let scrolling = false;
  const clearScroll = () => {
    if (scrollTimer) {
      clearTimeout(scrollTimer);
      scrollTimer = 0;
    }
    if (scrolling) {
      scrolling = false;
      rootEl.classList.remove('is-scrolling');
    }
  };
  addEventListener('scroll', () => {
    if (!scrolling) {
      scrolling = true;
      rootEl.classList.add('is-scrolling');
    }
    if (scrollTimer) clearTimeout(scrollTimer);
    scrollTimer = setTimeout(clearScroll, 100);
  }, { passive: true });
  addEventListener('pointerdown', clearScroll, { passive: true });
  addEventListener('touchstart', clearScroll, { passive: true });
}
