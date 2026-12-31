// JANTEEZ home.js - Masaüstü hero video + görünürlük bazlı video/marquee duraklatma
const box = document.getElementById('heroVideoBox');
const marqueeTrack = document.querySelector('.brand-marquee-track');
const desktop = matchMedia('(min-width: 1024px)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = navigator.connection && navigator.connection.saveData;

let heroVideo = null;
let heroVisible = true;
let heroLoaded = false;

function syncHeroVideoPlayback() {
  if (!heroVideo) return;
  if (heroVisible && !document.hidden) {
    heroVideo.play().catch(() => {});
  } else {
    heroVideo.pause();
  }
}

if (box && desktop && !calm && !saveData) {
  addEventListener('load', () => {
    heroLoaded = true;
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
    heroVideo = v;
    if (heroVisible) {
      v.play().catch(() => { v.remove(); heroVideo = null; });
    }
  }, { once: true });
}

if ('IntersectionObserver' in window) {
  if (box && heroLoaded === false) {
    const heroWrap = box.closest('.hero-template-wrap') || box;
    const heroObs = new IntersectionObserver((entries) => {
      heroVisible = entries[0]?.isIntersecting ?? true;
      syncHeroVideoPlayback();
    }, { rootMargin: '120px 0px' });
    heroObs.observe(heroWrap);
  }

  if (marqueeTrack) {
    const strip = marqueeTrack.closest('.brand-marquee-strip') || marqueeTrack;
    const mqObs = new IntersectionObserver((entries) => {
      marqueeTrack.classList.toggle('is-offscreen', !(entries[0]?.isIntersecting ?? true));
    }, { rootMargin: '120px 0px' });
    mqObs.observe(strip);
  }
}

document.addEventListener('visibilitychange', () => {
  syncHeroVideoPlayback();
  if (marqueeTrack) marqueeTrack.classList.toggle('is-offscreen', document.hidden);
});