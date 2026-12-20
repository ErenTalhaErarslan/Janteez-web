// JANTEEZ nav.js - Mobil menü aç/kapat
const btn = document.getElementById('mobileMenuBtn');
const nav = document.getElementById('siteNav');
if (btn && nav) {
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
}
