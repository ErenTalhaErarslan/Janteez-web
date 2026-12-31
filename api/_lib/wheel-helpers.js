const BRAND_DISPLAY_MAP = {
  'BBS': 'BBS',
  'HRE': 'HRE',
  'OZ RACING': 'OZ Racing',
  'ENKEI': 'Enkei',
  'VOSSEN': 'Vossen',
  'ROTIFORM': 'Rotiform',
  'ARCEO': 'Arceo',
  'CMS': 'CMS'
};

const TECH_META = {
  forged: {
    slug: 'forged-jantlar',
    short: 'Forged',
    label: 'Forged (Dövme)',
    title: 'Forged Jantlar',
    badgeClass: 'badge-forged'
  },
  flow: {
    slug: 'flow-forming-jantlar',
    short: 'Flow Forming',
    label: 'Flow Forming',
    title: 'Flow Forming Jantlar',
    badgeClass: 'badge-flow'
  },
  cast: {
    slug: 'dokum-jantlar',
    short: 'Döküm',
    label: 'Döküm (Cast)',
    title: 'Döküm Jantlar',
    badgeClass: 'badge-cast'
  }
};

// Matches public/js/wheels-index.json and vercel.json redirects (oz-ultraleggera is 'cast')
const KNOWN_TECH_BY_ID = {
  'bbs-fir': 'forged',
  'bbs-lm': 'forged',
  'hre-p101': 'forged',
  'bbs-chr': 'flow',
  'hre-ff01': 'flow',
  'hre-ff10': 'flow',
  'hre-ff11': 'flow',
  'oz-ultraleggera': 'cast',
  'enkei-rpf1': 'flow',
  'enkei-ts10': 'flow',
  'enkei-ts5': 'flow',
  'vossen-hf5': 'flow',
  'vossen-hf2': 'flow',
  'vossen-hf3': 'flow',
  'arceo-roma': 'flow',
  'bbs-sr': 'cast',
  'bbs-xr': 'cast',
  'oz-superturismo-gt': 'cast',
  'oz-superturismo-lm': 'cast',
  'rotiform-rse': 'cast',
  'arceo-valencia': 'cast',
  'arceo-monaco': 'cast',
  'arceo-marsillie': 'cast',
  'cms-c22': 'cast',
  'cms-c23': 'cast',
  'cms-c25': 'cast',
  'cms-c27': 'cast',
  'cms-c32': 'cast'
};

function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeImgUrl(src) {
  const s = String(src || '').trim();
  if (!s) return '';
  if (/^(https?:\/\/|data:|\/)/i.test(s)) return s;
  return '/' + s;
}

function extractNumbers(str) {
  const matches = String(str || '').match(/\d+(?:[.,]\d+)?/g) || [];
  return matches.map((m) => Number(m.replace(',', '.'))).filter((n) => Number.isFinite(n));
}

function inferTech(doc) {
  if (doc && (doc.tech === 'forged' || doc.tech === 'flow' || doc.tech === 'cast')) {
    return doc.tech;
  }
  if (doc && doc.id && KNOWN_TECH_BY_ID[doc.id]) {
    return KNOWN_TECH_BY_ID[doc.id];
  }
  const haystack = `${(doc && doc.specs && doc.specs.material) || ''} ${(doc && doc.name) || ''}`;
  if (/flow[\s-]?form|hybrid\s*forged|\bmat\b/i.test(haystack)) {
    return 'flow';
  }
  if (/forged|dövme|monoblok/i.test(haystack) && !/cast|döküm/i.test(haystack)) {
    return 'forged';
  }
  return 'cast';
}

function formatBrandDisplay(rawBrand) {
  const trimmed = String(rawBrand || '').trim();
  const upper = trimmed.toUpperCase();
  if (BRAND_DISPLAY_MAP[upper]) return BRAND_DISPLAY_MAP[upper];
  if (!trimmed) return '';
  return trimmed;
}

function normalizeWheel(doc) {
  if (!doc || typeof doc !== 'object') return doc;
  const specs = doc.specs && typeof doc.specs === 'object' ? doc.specs : {};
  const tech = inferTech(doc);
  const tMeta = TECH_META[tech] || TECH_META.cast;

  const brandRaw = String(doc.brand || '').trim();
  const brandDisplay = String(doc.brandDisplay || formatBrandDisplay(brandRaw)).trim();
  const brandSlug = String(doc.brandSlug || slugify(brandDisplay || brandRaw)).trim();

  const diaNums = extractNumbers(specs.diameter);
  const dmin = Number.isFinite(Number(doc.dmin)) && Number(doc.dmin) > 0
    ? Math.round(Number(doc.dmin))
    : (diaNums.length ? Math.round(diaNums[0]) : 18);
  const dmax = Number.isFinite(Number(doc.dmax)) && Number(doc.dmax) > 0
    ? Math.round(Number(doc.dmax))
    : (diaNums.length ? Math.round(diaNums[diaNums.length - 1]) : dmin);
  const diaText = dmin === dmax ? `${dmin} inç` : `${dmin}–${dmax} inç`;

  const weightNums = extractNumbers(specs.weight);
  const kg = Number.isFinite(Number(doc.kg)) && Number(doc.kg) > 0
    ? Number(doc.kg)
    : (weightNums.length ? weightNums[0] : 9.8);
  const kgInch = weightNums.length >= 2 ? Math.round(weightNums[1]) : dmax;
  const kgTr = kg.toFixed(1).replace('.', ',');
  const weightText = `${kgTr} kg (${kgInch}")`;

  const pcdRaw = String(specs.pcd || '').trim();
  const pcds = Array.isArray(doc.pcds) && doc.pcds.length
    ? doc.pcds.map((x) => String(x).trim()).filter(Boolean)
    : pcdRaw.split(/\s*\/\s*/).map((x) => x.trim()).filter(Boolean);

  let modelSlug = '';
  if (doc.canonicalUrl && /^\/kategori\/[^/]+\/[^/]+\/([^/]+)\/?$/.test(String(doc.canonicalUrl))) {
    modelSlug = String(doc.canonicalUrl).match(/^\/kategori\/[^/]+\/[^/]+\/([^/]+)\/?$/)[1];
  } else if (doc.id === 'bbs-fir') {
    modelSlug = 'fi-r';
  } else if (doc.url) {
    const parts = String(doc.url).replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
    modelSlug = parts.length ? slugify(parts[parts.length - 1]) : slugify(doc.name);
  } else {
    modelSlug = slugify(doc.name);
  }

  let canonicalUrl = '';
  if (doc.canonicalUrl && String(doc.canonicalUrl).startsWith('/kategori/')) {
    canonicalUrl = String(doc.canonicalUrl).trim();
    if (!canonicalUrl.endsWith('/')) canonicalUrl += '/';
  } else {
    canonicalUrl = `/kategori/${tMeta.slug}/${brandSlug}/${modelSlug}/`;
  }

  const rawImages = Array.isArray(doc.images) && doc.images.length
    ? doc.images
    : (doc.image ? [doc.image] : []);
  const imagesNormalized = rawImages.map(normalizeImgUrl).filter(Boolean);
  const img = imagesNormalized[0] || normalizeImgUrl(doc.image) || '/assets/wheels-v2/arceo-roma/1.webp';

  const name = String(doc.name || '').trim();
  const full = `${brandDisplay} ${name}`.trim();
  const pcdDisplay = pcdRaw || (pcds.length ? pcds.join(' / ') : '-');
  const specsSummary = `${diaText} · ${pcdDisplay} · ${kgTr} kg`;

  const colorList = String(specs.finish || '')
    .split(/\s*\/\s*/)
    .map((c) => c.trim())
    .filter(Boolean);

  return {
    ...doc,
    tech,
    techSlug: tMeta.slug,
    techShort: tMeta.short,
    techLabel: tMeta.label,
    techTitle: tMeta.title,
    badgeClass: tMeta.badgeClass,
    brandSlug,
    brandDisplay,
    modelSlug,
    canonicalUrl,
    full,
    dmin,
    dmax,
    diaText,
    kg,
    kgInch,
    weightText,
    pcds,
    specsSummary,
    img,
    imagesNormalized: imagesNormalized.length ? imagesNormalized : [img],
    colorList
  };
}

function toWheelsIndexItem(doc) {
  const w = normalizeWheel(doc);
  return {
    id: w.id,
    brand: w.brandSlug,
    brandDisplay: w.brandDisplay,
    tech: w.tech,
    dmin: w.dmin,
    dmax: w.dmax,
    kg: w.kg,
    badgeClass: w.badgeClass,
    badge: w.techShort,
    url: w.canonicalUrl,
    img: w.img,
    full: w.full,
    specs: w.specsSummary,
    pcds: w.pcds
  };
}

function colorSwatchCss(name) {
  const n = String(name || '').toLowerCase();
  if (/red lettering/.test(n)) return 'linear-gradient(135deg,#1C1D21 62%,#C81E1E 62%)';
  if (/race gold/.test(n)) return 'linear-gradient(135deg,#D4B254 0%,#B48E38 55%,#8E6D24 100%)';
  if (/gold/.test(n)) return 'linear-gradient(135deg,#D6B86C 0%,#B59348 55%,#8C6F2E 100%)';
  if (/copper/.test(n)) return 'linear-gradient(135deg,#C4825A 0%,#9A5A35 58%,#6E3D22 100%)';
  if (/satin bronze/.test(n)) return 'linear-gradient(135deg,#A4896B 0%,#7F6649 58%,#594530 100%)';
  if (/bronze/.test(n)) return 'linear-gradient(135deg,#9E805E 0%,#755B3E 58%,#4F3C28 100%)';
  if (/diamond cut/.test(n)) return 'linear-gradient(135deg,#4B5563 50%,#D1D5DB 50%)';
  if (/machined|diamond.*black|black.*diamond/.test(n)) return 'linear-gradient(135deg,#1D1F24 49%,#C6CCD2 51%)';
  if (/liquid black|gloss black/.test(n)) return 'linear-gradient(135deg,#2E3138 0%,#0E1014 60%,#050608 100%)';
  if (/tarmac|matt.*black|matte.*black|satin.*black|tinted.*black/.test(n)) return 'linear-gradient(135deg,#33363D 0%,#1E2025 100%)';
  if (/brushed dark/.test(n)) return 'linear-gradient(135deg,#8E959E 0%,#5E646D 55%,#444950 100%)';
  if (/charcoal|grigio corsa|titan|gunmetal|anthracite|graphite|stone dark|himalaya|vulcano|storm|matte grey/.test(n)) return 'linear-gradient(135deg,#858B94 0%,#5A6068 60%,#3F444B 100%)';
  if (/brushed clear/.test(n)) return 'linear-gradient(135deg,#E7EBEE 0%,#C2C8D0 55%,#9DA5AF 100%)';
  if (/brushed/.test(n)) return 'linear-gradient(135deg,#A8AEB6 0%,#787E87 55%,#565B63 100%)';
  if (/liquid metal|platinum/.test(n)) return 'linear-gradient(135deg,#E2E6EA 0%,#BFC5CC 55%,#969DA6 100%)';
  if (/fog/.test(n)) return 'linear-gradient(135deg,#B8BDC4 0%,#8B929B 55%,#6E757E 100%)';
  if (/silver/.test(n)) return 'linear-gradient(135deg,#EEF1F4 0%,#CBD1D8 58%,#A6AEB8 100%)';
  return 'linear-gradient(135deg,#9AA1AA 0%,#6B727B 100%)';
}

function finishTone(name) {
  const n = String(name || '').toLowerCase();
  if (/black|tarmac|red lettering|anthracite|graphite|stone dark/.test(n)) return 'dark';
  if (/silver|platinum|liquid metal|fog/.test(n)) return 'light';
  return 'mid';
}

module.exports = {
  BRAND_DISPLAY_MAP,
  TECH_META,
  escHtml,
  slugify,
  normalizeImgUrl,
  inferTech,
  normalizeWheel,
  toWheelsIndexItem,
  colorSwatchCss,
  finishTone
};
