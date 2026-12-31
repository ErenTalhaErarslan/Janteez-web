'use strict';
/**
 * JANTEEZ Content Sprints Static Site Generator
 * Reads D:\Works\JANTEEZ\Content Sprints\Tum-Icerikler.html + public/js/data.js
 * and regenerates all 87 canonical HTML pages, 404.html, sitemap.xml,
 * build/redirects.json, and vercel.json while preserving JANTEEZ design system.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { buildCssBundles } = require('./build-css');

const ROOT = path.resolve(__dirname, '..');
const PUB = path.join(ROOT, 'public');
const CONTENT_HTML = 'D:\\Works\\JANTEEZ\\Content Sprints\\Tum-Icerikler.html';
const SITE = 'https://www.janteez.com';
const VER = '20261220_65';
const TODAY = '2026-12-27';

// Compile modular minified CSS bundles before generating pages
const cssStats = buildCssBundles();
console.log(`Built ${cssStats.length} CSS bundles (${cssStats.reduce((s, x) => s + x.bytes, 0)} total bytes across all bundles)`);

const CONTACT = {
  phone: '+90 (212) 800 24 24',
  phoneHref: '+902128002424',
  email: 'info@janteez.com',
  wa: '905300000000',
  hours: ['Hafta İçi: 09:00 - 19:00', 'Cumartesi: 10:00 - 17:00'],
  legal: 'Janteez Otomotiv ve Dış Ticaret A.Ş.',
};

const ICO = {
  gear: "<svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><circle cx='12' cy='12' r='3'/><path d='M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'/></svg>",
  menu: "<svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><line x1='3' y1='6' x2='21' y2='6'/><line x1='3' y1='12' x2='21' y2='12'/><line x1='3' y1='18' x2='21' y2='18'/></svg>",
  caret: "<svg class='nav-dd-caret' viewBox='0 0 24 24' aria-hidden='true'><polyline points='6 9 12 15 18 9'/></svg>",
  check: "<svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><polyline points='20 6 9 17 4 12'/></svg>",
  phone: "<svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><path d='M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z'/></svg>",
  mail: "<svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><rect x='2' y='4' width='20' height='16' rx='2'/><path d='m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7'/></svg>",
  wa: "<svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><path d='M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z'/></svg>",
};

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
function unescHtml(s) {
  return String(s ?? '')
    .replace(/&#x27;/gi, "'")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}
function stripTags(s) {
  return unescHtml(String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}
function fmtKg(n) {
  return Number(n).toFixed(1).replace('.', ',');
}
function nums(s) {
  return (String(s ?? '').match(/\d+(?:\.\d+)?/g) || []).map(Number);
}

const dimCache = new Map();
function imgDim(rel) {
  const clean = rel.replace(/^\//, '');
  if (dimCache.has(clean)) return dimCache.get(clean);
  const b = fs.readFileSync(path.join(PUB, clean));
  let iw = 0, ih = 0;
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) {
    iw = b.readUInt32BE(16);
    ih = b.readUInt32BE(20);
  } else {
    const chunk = b.toString('ascii', 12, 16);
    if (chunk === 'VP8X') {
      iw = 1 + b[24] + b[25] * 256 + b[26] * 65536;
      ih = 1 + b[27] + b[28] * 256 + b[29] * 65536;
    } else if (chunk === 'VP8 ') {
      iw = b.readUInt16LE(26) & 0x3FFF;
      ih = b.readUInt16LE(28) & 0x3FFF;
    } else if (chunk === 'VP8L') {
      const v = b.readUInt32LE(21);
      iw = (v & 0x3FFF) + 1;
      ih = ((v >> 14) & 0x3FFF) + 1;
    } else {
      throw new Error(`Unsupported image format: ${rel}`);
    }
  }
  const d = [iw, ih];
  dimCache.set(clean, d);
  return d;
}
function imgTag(src, alt, mode = 'lazy') {
  const url = '/' + src.replace(/^\//, '');
  const [w, h] = imgDim(url);
  const attr = mode === 'hero' ? "fetchpriority='high'" : mode === 'eager' ? "decoding='async'" : "loading='lazy' decoding='async'";
  return `<img src='${url}' width='${w}' height='${h}' alt='${esc(alt)}' ${attr}>`;
}

// ---------------------------------------------------------------- Load data.js
const dataSrc = fs.readFileSync(path.join(PUB, 'js', 'data.js'), 'utf8');
const dataCtx = {};
vm.runInNewContext(
  dataSrc.match(/const TURKEY_VEHICLE_MAP = \{[\s\S]*?\n\};/)[0].replace('const ', 'var ') + '\n' +
  dataSrc.match(/const DEFAULT_WHEEL_PRODUCTS = \[[\s\S]*?\n\];/)[0].replace('const ', 'var '),
  dataCtx
);
const VehMap = dataCtx.TURKEY_VEHICLE_MAP;
const Products = dataCtx.DEFAULT_WHEEL_PRODUCTS;
const VehOpts = Object.keys(VehMap).map((b) => `<option value='${esc(b)}'>${esc(b)}</option>`).join('');

const BRANDS = [
  { key: 'BBS', slug: 'bbs', name: 'BBS', artId: 'bbs', lightLogo: false },
  { key: 'HRE', slug: 'hre', name: 'HRE', artId: 'hre', lightLogo: false },
  { key: 'OZ RACING', slug: 'oz-racing', name: 'OZ Racing', artId: 'oz', lightLogo: true },
  { key: 'ENKEI', slug: 'enkei', name: 'Enkei', artId: 'enkei', lightLogo: true },
  { key: 'VOSSEN', slug: 'vossen', name: 'Vossen', artId: 'vossen', lightLogo: true },
  { key: 'ROTIFORM', slug: 'rotiform', name: 'Rotiform', artId: 'rotiform', lightLogo: true },
  { key: 'ARCEO', slug: 'arceo', name: 'Arceo', artId: 'arceo', lightLogo: true },
  { key: 'CMS', slug: 'cms', name: 'CMS', artId: 'cms', lightLogo: false },
];
const BRAND_BY_KEY = Object.fromEntries(BRANDS.map((b) => [b.key, b]));

const TECHS = {
  forged: {
    slug: 'forged-jantlar', short: 'Forged', label: 'Forged (Dövme)', title: 'Forged Jantlar',
    badge: 'badge-forged', ribbon: 'amber', homeKicker: 'Üst düzey hafiflik ve performans',
    heroImg: 'assets/wheels-v2/bbs-fir/1.webp',
    def: 'Yüksek basınç altında preslenen 6061-T6 alüminyum blokların CNC tezgâhlarında işlenmesiyle üretilen ultra hafif performans jantları.',
  },
  flow: {
    slug: 'flow-forming-jantlar', short: 'Flow Forming', label: 'Flow Forming', title: 'Flow Forming Jantlar',
    badge: 'badge-flow', ribbon: 'volt', homeKicker: 'Hafiflik ve dayanıklılık dengesi',
    heroImg: 'assets/wheels-v2/vossen-hf5/1.webp',
    def: 'Döküm merkez gövdenin ısı ve yüksek basınç altında merdanelerle inceltilip sıkılaştırılmasıyla üretilen hafif alaşım performans jantları.',
  },
  cast: {
    slug: 'dokum-jantlar', short: 'Döküm', label: 'Döküm (Cast)', title: 'Döküm Jantlar',
    badge: 'badge-cast', ribbon: '', homeKicker: 'Günlük sürüş ve dört mevsim konfor',
    heroImg: 'assets/wheels-v2/rotiform-rse/1.webp',
    def: 'Düşük basınçlı alüminyum döküm ve ısıl işlem süreçleriyle üretilen, şehir içi darbe direnci yüksek günlük sürüş ve OEM+ jantlar.',
  },
};

// oz-ultraleggera moved from flow -> cast per Tum-Icerikler.html
const TECH_OF = {
  'bbs-fir': 'forged', 'bbs-lm': 'forged', 'hre-p101': 'forged',
  'bbs-chr': 'flow', 'hre-ff01': 'flow', 'hre-ff10': 'flow', 'hre-ff11': 'flow',
  'enkei-rpf1': 'flow', 'enkei-ts10': 'flow', 'enkei-ts5': 'flow',
  'vossen-hf5': 'flow', 'vossen-hf2': 'flow', 'vossen-hf3': 'flow', 'arceo-roma': 'flow',
};
const ART_OF_WHEEL = {
  'bbs-fir': 'fir', 'bbs-lm': 'lm', 'bbs-chr': 'chr', 'bbs-sr': 'sr', 'bbs-xr': 'xr',
  'hre-p101': 'p101', 'hre-ff01': 'ff01', 'hre-ff10': 'ff10', 'hre-ff11': 'ff11',
  'vossen-hf2': 'hf2', 'vossen-hf3': 'hf3', 'vossen-hf5': 'hf5',
  'oz-ultraleggera': 'ultra', 'oz-superturismo-gt': 'sgt', 'oz-superturismo-lm': 'slm',
  'enkei-rpf1': 'rpf1', 'enkei-ts10': 'ts10', 'enkei-ts5': 'ts5',
  'arceo-roma': 'roma', 'arceo-monaco': 'monaco', 'arceo-valencia': 'valencia', 'arceo-marsillie': 'marseille',
  'cms-c22': 'c22', 'cms-c23': 'c23', 'cms-c25': 'c25', 'cms-c27': 'c27', 'cms-c32': 'c32',
  'rotiform-rse': 'rse',
};
const DEFAULT_FINISH = {
  'bbs-fir': 'Platinum Silver', 'bbs-lm': 'Diamond Black', 'rotiform-rse': 'Matte Anthracite',
  'bbs-xr': 'Gloss Black', 'oz-superturismo-gt': 'Matt Black Red Lettering',
  'hre-p101': 'Brushed Clear', 'hre-ff01': 'Liquid Metal', 'hre-ff10': 'Tarmac', 'hre-ff11': 'Tarmac',
  'vossen-hf5': 'Satin Black', 'cms-c23': 'Gloss Black Machined', 'cms-c27': 'Diamond Black',
  'enkei-ts5': 'Gloss Black',
};
const PHOTO_TONE = {
  'bbs-fir': 'mid', 'bbs-chr': 'light', 'bbs-lm': 'mid', 'bbs-sr': 'mid', 'bbs-xr': 'dark',
  'hre-p101': 'mid', 'hre-ff01': 'mid', 'hre-ff10': 'dark', 'hre-ff11': 'dark',
  'oz-ultraleggera': 'mid', 'oz-superturismo-gt': 'dark', 'oz-superturismo-lm': 'light',
  'enkei-rpf1': 'light', 'enkei-ts10': 'mid', 'enkei-ts5': 'dark',
  'vossen-hf5': 'dark', 'vossen-hf2': 'mid', 'vossen-hf3': 'mid',
  'rotiform-rse': 'dark',
  'arceo-roma': 'mid', 'arceo-valencia': 'light', 'arceo-monaco': 'mid', 'arceo-marsillie': 'mid',
  'cms-c22': 'mid', 'cms-c23': 'dark', 'cms-c25': 'mid', 'cms-c27': 'dark', 'cms-c32': 'mid',
};

function colorSwatch(name) {
  const n = name.toLowerCase();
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

const WHEELS = Products.map((p) => {
  const bm = BRAND_BY_KEY[p.brand];
  const seg = p.url.replace(/^\/|\/$/g, '').split('/').pop();
  const modelSlug = p.id === 'bbs-fir' ? 'fi-r' : seg;
  const tech = TECH_OF[p.id] || 'cast';
  const techSlug = TECHS[tech].slug;
  const dia = nums(p.specs.diameter);
  const wid = nums(p.specs.width);
  const et = nums(p.specs.et);
  const wt = nums(p.specs.weight);
  const dMin = Math.round(dia[0]);
  const dMax = Math.round(dia[dia.length - 1]);
  const wMin = wid[0];
  const wMax = wid[wid.length - 1];
  const etMin = Math.round(et[0]);
  const etMax = Math.round(et[et.length - 1]);
  return {
    id: p.id,
    artId: ART_OF_WHEEL[p.id],
    slug: modelSlug,
    flatSlug: `${bm.slug}-${modelSlug}`,
    techSlug,
    url: `/kategori/${techSlug}/${bm.slug}/${modelSlug}/`,
    oldUrl: p.url,
    prevUrl: `/jant/${bm.slug}/${modelSlug}`,
    brandName: bm.name,
    brandSlug: bm.slug,
    brandUrl: `/marka/${bm.slug}-jant/`,
    model: p.name,
    full: `${bm.name} ${p.name}`,
    category: p.category,
    tech,
    desc: p.description,
    powerTitle: p.marketPowerTitle,
    powerDesc: p.marketPowerDesc,
    material: p.specs.material,
    diaMin: dMin,
    diaMax: dMax,
    diaText: dMin === dMax ? `${dMin} inç` : `${dMin}–${dMax} inç`,
    widMin: wMin,
    widMax: wMax,
    widthText: wMin === wMax ? `${wMin.toFixed(1)}J` : `${wMin.toFixed(1)}J–${wMax.toFixed(1)}J`,
    etMin,
    etMax,
    etText: `ET${etMin}–ET${etMax}`,
    pcd: p.specs.pcd,
    pcds: p.specs.pcd.split(/\s*\/\s*/),
    kg: wt[0],
    kgInch: Math.round(wt[1]),
    weightText: `${fmtKg(wt[0])} kg (${Math.round(wt[1])}")`,
    images: p.images,
    origin: p.specs.origin,
    finish: p.specs.finish,
    compat: p.specs.compatibility || [],
    features: p.features || [],
  };
});
const WHEEL_BY_ART = Object.fromEntries(WHEELS.map((w) => [w.artId, w]));
const WHEEL_BY_ID = Object.fromEntries(WHEELS.map((w) => [w.id, w]));

// ---------------------------------------------------------------- Parse Tum-Icerikler.html
const rawContent = fs.readFileSync(CONTENT_HTML, 'utf8');
const rawMain = rawContent.match(/<main>([\s\S]*?)<\/main>/)[1];
const articles = {};
const idToUrl = {};
const artMatches = [...rawMain.matchAll(/<article[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)];
if (artMatches.length !== 87) {
  throw new Error(`Expected 87 articles in Tum-Icerikler.html, got ${artMatches.length}`);
}

for (const m of artMatches) {
  const id = m[1];
  const body = m[2];
  const url = unescHtml((body.match(/<dt>Adres<\/dt><dd>([\s\S]*?)<\/dd>/) || [])[1] || '').trim();
  const title = unescHtml((body.match(/<dt>Title<\/dt><dd>([\s\S]*?)<\/dd>/) || [])[1] || '').trim();
  const desc = unescHtml((body.match(/<dt>Açıklama<\/dt><dd>([\s\S]*?)<\/dd>/) || [])[1] || '').trim();
  const h1 = unescHtml((body.match(/<h1>([\s\S]*?)<\/h1>/) || [])[1] || '').trim();
  const afterH1 = body.replace(/^[\s\S]*?<\/h1>/, '').trim();
  idToUrl[id] = url;
  articles[id] = { id, url, title, desc, h1, rawBody: afterH1 };
}

function rewriteLinks(html) {
  return html.replace(/<a\s+href="([^"]+)"([^>]*)>/g, (_, href, rest) => {
    if (href.startsWith('#')) {
      const targetId = href.slice(1);
      if (!idToUrl[targetId]) {
        throw new Error(`Unmapped internal #hash link: ${href}`);
      }
      return `<a href='${idToUrl[targetId]}'${rest}>`;
    }
    if (/^https?:\/\//i.test(href)) {
      return `<a href='${href}' target='_blank' rel='noopener noreferrer'${rest}>`;
    }
    return `<a href='${href}'${rest}>`;
  });
}

function styleTables(html, caption = '') {
  return html.replace(/<div class="t">\s*<table>([\s\S]*?)<\/table>\s*<\/div>/g, (_, inner) => {
    const cap = caption ? `<caption>${esc(caption)}</caption>` : '';
    const cleaned = inner.replace(/<th>/g, "<th scope='col'>");
    return `<div class='spec-table-wrap'><table class='spec-table'>${cap}${cleaned}</table></div>`;
  });
}

/**
 * Splits article body into:
 *  - introHtml: paragraphs before the first <h2> or <div class="t">
 *  - leadTableRaw: optional <div class="t">...</div> before the first <h2>
 *  - sections: [{ heading, bodyHtml, rawBody }] for each <h2>...</h2>
 *  - referencedArtIds: array of #id targets found in the article (preserving order, unique)
 */
function parseArticleBody(rawBody) {
  const parts = rawBody.split(/<h2>([\s\S]*?)<\/h2>/);
  const pre = parts[0].trim();
  const tableMatch = pre.match(/<div class="t">[\s\S]*?<\/div>/);
  const leadTableRaw = tableMatch ? tableMatch[0] : '';
  const introRaw = (tableMatch ? pre.replace(tableMatch[0], '') : pre).trim();
  const introParas = [...introRaw.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => m[1].trim());
  const introFirstRaw = introParas[0] || '';
  const introRestRaw = introParas.slice(1).map((p) => `<p>${p}</p>`).join('\n');

  const sections = [];
  for (let i = 1; i < parts.length; i += 2) {
    sections.push({
      heading: unescHtml(parts[i]).trim(),
      rawBody: (parts[i + 1] || '').trim(),
      bodyHtml: styleTables(rewriteLinks((parts[i + 1] || '').trim())),
    });
  }

  const refIds = [...new Set([...rawBody.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]))];
  return {
    introRaw,
    introHtml: rewriteLinks(introRaw),
    introFirstPlain: stripTags(introFirstRaw),
    introFirstHtml: introFirstRaw ? `<p>${rewriteLinks(introFirstRaw)}</p>` : '',
    introRestHtml: rewriteLinks(introRestRaw),
    leadTableRaw,
    leadTableHtml: leadTableRaw ? styleTables(rewriteLinks(leadTableRaw)) : '',
    sections,
    refIds,
  };
}

// ---------------------------------------------------------------- Shared Layout Helpers
const ORG_ID = `${SITE}/#organization`;
const ORG_REF = { '@id': ORG_ID };
const ORG_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORG_ID,
  name: 'JANTEEZ',
  alternateName: 'JANTEEZ Wheels',
  legalName: CONTACT.legal,
  url: `${SITE}/`,
  logo: { '@type': 'ImageObject', url: `${SITE}/assets/logo/icon-192.png`, width: 192, height: 192 },
  email: CONTACT.email,
  telephone: CONTACT.phone,
  contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer service', telephone: CONTACT.phone, email: CONTACT.email, availableLanguage: 'Turkish' }],
};

function ldScript(obj) {
  return `<script type='application/ld+json'>${JSON.stringify(obj)}</script>`;
}
function crumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, idx) => ({ '@type': 'ListItem', position: idx + 1, name: it[0], item: `${SITE}${it[1]}` })),
  };
}
function collectionLd(urlPath, name, desc, entries) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${SITE}${urlPath}#page`,
    url: `${SITE}${urlPath}`,
    name,
    description: desc,
    inLanguage: 'tr-TR',
    isPartOf: { '@id': `${SITE}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      name,
      numberOfItems: entries.length,
      itemListElement: entries.map((e, idx) => ({ '@type': 'ListItem', position: idx + 1, url: `${SITE}${e[0]}`, name: e[1] })),
    },
  };
}
function crumbsHtml(items) {
  const lis = items.map((it, i) =>
    i === items.length - 1
      ? `<li aria-current='page'>${esc(it[0])}</li>`
      : `<li><a href='${it[1]}'>${esc(it[0])}</a></li>`
  ).join('');
  return `<nav class='crumbs' aria-label='Sayfa yolu'><ol>${lis}</ol></nav>`;
}

const NAV_PROD_CATS = [
  ['/kategori/forged-jantlar/', 'Forged Jantlar'],
  ['/kategori/flow-forming-jantlar/', 'Flow Forming Jantlar'],
  ['/kategori/dokum-jantlar/', 'Döküm Jantlar'],
  ['/kategori/tum-jantlar/', 'Tüm Jantlar'],
];
const NAV_CAR_BRANDS = [
  ['/araca-gore/bmw/', 'BMW'],
  ['/araca-gore/mercedes/', 'Mercedes'],
  ['/araca-gore/audi/', 'Audi'],
  ['/araca-gore/volkswagen-golf/', 'Volkswagen'],
  ['/araca-gore/cupra-formentor/', 'Cupra'],
  ['/araca-gore/?marka=Seat', 'Seat'],
  ['/araca-gore/?marka=Porsche', 'Porsche'],
  ['/araca-gore/?marka=Ferrari', 'Ferrari'],
  ['/araca-gore/honda-civic/', 'Honda'],
  ['/araca-gore/?marka=Renault', 'Renault'],
  ['/araca-gore/?marka=Fiat', 'Fiat'],
  ['/araca-gore/?marka=Citroen', 'Citroen'],
  ['/araca-gore/tesla-model-y/', 'Tesla'],
];
const NAV_DIA_CATS = [
  ['/kategori/15-inc-jantlar/', '15"'],
  ['/kategori/16-inc-jantlar/', '16"'],
  ['/kategori/17-inc-jantlar/', '17"'],
  ['/kategori/18-inc-jantlar/', '18"'],
  ['/kategori/19-inc-jantlar/', '19"'],
  ['/kategori/20-inc-jantlar/', '20"'],
  ['/kategori/21-inc-jantlar/', '21"'],
];
const NAV_PCD_CATS = [
  ['/kategori/5x112-jantlar/', '5x112'],
  ['/kategori/5x114-3-jantlar/', '5x114.3'],
  ['/kategori/5x120-jantlar/', '5x120'],
  ['/kategori/tum-jantlar/?bijon=5x100', '5x100'],
  ['/kategori/tum-jantlar/?bijon=5x98', '5x98'],
  ['/kategori/tum-jantlar/?bijon=4x100', '4x100'],
];

function headerHtml(curNav) {
  const isCat = curNav === '/kategori/' || curNav.startsWith('/kategori/');
  const isBrand = curNav === '/marka/' || curNav.startsWith('/marka/');
  const isFit = curNav === '/araca-gore/' || curNav.startsWith('/araca-gore/');
  const isGuide = curNav === '/rehber/' || curNav.startsWith('/rehber/');
  const isAbout = curNav === '/hakkimizda/';
  const isContact = curNav === '/iletisim/';

  const catSubProd = NAV_PROD_CATS.map(([u, l]) => `<li><a href='${u}'${curNav === u ? " aria-current='page'" : ''}>${l}</a></li>`).join('');
const DIA_SVGS = {
  '15"': `<svg class='nav-dia-ico' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.55' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='9.5'/><circle cx='12' cy='12' r='3'/><path d='M12 2.5v6.5M21 9.1l-6.2 2M17.6 19.7l-3.8-5.3M6.4 19.7l3.8-5.3M3 9.1l6.2 2'/></svg>`,
  '16"': `<svg class='nav-dia-ico' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.55' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='9.5'/><circle cx='12' cy='12' r='2.8'/><path d='M12 2.5v6.7M20.2 7.25l-5.8 3.35M20.2 16.75l-5.8-3.35M12 21.5v-6.7M3.8 16.75l5.8-3.35M3.8 7.25l5.8 3.35'/></svg>`,
  '17"': `<svg class='nav-dia-ico' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.45' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='9.5'/><circle cx='12' cy='12' r='2.6'/><path d='M10.4 2.6l1.6 6.8 1.6-6.8M20.4 7.7l-5.9 3.6 6.9.4M18.6 18.8l-4.9-5-.7 7.1M5.4 18.8l4.9-5 .7 7.1M3.6 7.7l5.9 3.6-6.9.4'/></svg>`,
  '18"': `<svg class='nav-dia-ico' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.35' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='9.5'/><circle cx='12' cy='12' r='2.6'/><path d='M12 2.5v6.9M17.6 4.3l-4.1 5.6M21 9.1l-6.6 2.1M21 14.9l-6.6-2.1M17.6 19.7l-4.1-5.6M12 21.5v-6.9M6.4 19.7l4.1-5.6M3 14.9l6.6-2.1M3 9.1l6.6 2.1M6.4 4.3l4.1 5.6'/></svg>`,
  '19"': `<svg class='nav-dia-ico' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='9.5'/><circle cx='12' cy='12' r='2.4'/><path d='M10.1 2.7l1.2 7.1M13.9 2.7l-1.2 7.1M20.3 7.6l-6.2 3.4M21.4 11.4l-7 .4M18.6 18.8l-5.3-4.6M15.4 20.9l-2.6-6.5M5.4 18.8l5.3-4.6M8.6 20.9l2.6-6.5M3.7 7.6l6.2 3.4M2.6 11.4l7 .4'/></svg>`,
  '20"': `<svg class='nav-dia-ico' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.25' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='9.5'/><circle cx='12' cy='12' r='7.4'/><circle cx='12' cy='12' r='2.5'/><path d='M12 2.5v7M16.8 3.8l-3.5 6M20.2 7.2l-6 3.5M21.5 12h-7M20.2 16.8l-6-3.5M16.8 20.2l-3.5-6M12 21.5v-7M7.2 20.2l3.5-6M3.8 16.8l6-3.5M2.5 12h7M3.8 7.2l6 3.5M7.2 3.8l3.5 6'/></svg>`,
  '21"': `<svg class='nav-dia-ico' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='9.5'/><circle cx='12' cy='12' r='2.6'/><path d='M12 2.5q2 3.2 0 6.9M19.4 6.1q-.6 3.7-4.9 4.7M21.3 14.1q-3.2 2-6.8-.5M16.1 20.6q-3.4-1.4-2.8-6.1M7.9 20.6q-.5-3.7 3.3-6.1M2.7 14.1q2.5-2.8 6.8-.5M4.6 6.1q3.6-.5 4.9 4.7'/></svg>`,
};
const catSubSpec = NAV_DIA_CATS.map(([u, l]) => `<li><a href='${u}'${curNav === u ? " aria-current='page'" : ''}><span>${l} Jantlar</span>${DIA_SVGS[l] || ''}</a></li>`).join('');
  const brandSub = BRANDS.map((b) => {
    const u = `/marka/${b.slug}-jant/`;
    const lf = b.lightLogo ? `assets/brands/${b.slug}-light.webp` : `assets/brands/${b.slug}.webp`;
    return `<li><a href='${u}'${curNav === u ? " aria-current='page'" : ''} aria-label='${esc(b.name)} Jantlar'>${imgTag(lf, b.name, 'lazy')}</a></li>`;
  }).join('');

  const carBrandSub = NAV_CAR_BRANDS.map(([u, l]) => `<li><a href='${u}'${curNav === u ? " aria-current='page'" : ''}>${esc(l)}</a></li>`).join('');
  return `<header class='main-header'><div class='container header-container'>` +
    `<a href='/' class='brand-logo-area'><img src='/assets/logo/janteez-logo-h80.webp' width='290' height='80' alt='JANTEEZ' class='site-logo'></a>` +
    `<nav class='site-nav' id='siteNav' aria-label='Ana menü'>` +
    `<div class='nav-dd'><a href='/kategori/' class='site-nav-link nav-dd-trigger'${isCat ? " aria-current='true'" : ''} aria-haspopup='true' aria-expanded='false'>Kategoriler${ICO.caret}</a>` +
      `<div class='nav-dd-menu nav-dd-cats' aria-label='Jant kategorileri'>` +
        `<div class='nav-dd-col'><span class='nav-dd-col-title'>Üretim &amp; Katalog</span><ul>${catSubProd}</ul></div>` +
        `<div class='nav-dd-col'><span class='nav-dd-col-title'>Jant Ölçüleri</span><ul>${catSubSpec}</ul></div>` +
      `</div></div>` +
    `<div class='nav-dd'><a href='/marka/' class='site-nav-link nav-dd-trigger'${isBrand ? " aria-current='true'" : ''} aria-haspopup='true' aria-expanded='false'>Markalar${ICO.caret}</a>` +
      `<ul class='nav-dd-menu nav-dd-grid nav-dd-brands' aria-label='Jant markaları'>${brandSub}</ul></div>` +
    `<div class='nav-dd'><a href='/araca-gore/' class='site-nav-link nav-dd-trigger'${isFit ? " aria-current='true'" : ''} aria-haspopup='true' aria-expanded='false'>Araca Göre${ICO.caret}</a>` +
      `<div class='nav-dd-menu nav-dd-cars' aria-label='Araç markaları'><span class='nav-dd-col-title'>Araç Markası Seçin</span><ul class='nav-dd-cars-grid'>${carBrandSub}</ul><a href='/araca-gore/' class='nav-dd-cars-all'>Tüm Araçları Gör →</a></div></div>` +
    `<a href='/rehber/' class='site-nav-link'${isGuide ? " aria-current='page'" : ''}>Rehber</a>` +
    `<a href='/hakkimizda/' class='site-nav-link'${isAbout ? " aria-current='page'" : ''}>Hakkımızda</a>` +
    `</nav>` +
    `<div class='header-actions'><a href='/iletisim/' class='btn-header-cta'${isContact ? " aria-current='page'" : ''}>${ICO.phone} <span>İletişim</span></a>` +
    `<button type='button' class='mobile-menu-btn' id='mobileMenuBtn' aria-label='Menüyü aç' aria-expanded='false'>${ICO.menu}</button></div>` +
    `</div></header>`;
}

function footerHtml() {
  const brandLinks = BRANDS.map((b) => `<li><a href='/marka/${b.slug}-jant/'>${esc(b.name)}</a></li>`).join('');
  return `<footer class='template-footer'><div class='container'><div class='footer-top-grid'>` +
    `<div><img src='/assets/logo/janteez-logo-disi-h80.webp' width='290' height='80' alt='JANTEEZ' class='footer-logo' loading='lazy' decoding='async'>` +
      `<p style='line-height:1.65;margin-bottom:14px'>BBS, HRE, Vossen, OZ Racing, Enkei, Rotiform, Arceo ve CMS jantlarında kasa koduna göre uyum kontrolü ve teklif desteği.</p>` +
      `<p>${ICO.phone} <a href='tel:${CONTACT.phoneHref}'>${CONTACT.phone}</a><br>${ICO.mail} <a href='mailto:${CONTACT.email}'>${CONTACT.email}</a></p></div>` +
    `<div><h2 class='footer-heading'>Jant Kategorileri</h2><ul class='footer-link-list'>` +
      `<li><a href='/kategori/forged-jantlar/'>Forged Jantlar</a></li>` +
      `<li><a href='/kategori/flow-forming-jantlar/'>Flow Forming Jantlar</a></li>` +
      `<li><a href='/kategori/dokum-jantlar/'>Döküm Jantlar</a></li>` +
      `<li><a href='/kategori/18-inc-jantlar/'>18 İnç Jantlar</a></li>` +
      `<li><a href='/kategori/19-inc-jantlar/'>19 İnç Jantlar</a></li>` +
      `<li><a href='/kategori/20-inc-jantlar/'>20 İnç Jantlar</a></li>` +
      `<li><a href='/araca-gore/'>Araca Göre Jant</a></li>` +
    `</ul></div>` +
    `<div><h2 class='footer-heading'>Markalar</h2><ul class='footer-link-list'>${brandLinks}</ul></div>` +
    `<div><h2 class='footer-heading'>Rehber &amp; Kurumsal</h2><ul class='footer-link-list'>` +
      `<li><a href='/rehber/'>Jant Rehberi</a></li>` +
      `<li><a href='/rehber/jant-secimi/'>Jant Nasıl Seçilir?</a></li>` +
      `<li><a href='/rehber/orijinal-replika-jant-farki/'>Orijinal ve Replika Farkı</a></li>` +
      `<li><a href='/rehber/jant-fiyatlari/'>Jant Takımı Fiyatları</a></li>` +
      `<li><a href='/hakkimizda/'>Hakkımızda</a></li>` +
      `<li><a href='/iletisim/'>İletişim &amp; Teklif Formu</a></li>` +
    `</ul><dl class='footer-contact-dl'><dt>Çalışma Saatleri</dt><dd>${CONTACT.hours.join('<br>')}</dd></dl></div>` +
    `</div><div class='footer-bottom-bar'><p>&copy; 2026 JANTEEZ Wheels. Tüm hakları saklıdır. janteez.com</p><p>${CONTACT.legal}</p></div></div></footer>`;
}

const FONT_HEAD_HTML =
  `<link rel='preload' href='/assets/fonts/libre-franklin-tr-var.woff2' as='font' type='font/woff2' crossorigin>` +
  `<link rel='preload' href='/assets/fonts/unbounded-tr-var.woff2' as='font' type='font/woff2' crossorigin>` +
  `<style>` +
  `@font-face{font-family:'Libre Franklin';font-style:normal;font-weight:400 900;font-display:swap;src:url('/assets/fonts/libre-franklin-tr-var.woff2') format('woff2')}` +
  `@font-face{font-family:'Libre Franklin Fallback';src:local('Arial'),local('Helvetica Neue');size-adjust:103.77%;ascent-override:93.09%;descent-override:23.71%;line-gap-override:0%}` +
  `@font-face{font-family:'Unbounded';font-style:normal;font-weight:400 900;font-display:swap;src:url('/assets/fonts/unbounded-tr-var.woff2') format('woff2')}` +
  `@font-face{font-family:'Unbounded Fallback';src:local('Arial Bold'),local('Arial'),local('Helvetica Neue Bold'),local('Helvetica Neue');size-adjust:127.64%;ascent-override:77.95%;descent-override:19.19%;line-gap-override:0%}` +
  `</style>`;

function layout({ urlPath, title, desc, css = [], body, ldList = [], js = [], preload = '', ogImage = '/assets/wheels-v2/bbs-chr/1.webp', nav = '', noIndex = false }) {
  const fullTitle = title.includes('JANTEEZ') ? title : `${title} | JANTEEZ`;
  const robots = noIndex ? `<meta name='robots' content='noindex'>` : '';
  const canon = noIndex ? '' : `<link rel='canonical' href='${SITE}${urlPath}'>`;
  const preloadTag = preload ? `<link rel='preload' as='image' href='${preload}' fetchpriority='high'>` : '';
  const cssTags = [`/css/base.css?v=${VER}`, ...css.map((c) => `/css/${c}.css?v=${VER}`)]
    .map((u) => `<link rel='stylesheet' href='${u}'>`).join('');
  const jsTags = [`/js/nav.js?v=${VER}`, ...js.map((j) => `/js/${j}.js?v=${VER}`)]
    .map((u) => `<script type='module' src='${u}'></script>`).join('');
  const ldTags = ldList.map(ldScript).join('');
  return `<!doctype html>
<html lang='tr'>
<head>
<meta charset='utf-8'>
<meta name='viewport' content='width=device-width,initial-scale=1'>
<title>${esc(fullTitle)}</title>
<meta name='description' content='${esc(desc)}'>
${robots}${canon}
<meta property='og:type' content='website'><meta property='og:locale' content='tr_TR'><meta property='og:site_name' content='JANTEEZ'>
<meta property='og:title' content='${esc(fullTitle)}'><meta property='og:description' content='${esc(desc)}'><meta property='og:url' content='${SITE}${urlPath}'><meta property='og:image' content='${SITE}${ogImage}'>
<meta name='theme-color' content='#0B0F15'>
<link rel='icon' href='/assets/logo/icon-32.png' sizes='32x32' type='image/png'><link rel='apple-touch-icon' href='/assets/logo/icon-192.png'>
${FONT_HEAD_HTML}${preloadTag}${cssTags}
${ldTags}
</head>
<body>
${headerHtml(nav)}
<main id='icerik'>
${body}
</main>
${footerHtml()}
${jsTags}
</body>
</html>`;
}

const writtenUrls = [];
function savePage(urlPath, html) {
  let file;
  if (urlPath === '/') file = path.join(PUB, 'index.html');
  else if (/\.(html|xml)$/.test(urlPath)) file = path.join(PUB, urlPath.replace(/^\//, ''));
  else file = path.join(PUB, urlPath.replace(/^\/|\/$/g, ''), 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html, 'utf8');
  writtenUrls.push(urlPath);
}

function wheelCard(w, eager = false) {
  const t = TECHS[w.tech];
  return `<li data-brand='${w.brandSlug}' data-tech='${w.tech}' data-dmin='${w.diaMin}' data-dmax='${w.diaMax}' data-kg='${w.kg}'>` +
    `<article class='wheel-card'>` +
    `<span class='wheel-card-badge ${t.badge}'>${t.short}</span>` +
    `<a href='${w.url}' class='wheel-card-img'>${imgTag(w.images[0], `${w.full} jant`, eager ? 'eager' : 'lazy')}</a>` +
    `<h3><a href='${w.url}'>${esc(w.full)}</a></h3>` +
    `<p class='wheel-card-specs'>${w.diaText} · ${w.pcd} · ${fmtKg(w.kg)} kg</p>` +
    `<div class='wheel-card-actions'><a href='${w.url}' class='btn-card-details'>İncele</a><a href='${w.url}#talep' class='btn-card-quote'>Teklif Al</a></div>` +
    `</article></li>`;
}
function wheelGrid(ws, eagerCount = 4) {
  return `<ul class='wheel-grid'>${ws.map((w, i) => wheelCard(w, i < eagerCount)).join('')}</ul>`;
}
function cleanForm(waIntro, inner, btnLabel) {
  return `<form class='j-form' data-wa='${esc(waIntro)}' novalidate>${inner}<p class='j-form-err' aria-live='polite'></p><button class='btn-volt' type='submit'>${ICO.wa} ${esc(btnLabel)}</button></form>`;
}
function field(label, control) {
  return `<label class='j-field'><span>${esc(label)}</span>${control}</label>`;
}
const TEL_INPUT = `<input name='tel' type='tel' data-l='Telefon' required autocomplete='tel' inputmode='numeric' maxlength='11' placeholder='05XXXXXXXXX' pattern='[0-9]{10,11}' title='Sadece rakam giriniz (en fazla 11 hane)'>`;

function catSeoBox(parsed, fallbackTitle = 'Detaylı Bilgi') {
  const secs = parsed.sections;
  if (!secs.length) return '';
  const first = secs[0];
  const firstParas = [...first.rawBody.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => m[1].trim());
  const hasLeadP = first.rawBody.trim().startsWith('<p>') && firstParas.length > 0;
  const visibleHtml = hasLeadP ? `<p>${rewriteLinks(firstParas[0])}</p>` : '';
  const firstRemainderRaw = hasLeadP ? first.rawBody.replace(/^\s*<p>[\s\S]*?<\/p>\s*/, '').trim() : first.rawBody.trim();
  const firstRemainderHtml = firstRemainderRaw ? styleTables(rewriteLinks(firstRemainderRaw)) : '';
  const otherSecsHtml = secs.slice(1).map((s) => `<h2>${esc(s.heading)}</h2>${s.bodyHtml}`).join('\n');
  const moreHtml = (firstRemainderHtml + otherSecsHtml).trim();
  if (!moreHtml) {
    return `<section class='cat-seo-panel' aria-labelledby='s-cat-text'><h2 id='s-cat-text'>${esc(first.heading || fallbackTitle)}</h2><div class='cat-seo-body'>${visibleHtml}</div></section>`;
  }
  return `<section class='cat-seo-panel' aria-labelledby='s-cat-text'>` +
    `<h2 id='s-cat-text'>${esc(first.heading || fallbackTitle)}</h2>` +
    `<div class='cat-seo-body'>${visibleHtml}` +
    `<div class='cat-seo-more' id='catSeoMore' aria-hidden='true'><div class='cat-seo-more-inner'>${moreHtml}</div></div>` +
    `</div>` +
    `<button type='button' class='cat-seo-toggle' aria-expanded='false' aria-controls='catSeoMore' data-more='Daha fazlasını oku...' data-less='Daha az göster'><span>Daha fazlasını oku...</span><svg class='cat-seo-caret' viewBox='0 0 24 24' aria-hidden='true'><polyline points='6 9 12 15 18 9'/></svg></button>` +
    `</section>`;
}

function ctaBox(heading, text, btnHref = '/iletisim/', btnText = 'Fitment Danışmanına Sor', extraBtn = '') {
  return `<div class='cta-dark-box'><h2>${esc(heading)}</h2><p>${esc(text)}</p><div class='cta-actions'><a href='${btnHref}' class='btn-volt'>${esc(btnText)}</a>${extraBtn}</div></div>`;
}

function catSidebar(curUrl, mode = 'cat', diaBrands = null, diaLabel = '') {
  const catLinks = [
    ['/kategori/tum-jantlar/', 'Tüm Jantlar', mode === 'all' ? " data-filter-brand='all'" : ''],
    ['/kategori/forged-jantlar/', 'Forged Jantlar', ''],
    ['/kategori/flow-forming-jantlar/', 'Flow Forming Jantlar', ''],
    ['/kategori/dokum-jantlar/', 'Döküm Jantlar', ''],
  ].map(([u, l, attr]) => `<a href='${u}' class='filter-pill'${curUrl === u ? " aria-current='page'" : ''}${attr}>${l}</a>`).join('');

  const specLinks = NAV_DIA_CATS.map(([u, l]) => `<a href='${u}' class='filter-pill'${curUrl === u ? " aria-current='page'" : ''}>${l}</a>`).join('');
  const pcdLinks = NAV_PCD_CATS.map(([u, l]) => `<a href='${u}' class='filter-pill'${curUrl === u ? " aria-current='page'" : ''} data-filter-pcd='${l}'>${l}</a>`).join('');

  if (mode === 'all' || mode === 'brand') {
    const brandLinks = [`<a href='/kategori/tum-jantlar/' class='filter-pill'${curUrl === '/kategori/tum-jantlar/' ? " aria-current='page'" : ''} data-filter-brand='all'>Tüm Jantlar</a>`]
      .concat(BRANDS.map((b) => {
        const u = `/marka/${b.slug}-jant/`;
        return `<a href='${u}' class='filter-pill'${curUrl === u ? " aria-current='page'" : ''} data-filter-brand='${b.slug}'>${esc(b.name)} Jantlar</a>`;
      })).join('');
    const styleLinks = [
      ['/kategori/forged-jantlar/', 'Forged Jantlar', 'forged'],
      ['/kategori/flow-forming-jantlar/', 'Flow Forming Jantlar', 'flow'],
      ['/kategori/dokum-jantlar/', 'Döküm Jantlar', 'cast'],
    ].map(([u, l, t]) => `<a href='${u}' class='filter-pill'${curUrl === u ? " aria-current='page'" : ''} data-filter-tech='${t}'>${l}</a>`).join('');
    return `<aside class='catalog-sidebar' aria-label='Filtrele'>` +
      `<div class='sidebar-heading'>Markalar</div><div class='filter-pills'>${brandLinks}</div>` +
      `<div class='sidebar-heading sidebar-heading-sub'>Üretim Tarzı</div><div class='filter-pills'>${styleLinks}</div>` +
      `<div class='sidebar-heading sidebar-heading-sub'>Jant Ölçüleri</div><div class='filter-pills sidebar-pill-grid'>${specLinks}</div>` +
      `<div class='sidebar-heading sidebar-heading-sub'>Bijon Aralığı</div><div class='filter-pills sidebar-pill-grid'>${pcdLinks}</div>` +
      `<a href='/iletisim/' class='btn-volt sidebar-cta'>${ICO.gear} Araca Göre Uyum Sor</a>` +
      `<a href='/kategori/tum-jantlar/' class='sidebar-reset' id='sidebarReset'>Filtreleri Temizle</a>` +
      `</aside>`;
  }

  const diaBrandSection = (diaBrands && diaBrands.length)
    ? `<div class='sidebar-heading sidebar-heading-sub'>${esc(diaLabel)}</div><div class='filter-pills'>${diaBrands.map((b) => `<a href='/marka/${b.slug}-jant/' class='filter-pill' data-filter-brand='${b.slug}'>${esc(b.name)}</a>`).join('')}</div>`
    : '';

  return `<aside class='catalog-sidebar' aria-label='Kategoriler'>` +
    `<div class='sidebar-heading'>Kategoriler</div><div class='filter-pills'>${catLinks}<a href='/marka/' class='filter-pill'>Tüm Markalar</a></div>` +
    `<div class='sidebar-heading sidebar-heading-sub'>Jant Ölçüleri</div><div class='filter-pills sidebar-pill-grid'>${specLinks}</div>` +
    `<div class='sidebar-heading sidebar-heading-sub'>Bijon Aralığı</div><div class='filter-pills sidebar-pill-grid'>${pcdLinks}</div>` +
    diaBrandSection +
    `<a href='/iletisim/' class='btn-volt sidebar-cta'>${ICO.gear} Araca Göre Uyum Sor</a>` +
    `</aside>`;
}

const FIT_BRAND_LIST = [
  'BMW', 'Mercedes', 'Audi', 'Volkswagen', 'Cupra', 'Seat',
  'Porsche', 'Ferrari', 'Honda', 'Renault', 'Fiat', 'Citroen', 'Tesla',
];
function fitSidebar(curUrl) {
  const caret = `<svg class='fit-caret' viewBox='0 0 24 24' aria-hidden='true'><polyline points='6 9 12 15 18 9'/></svg>`;
  const groups = FIT_BRAND_LIST.map((b) =>
    `<div class='fit-brand-group' data-car-brand='${esc(b)}'>` +
      `<button type='button' class='filter-pill fit-brand-btn' aria-expanded='false'><span>${esc(b)}</span>${caret}</button>` +
      `<div class='fit-brand-models'><div class='fit-brand-models-inner'></div></div>` +
    `</div>`
  ).join('');
  return `<aside class='catalog-sidebar' aria-label='Araç listesi'><div class='sidebar-heading'>Araca Göre Jant</div><div class='filter-pills'><a href='/araca-gore/' class='filter-pill'${curUrl === '/araca-gore/' ? " aria-current='page'" : ''}>Tüm Araçlar</a>${groups}</div><a href='/iletisim/' class='btn-volt sidebar-cta'>${ICO.gear} Kasa Kodu İle Sor</a></aside>`;
}

function diaSpan(ws) {
  const a = Math.min(...ws.map((w) => w.diaMin));
  const b = Math.max(...ws.map((w) => w.diaMax));
  return a === b ? `${a} inç` : `${a}–${b} inç`;
}
function kgSpan(ws) {
  const s = [...ws].sort((x, y) => x.kg - y.kg);
  if (!s.length) return '';
  if (s.length === 1) return s[0].weightText;
  return `${fmtKg(s[0].kg)} – ${fmtKg(s[s.length - 1].kg)} kg`;
}
function pcdSet(ws) {
  return [...new Set(ws.flatMap((w) => w.pcds))].sort().join(' · ');
}

// ---------------------------------------------------------------- 1) HOMEPAGE (/)
{
  const art = articles.home;
  const p = parseArticleBody(art.rawBody);
  const capAll = [15, 16, 17, 18, 19, 20].map((d) => `<option>${d} inç</option>`).join('');
  const heroForm = cleanForm('JANTEEZ Ana Sayfa Fitment Talebi',
    `<div class='j-form-row'>${field('Araç Markası', `<select name='marka' data-l='Araç Markası' data-car-make required><option value=''>Marka Seçin</option>${VehOpts}<option value='Diğer'>Diğer</option></select>`)}${field('Model / Kasa Kodu', `<select name='model' data-l='Model / Kasa' data-car-model required disabled><option value=''>Önce Marka Seçin</option></select>`)}</div>` +
    `<div class='j-form-row'>${field('Hedef Çap', `<select name='cap' data-l='Hedef Çap'><option value=''>Tüm Çaplar (15"-20")</option>${capAll}</select>`)}${field('Telefon', TEL_INPUT)}</div>`,
    'Gönder'
  );

  const marqueeOne = BRANDS.map((b) => `<a href='/marka/${b.slug}-jant/' class='marquee-brand' aria-label='${esc(b.name)} Jantlar'>${imgTag(`assets/brands/${b.slug}.webp`, b.name, 'eager')}</a>`).join('');
  const marqueeDup = BRANDS.map((b) => `<a href='/marka/${b.slug}-jant/' class='marquee-brand' tabindex='-1' aria-hidden='true'>${imgTag(`assets/brands/${b.slug}.webp`, '', 'eager')}</a>`).join('');
  const brandBadges = BRANDS.map((b) => `<a href='/marka/${b.slug}-jant/' class='brand-box-badge' aria-label='${esc(b.name)} Jantlar'>${imgTag(`assets/brands/${b.slug}.webp`, b.name, 'lazy')}</a>`).join('');

  const promoCards = ['forged', 'flow', 'cast'].map((k) => {
    const t = TECHS[k];
    const rb = t.ribbon ? ` ${t.ribbon}` : '';
    return `<a href='/kategori/${t.slug}/' class='promo-card'><div class='promo-ribbon'><span class='ribbon-line${rb}'></span><span class='ribbon-line${rb}'></span><span class='ribbon-line${rb}'></span></div>` +
      `<div class='promo-head'><span class='promo-kicker'>${esc(t.homeKicker)}</span><h3>${esc(t.title)}</h3><p class='promo-desc'>${esc(t.def)}</p></div>` +
      `<div class='promo-image-box'>${imgTag(t.heroImg, t.title, 'eager')}</div>` +
      `<div class='promo-meta-footer'><span>Jantları Gör →</span></div></a>`;
  }).join('');

  const featuredIds = ['bbs-fir', 'bbs-chr', 'hre-p101', 'hre-ff10', 'vossen-hf5', 'oz-ultraleggera', 'enkei-rpf1', 'arceo-roma'];
  const featuredWheels = featuredIds.map((id) => WHEEL_BY_ID[id]).filter(Boolean);

  const secBrands = p.sections[0];
  const secStart = p.sections[1];
  const secMethod = p.sections[2];
  const secBuy = p.sections[3];
  const brandTableHtml = secBrands
    ? secBrands.bodyHtml.replace("class='spec-table-wrap'", "class='home-table-wrap'").replace("class='spec-table'", '')
    : '';
  const editorialCards = [secStart, secMethod, secBuy].filter(Boolean).map((s) => {
    const body = s.bodyHtml.replace('<ol>', "<ol class='home-steps-list'>");
    return `<article class='home-editorial-card'><h2>${esc(s.heading)}</h2>${body}</article>`;
  }).join('');

  const guidePreviewIds = ['choose', 'method', 'pcd', 'genuine'];
  const guidePreviews = guidePreviewIds.map((gid) => {
    const ga = articles[gid];
    return `<a href='${ga.url}' class='guide-preview-card'><span class='guide-tag'>Jant Rehberi</span><h3>${esc(ga.h1)}</h3><p>${esc(ga.desc)}</p><span class='guide-more'>İncele →</span></a>`;
  }).join('');

  const homeBody = `
<section class='hero-template-wrap'>
  <div class='hero-video-bg-container' id='heroVideoBox' data-poster='/assets/wheels-v2/bbs-chr/1.webp'>
    <div class='hero-video-overlay'></div>
  </div>
  <div class='container hero-content-relative'>
    <div>
      <h1 class='hero-headline'>PREMİUM VE PERFORMANS<br><span class='highlight'>JANTLARI</span></h1>
      <p class='hero-subtext'>Premium ve performans jantları, aracın görünümünü ve yol tutuşunu birlikte değiştiren alaşım jantlardır. JANTEEZ, seçkin jant markalarını tek yerde sunan uzman perakende platformudur.</p>
      <div class='hero-quick-links'>
        <a href='/kategori/forged-jantlar/' class='hero-pill-link'>Forged Jantlar</a>
        <a href='/kategori/flow-forming-jantlar/' class='hero-pill-link'>Flow Forming Jantlar</a>
        <a href='/kategori/dokum-jantlar/' class='hero-pill-link'>Döküm Jantlar</a>
        <a href='/araca-gore/' class='hero-pill-link'>Araca Göre Jant</a>
      </div>
    </div>
    <aside class='hero-selector-card' aria-labelledby='h-quick'>
      <h2 id='h-quick'>Aracınıza Özel Jantı Bulun</h2>
      <p>Aracınızın markasını, modelini (kasa kodunu) ve sorgulamak istediğiniz jantın çap ölçüsünü seçin, uyumu kontrol edilmiş jant takımı teklifimizi size iletelim.</p>
      ${heroForm}
    </aside>
  </div>
</section>

<section class='brand-marquee-strip' aria-label='Jant markaları'>
  <div class='brand-marquee-viewport'>
    <div class='brand-marquee-track'>
      <div class='brand-marquee-group'>${marqueeOne}${marqueeDup}</div>
      <div class='brand-marquee-group' aria-hidden='true'>${marqueeDup}${marqueeDup}</div>
    </div>
  </div>
</section>

<section class='section-block' aria-labelledby='s-cols'>
  <div class='container'>
    <div class='section-header-centered'>
      <h2 class='section-heading-title' id='s-cols'>Üretim Teknolojisine Göre Jantlar</h2>
      <p class='section-heading-subtitle'>Sürüş karakterinize ve ağırlık hedefinize göre forged, flow forming ve döküm jantlar.</p>
    </div>
    <div class='promo-triplet-grid'>${promoCards}</div>
  </div>
</section>

<section class='section-block featured-section' aria-labelledby='s-feat'>
  <div class='container'>
    <div class='section-header-centered'>
      <h2 class='section-heading-title' id='s-feat'>Öne Çıkan Jantlar</h2>
      <p class='section-heading-subtitle'>Üretici ölçü, bijon (PCD) ve ağırlık verileriyle karşılaştırılabilir modeller.</p>
    </div>
    <div class='cat-pill-row'>
      <a href='/kategori/tum-jantlar/' class='cat-pill dark'>Tüm Jantlar</a>
      <a href='/kategori/15-inc-jantlar/' class='cat-pill'>15"<svg class='dia-wheel-ico' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.55' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='9.5'/><circle cx='12' cy='12' r='3'/><path d='M12 2.5v6.5M21 9.1l-6.2 2M17.6 19.7l-3.8-5.3M6.4 19.7l3.8-5.3M3 9.1l6.2 2'/></svg></a>
      <a href='/kategori/16-inc-jantlar/' class='cat-pill'>16"<svg class='dia-wheel-ico' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.55' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='9.5'/><circle cx='12' cy='12' r='2.8'/><path d='M12 2.5v6.7M20.2 7.25l-5.8 3.35M20.2 16.75l-5.8-3.35M12 21.5v-6.7M3.8 16.75l5.8-3.35M3.8 7.25l5.8 3.35'/></svg></a>
      <a href='/kategori/17-inc-jantlar/' class='cat-pill'>17"<svg class='dia-wheel-ico' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.45' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='9.5'/><circle cx='12' cy='12' r='2.6'/><path d='M10.4 2.6l1.6 6.8 1.6-6.8M20.4 7.7l-5.9 3.6 6.9.4M18.6 18.8l-4.9-5-.7 7.1M5.4 18.8l4.9-5 .7 7.1M3.6 7.7l5.9 3.6-6.9.4'/></svg></a>
      <a href='/kategori/18-inc-jantlar/' class='cat-pill'>18"<svg class='dia-wheel-ico' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.35' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='9.5'/><circle cx='12' cy='12' r='2.6'/><path d='M12 2.5v6.9M17.6 4.3l-4.1 5.6M21 9.1l-6.6 2.1M21 14.9l-6.6-2.1M17.6 19.7l-4.1-5.6M12 21.5v-6.9M6.4 19.7l4.1-5.6M3 14.9l6.6-2.1M3 9.1l6.6 2.1M6.4 4.3l4.1 5.6'/></svg></a>
      <a href='/kategori/19-inc-jantlar/' class='cat-pill'>19"<svg class='dia-wheel-ico' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='9.5'/><circle cx='12' cy='12' r='2.4'/><path d='M10.1 2.7l1.2 7.1M13.9 2.7l-1.2 7.1M20.3 7.6l-6.2 3.4M21.4 11.4l-7 .4M18.6 18.8l-5.3-4.6M15.4 20.9l-2.6-6.5M5.4 18.8l5.3-4.6M8.6 20.9l2.6-6.5M3.7 7.6l6.2 3.4M2.6 11.4l7 .4'/></svg></a>
      <a href='/kategori/20-inc-jantlar/' class='cat-pill'>20"<svg class='dia-wheel-ico' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.25' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='9.5'/><circle cx='12' cy='12' r='7.4'/><circle cx='12' cy='12' r='2.5'/><path d='M12 2.5v7M16.8 3.8l-3.5 6M20.2 7.2l-6 3.5M21.5 12h-7M20.2 16.8l-6-3.5M16.8 20.2l-3.5-6M12 21.5v-7M7.2 20.2l3.5-6M3.8 16.8l6-3.5M2.5 12h7M3.8 7.2l6 3.5M7.2 3.8l3.5 6'/></svg></a>
      <a href='/kategori/21-inc-jantlar/' class='cat-pill'>21"<svg class='dia-wheel-ico' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><circle cx='12' cy='12' r='9.5'/><circle cx='12' cy='12' r='2.6'/><path d='M12 2.5q2 3.2 0 6.9M19.4 6.1q-.6 3.7-4.9 4.7M21.3 14.1q-3.2 2-6.8-.5M16.1 20.6q-3.4-1.4-2.8-6.1M7.9 20.6q-.5-3.7 3.3-6.1M2.7 14.1q2.5-2.8 6.8-.5M4.6 6.1q3.6-.5 4.9 4.7'/></svg></a>
    </div>
    ${wheelGrid(featuredWheels, 4)}
    <div class='btn-center-wrap'><a href='/marka/' class='btn-volt'>Tüm Markaları ve Jantları Gör</a></div>
  </div>
</section>

<section class='section-block home-editorial-section' aria-labelledby='s-brand-cmp'>
  <div class='container'>
    <div class='section-header-centered'>
      <h2 class='section-heading-title' id='s-brand-cmp'>${esc(secBrands.heading)}</h2>
      <p class='section-heading-subtitle'>Katalogda sekiz üretici var. Her biri farklı bir ihtiyaca cevap verir.</p>
    </div>
    ${brandTableHtml.replace(/<p>[\s\S]*?<\/p>/, '')}
    <div class='home-editorial-grid'>${editorialCards}</div>
  </div>
</section>

<section class='brands-banner-strip' aria-labelledby='s-brands'>
  <div class='container brands-container-grid'>
    <div class='brand-text-col'>
      <h2 id='s-brands'>8 Dünya Markası Tek Platformda</h2>
      <p>BBS, HRE, Vossen, OZ Racing, Enkei, Rotiform, Arceo ve CMS modellerini aynı ölçütlerle karşılaştırın.</p>
    </div>
    <div class='brand-logos-row'>${brandBadges}</div>
  </div>
</section>

<section class='section-block' aria-labelledby='s-guides'>
  <div class='container'>
    <div class='section-header-centered'>
      <h2 class='section-heading-title' id='s-guides'>Jant Rehberi</h2>
      <p class='section-heading-subtitle'>Ölçü okuma, üretim farkları, bijon aralığı ve orijinallik kontrolü.</p>
    </div>
    <div class='guide-preview-grid'>${guidePreviews}</div>
    <div class='btn-center-wrap'><a href='/rehber/' class='btn-volt'>Tüm Rehberleri İncele</a></div>
  </div>
</section>`;

  const siteLd = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE}/#website`, name: 'JANTEEZ', url: `${SITE}/`, inLanguage: 'tr-TR', publisher: ORG_REF };
  savePage('/', layout({
    urlPath: '/', title: art.title, desc: art.desc, css: ['home'], body: homeBody,
    ldList: [ORG_LD, siteLd], js: ['home', 'form'], preload: '/assets/wheels-v2/bbs-fir/1.webp', nav: '/',
  }));
}

// ---------------------------------------------------------------- 2) 14 CATEGORY PAGES (/kategori/*)
function makeDiameterArticle(dia, title, desc, intro, sectionsHtml) {
  const ws = WHEELS.filter((w) => dia >= w.diaMin && dia <= w.diaMax);
  const rows = ws.map((w) => `<tr><td><a href="#${w.artId}">${esc(w.full)}</a></td><td>${TECHS[w.tech].short}</td><td>${esc(w.pcds.join(', '))}</td><td>${esc(w.finish.replace(/\s*\/\s*/g, ', '))}</td></tr>`).join('');
  const tableHtml = `<div class="t"><table><thead><tr><th>Model</th><th>Üretim</th><th>Bijon aralığı</th><th>Yüzey</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  const id = `d${dia}`;
  const url = `/kategori/${dia}-inc-jantlar/`;
  idToUrl[id] = url;
  articles[id] = { id, url, title, desc, h1: `${dia} İnç Jantlar`, rawBody: `<p>${intro}</p>\n${tableHtml}\n${sectionsHtml}` };
}

makeDiameterArticle(
  15,
  '15 İnç Jant Modelleri: Kompakt ve Hafif Spor',
  '15 inç jant modellerini marka, bijon aralığı ve kullanım amacına göre inceleyin. Küçük sınıf ve hafif spor araçlarda konfor ile tepki avantajlarını görün.',
  '15 inç, yüksek lastik yanağı sayesinde şehir içi konforunu koruyan ve düşük dönme ağırlığıyla hafif spor araçlarda canlı tepki veren kompakt bir çaptır.',
  `<h2>15 inç hangi araçlara uygundur?</h2>
<p>15 inç ölçüsü, küçük sınıf hatchback araçlarda, dört bijonlu klasik projelerde ve kışlık ikinci jant-lastik takımlarında tercih edilir. Araç el kitabınızda bu çap yer alıyorsa lastik kesitini aynı sayfadan doğrulayın; farklı bir çaptan geçiş yapıyorsanız <a href="#upsize">jant büyütme adımlarını</a> kontrol edin.</p>
<h2>16 inçe geçmek gerekir mi?</h2>
<p>Büyük fren kaliperi takılı değilse ve önceliğiniz darbe sönümleme ile hafiflikse 15 inç yeterli bir dengedir. Daha geniş model seçeneği ve modern oranlar arıyorsanız <a href="#d16">16 inç jant modellerine</a> göz atabilirsiniz.</p>`
);

makeDiameterArticle(
  16,
  '16 İnç Jant Modelleri: Günlük ve Kışlık Takım',
  '16 inç jant modellerini marka, üretim yöntemi ve bijon aralığına göre karşılaştırın. Günlük sürüş ve kışlık takım için en dengeli ölçüleri keşfedin.',
  '16 inç, şehir içi çukur ve kasis darbelerini sönümleyen yüksek lastik yanağıyla günlük sürüş ve kışlık ikinci takım için en pratik jant ölçüsüdür.',
  `<h2>16 inç hangi araçlara uygundur?</h2>
<p>16 inç ölçüsü, Fiat Egea, Renault Clio, Volkswagen Polo, Honda Jazz/City ve kompakt sedan/hatchback araçlarda yaygın olarak kullanılır. Kasa kodunuza göre uyumlu alternatifleri görmek için <a href="#fit">araca göre jant</a> bölümünden ilerleyebilirsiniz.</p>
<h2>Kışlık takım için neden 16 inç tercih edilir?</h2>
<p>Daha yüksek lastik yanağı soğuk havada jant kenarını korur, kış lastiği maliyetini düşürür ve kar zinciri boşluğuna yardımcı olur. Daha sportif bir duruş ve daha geniş model yelpazesi için <a href="#d17">17 inç jant modellerine</a> geçebilirsiniz.</p>`
);

makeDiameterArticle(
  17,
  '17 İnç Jant Modelleri: Konfor ve Sportif Denge',
  '17 inç jant modellerini BBS, OZ Racing, Enkei, Arceo ve CMS seçenekleriyle karşılaştırın. Kompakt araçlarda konfor ile görünüm dengesini görün.',
  '17 inç, günlük sürüş konforundan ödün vermeden daha net direksiyon tepkisi ve daha dolu çamurluk görünümü sunan dengeli bir jant ölçüsüdür.',
  `<h2>17 inç hangi araçlara uygundur?</h2>
<p>17 inç, Volkswagen Golf, Audi A3, Honda Civic, Seat Leon ve kompakt SUV modellerinde hem dört mevsim hem yazlık performans takımı olarak sıkça tercih edilir. Aracınızın bijon aralığına göre modelleri <a href="#all">tüm jantlar kataloğunda</a> filtreleyebilirsiniz.</p>
<h2>18 inçe geçmek gerekir mi?</h2>
<p>Bozuk şehir yollarında yanak kalınlığını korumak istiyorsanız 17 inç güçlü bir dengedir. Daha keskin görsel duruş ve daha büyük fren boşluğu öncelikliyse <a href="#d18">18 inç jant modellerini</a> karşılaştırın.</p>`
);

makeDiameterArticle(
  21,
  '21 İnç Jant Modelleri: Premium Sedan, Coupe ve SUV',
  '21 inç premium ve dövme jant modellerini BBS, HRE ve Vossen seçenekleriyle karşılaştırın. Büyük gövdeli sedan, coupe ve SUV uyumu hakkında bilgi alın.',
  '21 inç, büyük gövdeli performans sedan, coupe ve üst sınıf SUV modellerinde maksimum çamurluk doluluğu ve büyük fren kaliperi boşluğu sunan özel sipariş ölçüsüdür.',
  `<h2>21 inç hangi araçlarda tercih edilir?</h2>
<p>21 inç jantlar; BMW X5/X6/7 Serisi, Mercedes GLE/S Serisi, Audi Q8/RS6, Porsche Cayenne/Taycan/Panamera ve Tesla Model Y Performance gibi yüksek aks yüküne sahip büyük gövdeli araçlarda özel sipariş olarak tercih edilir.</p>
<h2>21 inçte nelere dikkat edilmelidir?</h2>
<p>Bu çapta lastik yanağı inceldiği için yüksek darbe dayanımı ve doğru yük kapasitesi kritik önem taşır. Dövme (forged) ve flow forming üretim sınıfları, ağırlık artırmadan yüksek dayanım sağlar. Öncesinde kasa kodu, fren paketi ve çamurluk boşluğu mutlaka doğrulanmalıdır.</p>`
);

const CAT_CONFIGS = [
  { artId: 'cats', mode: 'hub' },
  { artId: 'all', mode: 'all', js: ['catalog'] },
  { artId: 'forged', mode: 'wheels', wheels: WHEELS.filter((w) => w.tech === 'forged') },
  { artId: 'flow', mode: 'wheels', wheels: WHEELS.filter((w) => w.tech === 'flow') },
  { artId: 'cast', mode: 'wheels', wheels: WHEELS.filter((w) => w.tech === 'cast') },
  { artId: 'd15', mode: 'spec' },
  { artId: 'd16', mode: 'spec' },
  { artId: 'd17', mode: 'spec' },
  { artId: 'd18', mode: 'spec' },
  { artId: 'd19', mode: 'spec' },
  { artId: 'd20', mode: 'spec' },
  { artId: 'd21', mode: 'spec' },
  { artId: 'p112', mode: 'spec' },
  { artId: 'p114', mode: 'spec' },
  { artId: 'p120', mode: 'spec' },
];

for (const cfg of CAT_CONFIGS) {
  const art = articles[cfg.artId];
  const p = parseArticleBody(art.rawBody);
  const crumb = art.url === '/kategori/'
    ? [['Ana Sayfa', '/'], ['Kategoriler', art.url]]
    : [['Ana Sayfa', '/'], ['Kategoriler', '/kategori/'], [art.h1, art.url]];

  let ws = [];
  if (cfg.mode === 'all') ws = WHEELS;
  else if (cfg.mode === 'wheels') ws = [...cfg.wheels].sort((a, b) => a.kg - b.kg);
  else if (cfg.mode === 'spec') {
    const tableRefIds = [...new Set([...(p.leadTableRaw || '').matchAll(/href="#([^"]+)"/g)].map((m) => m[1]))];
    ws = tableRefIds.map((rid) => WHEEL_BY_ART[rid]).filter(Boolean);
  }

  let mainGrid = '';
  let entries = [];
  let metricsHtml = '';
  let leadTableSection = '';

  if (cfg.mode === 'hub') {
    const cards = ['forged', 'flow', 'cast'].map((k) => {
      const t = TECHS[k];
      const tws = WHEELS.filter((w) => w.tech === k);
      return `<li><article class='wheel-card'><a href='/kategori/${t.slug}/' class='wheel-card-img'>${imgTag(t.heroImg, t.title, 'eager')}</a>` +
        `<h3><a href='/kategori/${t.slug}/'>${t.title}</a></h3>` +
        `<p class='wheel-card-specs'>${tws.length} Model · ${diaSpan(tws)}</p>` +
        `<p class='cat-hub-desc'>${esc(t.def)}</p>` +
        `<div class='wheel-card-actions'><a href='/kategori/${t.slug}/' class='btn-card-quote'>Jantları Gör</a></div></article></li>`;
    }).join('');
    mainGrid = `<section class='section-block' aria-labelledby='s-cgrid'><h2 class='section-heading-title' id='s-cgrid' style='font-size:1.35rem;margin-bottom:18px'>Üretim Teknolojisine Göre Jantlar</h2><ul class='cat-hub-grid'>${cards}</ul></section>`;
    entries = ['forged', 'flow', 'cast'].map((k) => [`/kategori/${TECHS[k].slug}/`, TECHS[k].title]);
  } else {
    metricsHtml = `<dl class='hero-metrics'><div><dt>Model Sayısı</dt><dd>${ws.length} Model</dd></div><div><dt>Çap Aralığı</dt><dd>${diaSpan(ws)}</dd></div><div><dt>Birim Ağırlık</dt><dd>${kgSpan(ws)}</dd></div></dl>`;
    const emptyBox = cfg.mode === 'all' ? `<div class='catalog-empty' id='catEmpty' hidden><p></p><button type='button' class='btn-volt'>Filtreleri Temizle</button></div>` : '';
    mainGrid = `<section class='section-block' aria-labelledby='s-grid'><h2 class='section-heading-title' id='s-grid' style='font-size:1.35rem;margin-bottom:18px'>${esc(art.h1)} Modelleri</h2>${wheelGrid(ws, cfg.mode === 'all' ? 8 : 6)}${emptyBox}</section>`;
    entries = ws.map((w) => [w.url, w.full]);
  }

  if (p.leadTableHtml) {
    leadTableSection = `<section class='section-block' style='padding-top:8px' aria-labelledby='s-cmp'><h2 class='section-heading-title' id='s-cmp' style='font-size:1.35rem;margin-bottom:16px'>${esc(art.h1)} Karşılaştırma Tablosu</h2>${p.leadTableHtml}</section>`;
  }

  const diaMatch = /^d(\d+)$/.exec(cfg.artId);
  const diaBrands = diaMatch ? BRANDS.filter((b) => ws.some((w) => w.brandSlug === b.slug)) : null;
  const diaLabel = diaMatch ? `${diaMatch[1]}" Uyumlu Markalar` : '';
  const layoutAttrs = cfg.mode === 'all' ? " data-catalog-mode='all'" : (diaMatch ? " data-catalog-mode='diameter'" : '');
  const seoHtml = catSeoBox(p, `${art.h1} Hakkında`);
  const catCss = cfg.mode === 'hub' ? 'cat-hub' : ((cfg.mode === 'all' || diaMatch) ? 'catalog' : 'category');
  const catJs = [...(cfg.js || []), ...(diaMatch ? ['catalog'] : []), ...(seoHtml.includes('cat-seo-toggle') ? ['seo-toggle'] : [])];
  const body = `<section class='page-hero'><div class='container'>${crumbsHtml(crumb)}<h1>${esc(art.h1)}</h1>${p.introHtml}${metricsHtml}</div></section>` +
    `<div class='container catalog-layout'${layoutAttrs}>${catSidebar(art.url, cfg.mode === 'all' ? 'all' : 'cat', diaBrands, diaLabel)}` +
    `<div class='catalog-content'>${mainGrid}${leadTableSection}${seoHtml}` +
    `${ctaBox('Aracınıza Hangi Ölçü Uygun?', 'Kasa kodunuzu ve fren paketinizi paylaşın; uyum kontrolü yapılmış jant seçeneklerini iletelim.')}</div></div>`;

  savePage(art.url, layout({
    urlPath: art.url, title: art.title, desc: art.desc, css: [catCss], body,
    ldList: [collectionLd(art.url, art.h1, art.desc, entries), crumbLd(crumb)],
    js: catJs, nav: art.url,
  }));
}

// ---------------------------------------------------------------- 3) 9 BRAND PAGES (/marka/*)
{
  const art = articles.brands;
  const p = parseArticleBody(art.rawBody);
  const crumb = [['Ana Sayfa', '/'], ['Markalar', '/marka/']];
  const brandHubCards = BRANDS.map((b) => {
    const ws = WHEELS.filter((w) => w.brandSlug === b.slug);
    const techPlain = [...new Set(ws.map((w) => TECHS[w.tech].short))].join(' / ');
    const lf = b.lightLogo ? `assets/brands/${b.slug}-light.webp` : `assets/brands/${b.slug}.webp`;
    return `<li><article class='wheel-card'><a href='/marka/${b.slug}-jant/' class='wheel-card-img brand-card-logo'>${imgTag(lf, `${b.name} logosu`, 'eager')}</a>` +
      `<h3><a href='/marka/${b.slug}-jant/'>${esc(b.name)} Jantlar</a></h3>` +
      `<p class='wheel-card-specs'>${diaSpan(ws)} · ${techPlain}</p>` +
      `<div class='wheel-card-actions'><a href='/marka/${b.slug}-jant/' class='btn-card-quote'>Jantları Gör</a></div></article></li>`;
  }).join('');
  const leadTableSection = p.leadTableHtml
    ? `<section class='section-block' aria-labelledby='s-btbl'><h2 class='section-heading-title' id='s-btbl' style='font-size:1.35rem;margin-bottom:16px'>Marka Karşılaştırma Tablosu</h2>${p.leadTableHtml}</section>`
    : '';
  const seoHtml = catSeoBox(p, 'Marka Seçimi');
  const body = `<section class='page-hero'><div class='container'>${crumbsHtml(crumb)}<h1>${esc(art.h1)}</h1>${p.introHtml}</div></section>` +
    `<div class='container catalog-layout'>${catSidebar('/marka/', 'brand')}` +
    `<div class='catalog-content'><section class='section-block' aria-labelledby='s-bgrid'><h2 class='section-heading-title' id='s-bgrid' style='font-size:1.35rem;margin-bottom:18px'>Markalara Göre Jantlar</h2><ul class='wheel-grid'>${brandHubCards}</ul></section>` +
    `${leadTableSection}${seoHtml}${ctaBox('Aracınız İçin Hangi Marka Uygun?', 'Kasa kodunuzu ve kullanım amacınızı yazın; uyumlu markaları ve modelleri birlikte belirleyelim.')}</div></div>`;
  const entries = BRANDS.map((b) => [`/marka/${b.slug}-jant/`, `${b.name} Jantlar`]);
  savePage('/marka/', layout({
    urlPath: '/marka/', title: art.title, desc: art.desc, css: ['brand-hub'], body,
    ldList: [collectionLd('/marka/', art.h1, art.desc, entries), crumbLd(crumb)],
    js: seoHtml.includes('cat-seo-toggle') ? ['seo-toggle'] : [], nav: '/marka/',
  }));
}

for (const b of BRANDS) {
  const art = articles[b.artId];
  const p = parseArticleBody(art.rawBody);
  const ws = WHEELS.filter((w) => w.brandSlug === b.slug);
  const origins = [...new Set(ws.map((w) => w.origin))].join(' · ');
  const crumb = [['Ana Sayfa', '/'], ['Markalar', '/marka/'], [art.h1, art.url]];
  const metrics = `<dl class='hero-metrics'><div><dt>Model Sayısı</dt><dd>${ws.length} Model</dd></div><div><dt>Çap Aralığı</dt><dd>${diaSpan(ws)}</dd></div><div><dt>Bijon (PCD)</dt><dd>${pcdSet(ws)}</dd></div><div><dt>Menşei</dt><dd>${esc(origins)}</dd></div></dl>`;
  const leadTableSection = p.leadTableHtml
    ? `<section class='section-block' aria-labelledby='s-tbl'><h2 class='section-heading-title' id='s-tbl' style='font-size:1.35rem;margin-bottom:16px'>${esc(art.h1)} Karşılaştırması</h2>${p.leadTableHtml}</section>`
    : '';
  const seoHtml = catSeoBox(p, `${b.name} Hakkında`);
  const body = `<section class='page-hero'><div class='container'>${crumbsHtml(crumb)}<h1>${esc(art.h1)}</h1>${p.introHtml}${metrics}</div></section>` +
    `<div class='container catalog-layout' data-catalog-mode='brand' data-page-brand='${b.slug}'>${catSidebar(art.url, 'brand')}` +
    `<div class='catalog-content'><section class='section-block' aria-labelledby='s-grid'><h2 class='section-heading-title' id='s-grid' style='font-size:1.35rem;margin-bottom:18px'>Tüm ${esc(art.h1)}</h2>${wheelGrid(ws, 4)}<div class='catalog-empty' id='catEmpty' hidden><p></p><button type='button' class='btn-volt'>Üretim Filtresini Temizle</button></div></section>` +
    `${leadTableSection}${seoHtml}${ctaBox(`Aracınız İçin ${b.name} Uyum Kontrolü`, `Kasa kodunuza uygun ${b.name} çap, genişlik ve ET kombinasyonunu birlikte belirleyelim.`, '/iletisim/', 'Teklif & Uyum Sor')}</div></div>`;
  const entries = ws.map((w) => [w.url, w.full]);
  savePage(art.url, layout({
    urlPath: art.url, title: art.title, desc: art.desc, css: ['catalog'], body,
    ldList: [collectionLd(art.url, art.h1, art.desc, entries), crumbLd(crumb)],
    js: ['catalog', ...(seoHtml.includes('cat-seo-toggle') ? ['seo-toggle'] : [])], nav: '/marka/',
  }));
}

const VEHICLE_GALLERY = {
  'bbs-fir': [
    { src: '/assets/gallery/bbs-fir/1.webp', alt: 'BMW 3 Serisi G20 üzerinde BBS FI-R Forged jant', label: 'BMW 3 Serisi (G20)', tag: 'BBS FI-R' },
    { src: '/assets/gallery/bbs-fir/2.webp', alt: 'Volkswagen Golf 7 R üzerinde BBS FI-R Forged jant', label: 'VW Golf 7 R', tag: 'BBS FI-R' },
    { src: '/assets/gallery/bbs-fir/3.webp', alt: 'Volkswagen Golf 8 R üzerinde BBS FI-R Forged jant', label: 'VW Golf 8 R', tag: 'BBS FI-R' },
  ],
  'bbs-chr': [
    { src: '/assets/gallery/bbs-chr/1.webp', alt: 'Mercedes-Benz C-Serisi Coupe üzerinde BBS CH-R jant', label: 'Mercedes C-Serisi Coupe', tag: 'BBS CH-R' },
    { src: '/assets/gallery/bbs-chr/2.webp', alt: 'Volkswagen Golf 6 GTI üzerinde BBS CH-R jant', label: 'VW Golf 6 GTI', tag: 'BBS CH-R' },
    { src: '/assets/gallery/bbs-chr/3.webp', alt: 'Audi RS4 Avant üzerinde BBS CH-R jant', label: 'Audi RS4 Avant', tag: 'BBS CH-R' },
  ],
  'bbs-lm': [
    { src: '/assets/gallery/bbs-lm/1.webp', alt: 'Honda Accord üzerinde BBS LM 2-Piece jant', label: 'Honda Accord', tag: 'BBS LM' },
    { src: '/assets/gallery/bbs-lm/2.webp', alt: 'BMW M3 F80 üzerinde BBS LM 2-Piece jant', label: 'BMW M3 (F80)', tag: 'BBS LM' },
    { src: '/assets/gallery/bbs-lm/3.webp', alt: 'Audi A3 Sedan üzerinde BBS LM 2-Piece jant', label: 'Audi A3 Sedan (8V)', tag: 'BBS LM' },
  ],
  'bbs-sr': [
    { src: '/assets/gallery/bbs-sr/1.webp', alt: 'Mercedes-Benz A-Serisi W177 üzerinde BBS SR jant', label: 'Mercedes A-Serisi (W177)', tag: 'BBS SR' },
    { src: '/assets/gallery/bbs-sr/2.webp', alt: 'BMW 1 Serisi F20 üzerinde BBS SR jant', label: 'BMW 1 Serisi (F20)', tag: 'BBS SR' },
    { src: '/assets/gallery/bbs-sr/3.webp', alt: 'Skoda Fabia üzerinde BBS SR jant', label: 'Skoda Fabia', tag: 'BBS SR' },
  ],
  'bbs-xr': [
    { src: '/assets/gallery/bbs-xr/1.webp', alt: 'BMW 5 Serisi F10 üzerinde BBS XR jant', label: 'BMW 5 Serisi (F10)', tag: 'BBS XR' },
    { src: '/assets/gallery/bbs-xr/2.webp', alt: 'Volkswagen Golf 7 R üzerinde BBS XR jant', label: 'VW Golf 7 R', tag: 'BBS XR' },
    { src: '/assets/gallery/bbs-xr/3.webp', alt: 'Volkswagen Golf 7.5 üzerinde BBS XR jant', label: 'VW Golf 7.5', tag: 'BBS XR' },
  ],
};

// ---------------------------------------------------------------- 4) 28 PRODUCT DETAIL PAGES
for (const w of WHEELS) {
  const t = TECHS[w.tech];
  const art = articles[w.artId];
  const p = parseArticleBody(art.rawBody);

  const imgFront = w.images[0];
  const imgAngle = w.images.length > 1 ? w.images[1] : w.images[0];
  const etInfo = `${w.etText} aralığı; ${w.etMax > w.etMin ? `düşük ET seçimiyle çamurluk hizasını ${w.etMax - w.etMin} mm'ye kadar dışa taşıyarak kademeli (staggered) kurulumu destekler.` : 'fabrika çamurluk hizasıyla tam uyumludur.'}`;
  let calInfo = 'Sipariş öncesinde kasa kodu ve fren paketi (M Performance, AMG, Brembo vb.) üzerinden kaliper-kol boşluğu doğrulanır.';
  if (w.features.some((f) => /kaliper/i.test(f))) {
    calInfo = 'İç çember ve kol kesiti büyük performans kaliperleri için genişletilmiş boşluk sunar. ' + calInfo;
  }

  const featHtml = `<ul class='acg-feat-list'>${w.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`;
  const compatHtml = `<ul class='acg-compat-list'>${w.compat.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`;
  const colors = w.finish.split(/\s*\/\s*/).filter(Boolean);
  const wTone = PHOTO_TONE[w.id] || 'mid';
  const defIdx = DEFAULT_FINISH[w.id] ? Math.max(0, colors.indexOf(DEFAULT_FINISH[w.id])) : 0;
  const defColor = colors[defIdx];

  const heroColorBtns = colors.map((c, i) =>
    `<button type='button' class='acg-color-swatch${i === defIdx ? ' active' : ''}' data-color='${esc(c)}' title='${esc(c)}' aria-label='${esc(c)}' style='background:${colorSwatch(c)}'></button>`
  ).join('');
  const sizeRange = [];
  for (let d = w.diaMin; d <= w.diaMax; d++) sizeRange.push(d);
  const heroSizeBtns = sizeRange.map((d, i) =>
    `<button type='button' class='acg-size-chip${i === 0 ? ' active' : ''}' data-size='${d} inç'>${d}&quot;</button>`
  ).join('');

  const kvRows = [
    ['Marka', `<a href='${w.brandUrl}'>${esc(w.brandName)}</a>`],
    ['Kategori', `<a href='/kategori/${t.slug}/'>${t.title}</a>`],
    ['Çap', w.diaText],
    ['Genişlik', w.widthText],
    ['Bijon (PCD)', w.pcd],
    ['Ofset (ET)', w.etText],
    ['Üretim', esc(w.material)],
    ['Ağırlık', w.weightText],
    ['Renk Seçenekleri', esc(w.finish)],
    ['Menşei', esc(w.origin)],
  ];
  const kvTable = `<table class='acg-spec-table'><caption>${esc(w.full)} Teknik Verileri</caption><tbody>${kvRows.map(([k, v]) => `<tr><th scope='row'>${k}</th><td>${v}</td></tr>`).join('')}</tbody></table>`;
  const fitNotes = `<dl class='acg-mini-dl'><div><dt>Ofset &amp; Hiza</dt><dd>${etInfo} <a href='/rehber/et-degeri-nedir/'>ET Rehberi →</a></dd></div><div><dt>Fren Kaliperi</dt><dd>${calInfo}</dd></div></dl>`;

  const capOpts = sizeRange.map((d) => `<option>${d} inç</option>`).join('');
  const renkOpts = colors.map((c) => `<option value='${esc(c)}'>${esc(c)}</option>`).join('');
  const form = cleanForm(`JANTEEZ Fitment & Fiyat Talebi - ${w.full}`,
    field('Araç Markası', `<select name='marka' data-l='Araç Markası' data-car-make required><option value=''>Araç Markası Seçin</option>${VehOpts}<option value='Diğer'>Diğer</option></select>`) +
    field('Araç Modeli / Kasa', `<select name='model' data-l='Model / Kasa' data-car-model required disabled><option value=''>Önce Marka Seçin</option></select>`) +
    field('Tercih Edilen Çap', `<select name='cap' data-l='Çap' required><option value=''>Çap Seçin</option>${capOpts}</select>`) +
    field('Tercih Edilen Renk', `<select name='renk' data-l='Renk' required><option value=''>Renk Seçin</option>${renkOpts}</select>`) +
    field('Fren Paketi / Not (Opsiyonel)', `<input name='not' data-l='Not' autocomplete='off' placeholder='Örn: M Sport kaliper, staggered'>`) +
    field('Telefon Numaranız', TEL_INPUT),
    'Teklif Al →'
  );

  let sibs = WHEELS.filter((x) => x.brandName === w.brandName && x.id !== w.id);
  if (sibs.length < 4) {
    const used = new Set([w.id, ...sibs.map((x) => x.id)]);
    sibs = sibs.concat(WHEELS.filter((x) => x.tech === w.tech && !used.has(x.id)).slice(0, 4 - sibs.length));
  } else {
    sibs = sibs.slice(0, 4);
  }

  const vgalItems = VEHICLE_GALLERY[w.id];
  const vehicleGalleryHtml = vgalItems && vgalItems.length
    ? `<section class='acg-vgal' aria-labelledby='s-vgal'><div class='acg-vgal-head'><span class='acg-card-sub'>Araç Üzerinde Görünüm</span><h2 class='acg-card-h2' id='s-vgal'>${esc(w.brandName)} ${esc(w.model.replace(/\s+(Forged|FlowForm|Motorsport|Series|Design)$/i, ''))} Araç Uygulamaları</h2></div><div class='acg-vgal-grid'>` +
      vgalItems.map((it) => `<figure class='acg-vgal-card'><div class='acg-vgal-media'><img src='${it.src}' width='1200' height='750' alt='${esc(it.alt)}' loading='lazy' decoding='async'></div><figcaption>${esc(it.label)}<span>${esc(it.tag)}</span></figcaption></figure>`).join('') +
      `</div></section>`
    : '';
  const editorialCards = p.sections.map((s) =>
    `<section class='acg-editorial-card'><h2>${esc(s.heading)}</h2>${s.bodyHtml}</section>`
  ).join('');
  const editorialGrid = editorialCards ? `<div class='acg-editorial-grid'>${editorialCards}</div>` : '';

  const crumb = [['Ana Sayfa', '/'], ['Kategoriler', '/kategori/'], [t.title, `/kategori/${t.slug}/`], [w.brandName, w.brandUrl], [w.full, w.url]];
  const body = `<article>` +
    `<section class='acg-hero' aria-label='${esc(w.full)} vitrin sahnesi'><div class='container'>${crumbsHtml(crumb)}` +
      `<div class='acg-stage' id='acgStage'>` +
        `<figure class='acg-wheel-fig acg-wheel-primary'>${imgTag(imgAngle, `${w.full} 3/4 perspektif görünüm`, 'hero')}</figure>` +
        `<figure class='acg-wheel-fig acg-wheel-secondary'>${imgTag(imgFront, `${w.full} ön profil görünüm`, 'hero')}</figure>` +
        `<div class='acg-headline-col'>` +
          `<a href='${w.brandUrl}' class='acg-brand'>${esc(w.brandName)}</a>` +
          `<h1 class='acg-h1'>${esc(w.model)}<span>${t.title}</span></h1>` +
          `<p class='acg-whisper'>${esc(p.introFirstPlain || w.desc)}</p>` +
          `<div class='acg-quick-specs'>${w.diaText} <span>/</span> ${w.pcd} <span>/</span> ${fmtKg(w.kg)} kg</div>` +
          `<div class='acg-config' id='acgConfig' data-base-color='${esc(defColor)}' data-photo-tone='${wTone}'>` +
            `<div class='acg-cfg-group'><span class='acg-cfg-label'>Renk Seçenekleri: <strong id='acgColorLabel'>${esc(defColor)}</strong></span><div class='acg-cfg-pills'>${heroColorBtns}</div></div>` +
            `<div class='acg-cfg-group'><span class='acg-cfg-label'>Boyutlar (İnç):</span><div class='acg-cfg-pills'>${heroSizeBtns}</div></div>` +
          `</div><a href='#talep' class='btn-volt'>Teklif Al →</a>` +
        `</div></div><p class='acg-sub-caption'>${esc(w.powerTitle)} · ${esc(w.origin)}</p></div></section>` +

    `<div class='acg-deck-band'><div class='container'>` +
      `<section class='acg-fit-strip' id='pdFitBox' data-pcd='${esc(w.pcd)}' data-et='${esc(w.etText)}' aria-labelledby='s-fit'>` +
        `<div class='acg-fit-strip-main'>` +
          `<div class='acg-fit-strip-head'><h2 class='acg-card-h2' id='s-fit'>Aracına Uygun mu?</h2><p class='acg-fit-spec'>${w.pcd} · ${w.etText}</p></div>` +
          `<div class='acg-fit-controls'><select id='pdMake' aria-label='Araç markası'><option value=''>Araç Markası Seçin</option>${VehOpts}</select><select id='pdModel' aria-label='Model ve kasa' disabled><option value=''>Önce Marka Seçin</option></select></div>` +
        `</div><div class='acg-fit-res' id='pdFitRes' aria-live='polite'></div>` +
        `<div class='acg-fit-strip-compat'><span class='acg-compat-label'>Popüler Uyumlu Platformlar:</span>${compatHtml}</div>` +
      `</section>` +

      `<div class='acg-deck'>` +
        `<figure class='acg-float-detail'>${imgTag(imgFront, `${w.full} kol ve göbek geometrisi`)}</figure>` +
        `<section class='acg-card' aria-labelledby='s-spec'><div><span class='acg-card-sub'>Ölçü Mimarisi</span><h2 class='acg-card-h2' id='s-spec'>Teknik Özellikler</h2>${kvTable}${fitNotes}</div><div class='acg-card-foot-wheel'><span>${w.widthText}<br>${w.etText}</span>${imgTag(imgAngle, `${w.full} yan açı`)}</div></section>` +
        `<section class='acg-card acg-quote-card' id='talep' aria-labelledby='s-talep'><div><span class='acg-card-sub'>Araca Özel Kurulum</span><h2 class='acg-card-h2' id='s-talep'>Fitment &amp; Teklif</h2><p>Kasa kodunuza ve kaliper boşluğunuza göre doğrulanmış takım teklifi alın.</p><ul class='acg-trust-micro'><li>${ICO.check} <span>Beş aşamalı uyum kontrolü</span></li><li>${ICO.check} <span>Türkiye geneli sigortalı sevkiyat</span></li></ul></div>${form}</section>` +
        `<section class='acg-card acg-eng-card' aria-labelledby='s-eng'><div><span class='acg-card-sub'>Mühendislik &amp; Yapı</span><h2 class='acg-card-h2' id='s-eng'>${esc(w.powerTitle)}</h2><p>${esc(w.powerDesc)}</p>${featHtml}</div></section>` +
      `</div>` +
      vehicleGalleryHtml +
      editorialGrid +
    `</div></div>` +

    `<section class='acg-related' aria-labelledby='s-rel'><div class='container'><div class='section-header-centered'><h2 class='section-heading-title' id='s-rel'>Benzer Jantlar</h2><p class='section-heading-subtitle'>Aynı üretim ve performans sınıfındaki diğer jantlar.</p></div>${wheelGrid(sibs, 0)}</div></section>` +
    `</article>`;

  const prodLd = {
    '@context': 'https://schema.org', '@type': 'Product', '@id': `${SITE}${w.url}#product`,
    name: w.full, sku: w.id, url: `${SITE}${w.url}`, category: 'Otomobil Jantı',
    image: w.images.map((im) => `${SITE}/${im.replace(/^\//, '')}`),
    description: art.desc,
    brand: { '@type': 'Brand', name: w.brandName },
    material: t.label,
    weight: { '@type': 'QuantitativeValue', value: w.kg, unitCode: 'KGM', description: `${w.kgInch} inç ölçüde` },
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Jant Çapı', value: w.diaText },
      { '@type': 'PropertyValue', name: 'Jant Genişliği', value: w.widthText },
      { '@type': 'PropertyValue', name: 'Bijon Aralığı (PCD)', value: w.pcd },
      { '@type': 'PropertyValue', name: 'Ofset (ET)', value: w.etText },
      { '@type': 'PropertyValue', name: 'Üretim Teknolojisi', value: t.label },
    ],
  };

  savePage(w.url, layout({
    urlPath: w.url, title: art.title, desc: art.desc, css: ['product'], body,
    ldList: [prodLd, crumbLd(crumb)], js: ['product', 'form'],
    preload: '/' + imgAngle.replace(/^\//, ''), ogImage: '/' + imgFront.replace(/^\//, ''),
    nav: `/kategori/${t.slug}/`,
  }));
}

// ---------------------------------------------------------------- 5) 17 VEHICLE FITMENT PAGES (/araca-gore/*)
const FIT_IDS = ['fit', 'bmw', 'f30', 'g20', 'f10', 'g30', 'merc', 'cser', 'eser', 'cla', 'audi', 'a3', 'a4', 'golf', 'formentor', 'civic', 'modely'];
for (const fid of FIT_IDS) {
  const art = articles[fid];
  const p = parseArticleBody(art.rawBody);
  const segs = art.url.replace(/^\/|\/$/g, '').split('/');
  const crumb = [['Ana Sayfa', '/']];
  if (segs.length === 1) crumb.push(['Araca Göre Jant', art.url]);
  else if (segs.length === 2) {
    crumb.push(['Araca Göre Jant', '/araca-gore/'], [art.h1, art.url]);
  } else {
    const parentUrl = `/araca-gore/${segs[1]}/`;
    const parentArt = Object.values(articles).find((a) => a.url === parentUrl);
    crumb.push(['Araca Göre Jant', '/araca-gore/']);
    if (parentArt) crumb.push([parentArt.h1.replace(/ İçin .*$/, ''), parentUrl]);
    crumb.push([art.h1, art.url]);
  }

  // Extract recommended product cards from tables/links inside this vehicle page
  const prodIds = [...new Set([...art.rawBody.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]))]
    .filter((rid) => Boolean(WHEEL_BY_ART[rid]));
  const recWheels = prodIds.map((rid) => WHEEL_BY_ART[rid]);
  const recGrid = (fid !== 'fit' && recWheels.length)
    ? `<section class='section-block' aria-labelledby='s-rec'><h2 class='section-heading-title' id='s-rec' style='font-size:1.35rem;margin-bottom:18px'>Aracınıza Bu Jant Modelleri Tercih Ediliyor</h2>${wheelGrid(recWheels, 3)}</section>`
    : '';

  const leadTableBlock = p.leadTableHtml ? `<section class='guide-card'>${p.leadTableHtml}</section>` : '';
  const sectionCards = p.sections.map((s) => `<section class='guide-card'><h2>${esc(s.heading)}</h2>${s.bodyHtml}</section>`).join('');

  const body = `<section class='page-hero'><div class='container'>${crumbsHtml(crumb)}<h1>${esc(art.h1)}</h1>${p.introHtml}</div></section>` +
    `<div class='container catalog-layout'>${fitSidebar(art.url)}` +
    `<div class='catalog-content'>${recGrid}${leadTableBlock}${sectionCards}` +
    `${ctaBox('Kasa Kodunuza Göre Uyum Kontrolü', 'Ruhsat yılı, fren paketi ve hedef çapınızı gönderin; beş aşamalı kontrolden geçmiş teklifinizi hazırlayalım.', '/iletisim/', 'Teklif & Uyum Sor', `<a href='/kategori/tum-jantlar/' class='btn-dark-outline'>Tüm Jantları İncele</a>`)}</div></div>`;

  const hasFitTable = (leadTableBlock + sectionCards).includes('spec-table');
  const fitCss = !recGrid ? 'fitment-hub' : (hasFitTable ? 'fitment' : 'fitment-notable');
  const entries = recWheels.map((w) => [w.url, w.full]);
  savePage(art.url, layout({
    urlPath: art.url, title: art.title, desc: art.desc, css: ['fitment'], body,
    ldList: [collectionLd(art.url, art.h1, art.desc, entries), crumbLd(crumb)], js: ['araca-gore'], nav: art.url,
  }));
}

// ---------------------------------------------------------------- 6) 19 GUIDE PAGES (/rehber/*)
const GUIDE_GROUPS = [
  { title: 'Ölçüleri öğrenin', intro: 'Aracınıza uyan jantı beş bilgi belirler: bijon aralığı, merkez çapı, ET, genişlik ve yük kapasitesi.', ids: ['read', 'pcd', 'et', 'cb', 'jwidth', 'caliper', 'load'] },
  { title: 'Seçenekleri karşılaştırın', intro: 'Aynı ölçüye sahip iki jant arasındaki üretim, yapı, marka ve yüzey farkları.', ids: ['choose', 'premperf', 'method', 'brandcmp', 'twopc', 'weight', 'finish'] },
  { title: 'Satın almadan önce kontrol edin', intro: 'Sipariş öncesinde maliyet kalemleri, orijinallik ve araç muayenesi kontrolleri.', ids: ['price', 'genuine', 'upsize', 'law'] },
];

{
  const art = articles.guide;
  const p = parseArticleBody(art.rawBody);
  const crumb = [['Ana Sayfa', '/'], ['Jant Rehberi', '/rehber/']];
  const groupHtml = GUIDE_GROUPS.map((g) => {
    const cards = g.ids.map((gid) => {
      const ga = articles[gid];
      return `<li><a href='${ga.url}' class='guide-hub-card'><span>${esc(g.title)}</span><h3>${esc(ga.h1)}</h3><p>${esc(ga.desc)}</p><strong>Rehberi İncele →</strong></a></li>`;
    }).join('');
    return `<section class='guide-hub-section'><h2 class='section-heading-title' style='font-size:1.4rem;margin-bottom:16px'>${esc(g.title)}</h2><p class='guide-hub-intro'>${esc(g.intro)}</p><ul class='guide-hub-grid'>${cards}</ul></section>`;
  }).join('');
  const body = `<section class='page-hero'><div class='container'>${crumbsHtml(crumb)}<h1>${esc(art.h1)}</h1>${p.introHtml}</div></section>` +
    `<div class='container section-block'>${groupHtml}${ctaBox('Ölçünüzden Emin Değil misiniz?', 'Kasa kodunuzu ve fren paketinizi paylaşın; uzman ekibimiz kontrol etsin.')}</div>`;
  const entries = GUIDE_GROUPS.flatMap((g) => g.ids.map((gid) => [articles[gid].url, articles[gid].h1]));
  savePage('/rehber/', layout({
    urlPath: '/rehber/', title: art.title, desc: art.desc, css: ['guide-hub'], body,
    ldList: [collectionLd('/rehber/', art.h1, art.desc, entries), crumbLd(crumb)], nav: '/rehber/',
  }));
}

for (const g of GUIDE_GROUPS) {
  for (const gid of g.ids) {
    const art = articles[gid];
    const p = parseArticleBody(art.rawBody);
    const crumb = [['Ana Sayfa', '/'], ['Jant Rehberi', '/rehber/'], [art.h1, art.url]];
    const leadTableBlock = p.leadTableHtml ? `<section class='guide-card'>${p.leadTableHtml}</section>` : '';
    const sectionCards = p.sections.map((s) => `<section class='guide-card'><h2>${esc(s.heading)}</h2>${s.bodyHtml}</section>`).join('');
    const relatedIds = g.ids.filter((id) => id !== gid).slice(0, 4);
    const relLinks = relatedIds.map((rid) => `<a href='${articles[rid].url}'>${esc(articles[rid].h1)} →</a>`).join('');

    const body = `<section class='page-hero'><div class='container'>${crumbsHtml(crumb)}<h1>${esc(art.h1)}</h1>${p.introHtml}</div></section>` +
      `<div class='container guide-main'><article class='guide-article'>${leadTableBlock}${sectionCards}` +
      `<nav class='guide-card' aria-labelledby='s-rel'><h2 id='s-rel'>İlgili Rehberler</h2><div class='related-pills'>${relLinks}</div></nav>` +
      `${ctaBox('Aracınızın Ölçüsünden Emin Değil misiniz?', 'Kasa kodunuzu iletin; çamurluk hizası ve kaliper boşluğunu sıfır sürtme toleransıyla kontrol edelim.', '/iletisim/', 'Fitment Danışmanına Sor', `<a href='/marka/' class='btn-dark-outline'>Jant Markalarını İncele</a>`)}` +
      `</article></div>`;

    const artLd = {
      '@context': 'https://schema.org', '@type': 'Article', '@id': `${SITE}${art.url}#article`,
      headline: art.h1, description: art.desc, inLanguage: 'tr-TR',
      datePublished: TODAY, dateModified: TODAY, author: ORG_REF, publisher: ORG_REF,
      mainEntityOfPage: `${SITE}${art.url}`, image: `${SITE}/assets/wheels-v2/bbs-chr/1.webp`,
    };
    const guideCss = (leadTableBlock + sectionCards).includes('spec-table') ? 'guide' : 'guide-plain';
    savePage(art.url, layout({
      urlPath: art.url, title: art.title, desc: art.desc, css: [guideCss], body,
      ldList: [artLd, crumbLd(crumb), ORG_LD], nav: '/rehber/',
    }));
  }
}

// ---------------------------------------------------------------- 7) CORPORATE (/hakkimizda/, /iletisim/) & 404
{
  const art = articles.about;
  const p = parseArticleBody(art.rawBody);
  const crumb = [['Ana Sayfa', '/'], ['Hakkımızda', '/hakkimizda/']];
  const sectionCards = p.sections.map((s) => `<section class='guide-card'><h2>${esc(s.heading)}</h2>${s.bodyHtml}</section>`).join('');
  const body = `<section class='page-hero'><div class='container'>${crumbsHtml(crumb)}<h1>${esc(art.h1)}</h1>${p.introHtml}</div></section>` +
    `<div class='container guide-main'><article class='guide-article'>${sectionCards}` +
    `${ctaBox('Aracınız İçin Doğru Kurulumu Planlayalım', 'Kasa kodunuzu paylaşın; beş aşamalı kontrolden geçmiş önerimizi hızla iletelim.', '/iletisim/', 'İletişim & Teklif Formu')}</article></div>`;
  const aboutLd = { '@context': 'https://schema.org', '@type': 'AboutPage', '@id': `${SITE}/hakkimizda/#page`, url: `${SITE}/hakkimizda/`, name: art.h1, inLanguage: 'tr-TR', mainEntity: ORG_REF, isPartOf: { '@id': `${SITE}/#website` } };
  savePage('/hakkimizda/', layout({
    urlPath: '/hakkimizda/', title: art.title, desc: art.desc, css: ['about'], body,
    ldList: [aboutLd, ORG_LD, crumbLd(crumb)], nav: '/hakkimizda/',
  }));
}

{
  const art = articles.contact;
  const p = parseArticleBody(art.rawBody);
  const crumb = [['Ana Sayfa', '/'], ['İletişim', '/iletisim/']];
  const cForm = cleanForm('JANTEEZ İletişim & Fitment Formu',
    `<div class='j-form-row'>${field('Adınız Soyadınız', `<input name='ad' data-l='Ad Soyad' required autocomplete='name' placeholder='Ad Soyad'>`)}${field('Telefon Numaranız', TEL_INPUT)}</div>` +
    `<div class='j-form-row'>${field('Araç Markası', `<select name='marka' data-l='Araç Markası' data-car-make required><option value=''>Araç Markası Seçin</option>${VehOpts}<option value='Diğer'>Diğer</option></select>`)}${field('Araç Modeli / Kasa', `<select name='model' data-l='Model / Kasa' data-car-model required disabled><option value=''>Önce Marka Seçin</option></select>`)}</div>` +
    field('İlgilendiğiniz Marka / Çap', `<input name='jant' data-l='Hedef Jant' autocomplete='off' placeholder='Örn: BBS CH-R 19 inç'>`) +
    field('Notunuz (Fren Paketi, Staggered Tercihi vb.)', `<textarea name='mesaj' data-l='Mesaj' placeholder='Varsa büyük fren kaliperi, spor yay veya kademeli ön/arka genişlik tercihinizi belirtebilirsiniz.'></textarea>`),
    'Fitment & Fiyat Teklifi İste'
  );
  const extraCards = p.sections.slice(1).map((s) => `<section class='guide-card'><h2>${esc(s.heading)}</h2>${s.bodyHtml}</section>`).join('');
  const body = `<section class='page-hero'><div class='container'>${crumbsHtml(crumb)}<h1>${esc(art.h1)}</h1>${p.introHtml}</div></section>` +
    `<div class='container guide-main'><div class='contact-layout'>` +
      `<section class='guide-card' aria-labelledby='c1'><h2 id='c1'>İletişim bilgileri</h2><dl>` +
        `<div class='contact-row'><span class='contact-bubble'>${ICO.phone}</span><div><dt>Telefon</dt><dd><a href='tel:${CONTACT.phoneHref}'>${CONTACT.phone}</a></dd></div></div>` +
        `<div class='contact-row'><span class='contact-bubble'>${ICO.wa}</span><div><dt>WhatsApp</dt><dd><a href='https://wa.me/${CONTACT.wa}' target='_blank' rel='noopener noreferrer'>WhatsApp Üzerinden Yazın →</a></dd></div></div>` +
        `<div class='contact-row'><span class='contact-bubble'>${ICO.mail}</span><div><dt>E-posta</dt><dd><a href='mailto:${CONTACT.email}'>${CONTACT.email}</a></dd></div></div>` +
        `<div class='contact-row'><span class='contact-bubble'>${ICO.gear}</span><div><dt>Çalışma saatleri</dt><dd>${CONTACT.hours.join('<br>')}</dd></div></div>` +
      `</dl></section>` +
      `<section class='guide-card' aria-labelledby='c2'><h2 id='c2'>Jant Teklif Formu</h2><p style='margin-bottom:18px'>Aracınızın bilgilerini gönderin; uyum kontrolünden geçmiş takım teklifimizi iletelim.</p>${cForm}</section>` +
    `</div><div style='margin-top:24px'>${extraCards}</div></div>`;
  const contactLd = { '@context': 'https://schema.org', '@type': 'ContactPage', '@id': `${SITE}/iletisim/#page`, url: `${SITE}/iletisim/`, name: art.h1, inLanguage: 'tr-TR', mainEntity: ORG_REF, isPartOf: { '@id': `${SITE}/#website` } };
  savePage('/iletisim/', layout({
    urlPath: '/iletisim/', title: art.title, desc: art.desc, css: ['contact'], body,
    ldList: [contactLd, ORG_LD, crumbLd(crumb)], js: ['form'], nav: '/iletisim/',
  }));
}

{
  const skylineSvg = `<svg class='nf-skyline' viewBox='0 0 1200 180' fill='currentColor' aria-hidden='true'>` +
    `<rect x='40' y='88' width='48' height='92'/><rect x='96' y='54' width='38' height='126'/><rect x='142' y='110' width='56' height='70'/>` +
    `<rect x='210' y='72' width='34' height='108'/><rect x='252' y='96' width='64' height='84'/>` +
    `<path d='M330 166h12l8-16h44l10 16h12v14h-86z'/><circle cx='350' cy='176' r='8'/><circle cx='398' cy='176' r='8'/>` +
    `<rect x='840' y='92' width='42' height='88'/><rect x='890' y='60' width='48' height='120'/><rect x='948' y='104' width='36' height='76'/>` +
    `<rect x='994' y='76' width='58' height='104'/><rect x='1062' y='44' width='40' height='136'/><rect x='1110' y='102' width='52' height='78'/>` +
    `<path d='M710 166h12l10-18h50l10 18h14v14h-96z'/><circle cx='732' cy='176' r='8'/><circle cx='784' cy='176' r='8'/>` +
    `</svg>`;
  const body = `<section class='nf-stage' aria-labelledby='nf-title'>` +
    `${skylineSvg}<div class='nf-horizon' aria-hidden='true'></div>` +
    `<div class='nf-inner'>` +
      `<div class='nf-code' aria-label='404'>` +
        `<span class='nf-digit' aria-hidden='true'>4</span>` +
        `<span class='nf-wheel-wrap'><img class='nf-wheel-img' src='/assets/wheels-v2/bbs-chr/1.webp' width='760' height='760' alt='BBS CH-R jant' fetchpriority='high'></span>` +
        `<span class='nf-digit' aria-hidden='true'>4</span>` +
      `</div>` +
      `<h1 class='nf-title' id='nf-title'>Sayfa Bulunamadı</h1>` +
      `<p class='nf-desc'>Yanlış bir viraja girdiniz gibi görünüyor. Aradığınız sayfa taşınmış veya kaldırılmış olabilir; doğru ölçüye aşağıdan hemen dönebilirsiniz.</p>` +
      `<div class='nf-actions'>` +
        `<a href='/' class='btn-volt'>Ana Sayfaya Dön</a>` +
        `<a href='/araca-gore/' class='btn-dark-outline'>Araca Göre Jant Bul</a>` +
      `</div>` +
      `<nav class='nf-links' aria-label='Hızlı bağlantılar'>` +
        `<a href='/kategori/tum-jantlar/'>Tüm Jantlar</a>` +
        `<a href='/kategori/forged-jantlar/'>Forged</a>` +
        `<a href='/kategori/flow-forming-jantlar/'>Flow Forming</a>` +
        `<a href='/kategori/dokum-jantlar/'>Döküm</a>` +
        `<a href='/marka/'>Markalar</a>` +
        `<a href='/rehber/'>Rehber</a>` +
        `<a href='/iletisim/'>İletişim</a>` +
      `</nav>` +
    `</div></section>`;
  savePage('/404.html', layout({
    urlPath: '/404.html',
    title: 'Sayfa Bulunamadı | JANTEEZ',
    desc: 'Aradığınız sayfa bulunamadı.',
    css: ['notfound'],
    preload: '/assets/wheels-v2/bbs-chr/1.webp',
    body,
    noIndex: true,
  }));
}

// ---------------------------------------------------------------- 8) Cleanup moved URL, update sitemap & redirects
const oldUltraDir = path.join(PUB, 'kategori', 'flow-forming-jantlar', 'oz-racing', 'ultraleggera');
if (fs.existsSync(oldUltraDir)) {
  fs.rmSync(oldUltraDir, { recursive: true, force: true });
  const parentDir = path.dirname(oldUltraDir);
  if (fs.existsSync(parentDir) && fs.readdirSync(parentDir).length === 0) {
    fs.rmdirSync(parentDir);
  }
}

const sitemapUrls = [...new Set(writtenUrls.filter((u) => !/\.(html|xml)$/.test(u)))].sort();
const sitemapXml = `<?xml version='1.0' encoding='UTF-8'?>\n<urlset xmlns='http://www.sitemaps.org/schemas/sitemap/0.9'>\n` +
  sitemapUrls.map((u) => `<url><loc>${SITE}${u}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n') +
  `\n</urlset>\n`;
fs.writeFileSync(path.join(PUB, 'sitemap.xml'), sitemapXml, 'utf8');

const redirPath = path.join(ROOT, 'build', 'redirects.json');
const redirects = JSON.parse(fs.readFileSync(redirPath, 'utf8'));
const OLD_ULTRA = '/kategori/flow-forming-jantlar/oz-racing/ultraleggera';
const NEW_ULTRA = '/kategori/dokum-jantlar/oz-racing/ultraleggera/';
for (const [k, v] of Object.entries(redirects)) {
  if (v === OLD_ULTRA + '/') redirects[k] = NEW_ULTRA;
}
redirects[OLD_ULTRA] = NEW_ULTRA;
fs.writeFileSync(redirPath, JSON.stringify(redirects, null, 4), 'utf8');

const vercelPath = path.join(ROOT, 'vercel.json');
const vercel = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));
for (const r of vercel.redirects) {
  if (r.destination === OLD_ULTRA + '/') r.destination = NEW_ULTRA;
}
const hasUltraRedir = vercel.redirects.some((r) => r.source === OLD_ULTRA || r.source === OLD_ULTRA + '/');
if (!hasUltraRedir) {
  vercel.redirects.push(
    { source: OLD_ULTRA, destination: NEW_ULTRA, permanent: true },
    { source: OLD_ULTRA + '/', destination: NEW_ULTRA, permanent: true }
  );
}
fs.writeFileSync(vercelPath, JSON.stringify(vercel, null, 4), 'utf8');

console.log(`Generated ${sitemapUrls.length} canonical pages + 404.html | sitemap entries: ${sitemapUrls.length} | wheels: ${WHEELS.length}`);
