// JANTEEZ recolor.js - Lazy yüklenen Canvas tabanlı jant renk geçiş motoru
const sourceImgCache = new Map();
const recolorUrlCache = new Map();

function clamp255(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

function loadSourceImage(src) {
  if (sourceImgCache.has(src)) return sourceImgCache.get(src);
  const p = new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
  sourceImgCache.set(src, p);
  return p;
}

export function finishProfile(name, base, tone) {
  if (!name || name === base) return null;
  const n = name.toLowerCase();
  const t = tone || 'mid';

  if (/red lettering/.test(n)) {
    if (t === 'dark') return { mul: 0.95, contrast: 1.06, sat: 1.0, pow: 1.0, tint: null, mix: 0 };
    return { mul: 0.48, contrast: 1.24, sat: 0.12, pow: 1.15, tint: [22, 24, 28], mix: 0.12 };
  }
  if (/copper/.test(n)) {
    if (t === 'dark') return { mul: 1.55, contrast: 0.94, sat: 0.15, pow: 0.85, tint: [184, 108, 62], mix: 0.56 };
    if (t === 'mid') return { mul: 0.96, contrast: 1.08, sat: 0.15, pow: 1.0, tint: [176, 98, 52], mix: 0.55 };
    return { mul: 0.84, contrast: 1.08, sat: 0.15, pow: 1.05, tint: [172, 95, 50], mix: 0.55 };
  }
  if (/bronze/.test(n)) {
    if (t === 'dark') return { mul: 1.32, contrast: 0.98, sat: 0.15, pow: 0.88, tint: [148, 118, 82], mix: 0.48 };
    if (t === 'mid') return { mul: 0.86, contrast: 1.08, sat: 0.15, pow: 1.05, tint: [138, 108, 74], mix: 0.46 };
    return { mul: 0.78, contrast: 1.10, sat: 0.15, pow: 1.08, tint: [134, 104, 70], mix: 0.46 };
  }
  if (/machined|diamond.*black|black.*diamond/.test(n)) {
    if (t === 'dark') return { mul: 1.28, contrast: 1.22, sat: 0.12, pow: 0.92, tint: null, mix: 0 };
    if (t === 'mid') return { mul: 0.84, contrast: 1.34, sat: 0.12, pow: 1.08, tint: null, mix: 0 };
    return { mul: 0.70, contrast: 1.36, sat: 0.12, pow: 1.12, tint: null, mix: 0 };
  }
  if (/gloss.*black|liquid black|tinted.*black/.test(n)) {
    if (t === 'dark') return { mul: 0.86, contrast: 1.12, sat: 0.06, pow: 1.12, tint: [10, 12, 16], mix: 0.20 };
    if (t === 'mid') return { mul: 0.44, contrast: 1.34, sat: 0.06, pow: 1.28, tint: [8, 10, 14], mix: 0.24 };
    return { mul: 0.34, contrast: 1.38, sat: 0.06, pow: 1.32, tint: [8, 10, 14], mix: 0.24 };
  }
  if (/tarmac|matt.*black|matte.*black|satin.*black/.test(n)) {
    if (t === 'dark') return { mul: 0.90, contrast: 1.06, sat: 0.06, pow: 1.06, tint: [28, 30, 35], mix: 0.16 };
    if (t === 'mid') return { mul: 0.50, contrast: 1.18, sat: 0.06, pow: 1.18, tint: [26, 28, 33], mix: 0.22 };
    return { mul: 0.40, contrast: 1.22, sat: 0.06, pow: 1.24, tint: [24, 26, 31], mix: 0.22 };
  }
  if (/charcoal|brushed dark|gunmetal|anthracite|graphite|stone dark|himalaya|vulcano|storm|matte grey|titan|grigio/.test(n)) {
    if (t === 'dark') return { mul: 1.42, contrast: 0.94, sat: 0.10, pow: 0.88, tint: [92, 98, 106], mix: 0.18 };
    if (t === 'mid') return { mul: 0.88, contrast: 1.08, sat: 0.10, pow: 1.04, tint: [84, 90, 98], mix: 0.18 };
    return { mul: 0.68, contrast: 1.14, sat: 0.10, pow: 1.10, tint: [78, 84, 92], mix: 0.18 };
  }
  if (/brushed clear|platinum|liquid metal|brushed|fog|silver/.test(n)) {
    if (t === 'dark') return { mul: 1.95, contrast: 0.86, sat: 0.06, pow: 0.78, tint: [215, 220, 226], mix: 0.22 };
    if (t === 'mid') return { mul: 1.18, contrast: 1.00, sat: 0.06, pow: 0.94, tint: [220, 224, 230], mix: 0.12 };
    return { mul: 1.04, contrast: 1.02, sat: 0.06, pow: 0.98, tint: [225, 229, 234], mix: 0.08 };
  }
  return null;
}

function renderRecoloredUrl(src, colorName, base, tone) {
  const key = `${src}|${colorName}`;
  if (recolorUrlCache.has(key)) return Promise.resolve(recolorUrlCache.get(key));

  const prof = finishProfile(colorName, base, tone);
  if (!prof) return Promise.resolve(src);

  return loadSourceImage(src).then((img) => {
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h) return src;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return src;

    ctx.drawImage(img, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;

    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3];
      if (a === 0) continue;

      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];

      if (Math.max(r, g, b) - Math.min(r, g, b) > 45) continue;

      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      let nr = lum + (r - lum) * prof.sat;
      let ng = lum + (g - lum) * prof.sat;
      let nb = lum + (b - lum) * prof.sat;

      nr = Math.pow(clamp255(nr) / 255, prof.pow) * 255 * prof.mul;
      ng = Math.pow(clamp255(ng) / 255, prof.pow) * 255 * prof.mul;
      nb = Math.pow(clamp255(nb) / 255, prof.pow) * 255 * prof.mul;

      nr = (nr - 128) * prof.contrast + 128;
      ng = (ng - 128) * prof.contrast + 128;
      nb = (nb - 128) * prof.contrast + 128;

      if (prof.tint && prof.mix > 0) {
        const shade = Math.min(1, Math.max(0, (0.2126 * nr + 0.7152 * ng + 0.0722 * nb) / 255));
        const tFactor = prof.mix * (0.35 + 0.65 * shade);
        nr = nr * (1 - tFactor) + prof.tint[0] * (0.45 + 1.05 * shade) * tFactor;
        ng = ng * (1 - tFactor) + prof.tint[1] * (0.45 + 1.05 * shade) * tFactor;
        nb = nb * (1 - tFactor) + prof.tint[2] * (0.45 + 1.05 * shade) * tFactor;
      }

      d[i] = clamp255(nr);
      d[i + 1] = clamp255(ng);
      d[i + 2] = clamp255(nb);
    }

    ctx.putImageData(imgData, 0, 0);
    return new Promise((resolve) => {
      if (canvas.toBlob) {
        canvas.toBlob((blob) => {
          const out = blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png');
          recolorUrlCache.set(key, out);
          resolve(out);
        }, 'image/webp', 0.92);
      } else {
        const out = canvas.toDataURL('image/png');
        recolorUrlCache.set(key, out);
        resolve(out);
      }
    });
  }).catch(() => src);
}

export function applyRecolor(wheelImgs, val, baseColor, photoTone, isStillActive) {
  if (!finishProfile(val, baseColor, photoTone)) {
    for (const im of wheelImgs) {
      im.style.filter = '';
      if (im.dataset.origSrc) im.src = im.dataset.origSrc;
    }
    return;
  }

  const uniqueSrcs = [...new Set(wheelImgs.map((im) => im.dataset.origSrc).filter(Boolean))];
  for (const src of uniqueSrcs) {
    renderRecoloredUrl(src, val, baseColor, photoTone).then((url) => {
      if (!isStillActive()) return;
      for (const im of wheelImgs) {
        if (im.dataset.origSrc === src) {
          im.style.filter = '';
          im.src = url;
        }
      }
    });
  }
}
