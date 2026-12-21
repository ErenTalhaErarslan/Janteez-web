// JANTEEZ home.js - Masaüstü hero arka plan videosu (mobilde 0 MB yük)
const box = document.getElementById('heroVideoBox');
const desktop = matchMedia('(min-width: 1024px)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = navigator.connection && navigator.connection.saveData;

if (box && desktop && !calm && !saveData) {
  addEventListener('load', () => {
    const v = document.createElement('video');
    v.className = 'hero-video-bg';
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.preload = 'none';
    v.poster = box.dataset.poster || '';
    v.setAttribute('aria-hidden', 'true');
    v.src = '/assets/video/hero-bg.mp4?v=20261221';
    box.prepend(v);
    v.play().catch(() => v.remove());
  });
}
