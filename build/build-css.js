'use strict';

const fs = require('fs');
const path = require('path');

const PARTIALS_DIR = path.join(__dirname, 'css');
const OUT_DIR = path.join(__dirname, '..', 'public', 'css');

const BUNDLES = {
  base: ['base'],
  home: ['section-block', 'section-title', 'section-header', 'wheel-grid', 'wheel-card-base', 'wheel-card-full', 'form-base', 'form-row', 'home'],
  'cat-hub': ['section-block', 'section-title', 'crumbs', 'page-hero', 'wheel-card-base', 'catalog-sidebar', 'catalog-section', 'catalog-sidebar-sub', 'table', 'cat-seo', 'cta-box', 'cat-hub'],
  category: ['section-block', 'section-title', 'crumbs', 'page-hero', 'hero-metrics', 'wheel-grid', 'wheel-card-base', 'wheel-card-full', 'catalog-sidebar', 'catalog-section', 'catalog-sidebar-sub', 'catalog-grid-3col', 'table', 'cat-seo', 'cta-box'],
  catalog: ['section-block', 'section-title', 'crumbs', 'page-hero', 'hero-metrics', 'wheel-grid', 'wheel-card-base', 'wheel-card-full', 'catalog-sidebar', 'catalog-section', 'catalog-sidebar-sub', 'catalog-grid-3col', 'catalog-filter-ui', 'table', 'cat-seo', 'cta-box'],
  'brand-hub': ['section-block', 'section-title', 'crumbs', 'page-hero', 'wheel-grid', 'wheel-card-base', 'catalog-sidebar', 'catalog-section', 'catalog-sidebar-sub', 'catalog-grid-3col', 'table', 'cat-seo', 'cta-box', 'brand-hub'],
  product: ['section-title', 'section-header', 'crumbs', 'form-base', 'product'],
  'fitment-hub': ['crumbs', 'page-hero', 'catalog-sidebar', 'fitment-cards', 'table', 'guide-table', 'btn-outline', 'cta-box'],
  fitment: ['section-block', 'section-title', 'crumbs', 'page-hero', 'wheel-grid', 'wheel-card-base', 'wheel-card-full', 'catalog-sidebar', 'catalog-section', 'catalog-grid-3col', 'fitment-cards', 'table', 'guide-table', 'btn-outline', 'cta-box'],
  'fitment-notable': ['section-block', 'section-title', 'crumbs', 'page-hero', 'wheel-grid', 'wheel-card-base', 'wheel-card-full', 'catalog-sidebar', 'catalog-section', 'catalog-grid-3col', 'fitment-cards', 'btn-outline', 'cta-box'],
  'guide-hub': ['section-block', 'section-title', 'crumbs', 'page-hero', 'guide-hub', 'cta-box'],
  guide: ['crumbs', 'page-hero', 'guide-article', 'table', 'guide-table', 'guide-related', 'btn-outline', 'cta-box'],
  'guide-plain': ['crumbs', 'page-hero', 'guide-article', 'guide-related', 'btn-outline', 'cta-box'],
  about: ['crumbs', 'page-hero', 'guide-article', 'cta-box'],
  contact: ['crumbs', 'page-hero', 'contact', 'form-base', 'form-row', 'form-textarea'],
  notfound: ['btn-outline', 'notfound'],
};

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\r?\n|\t/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s*([{}:;,>])\s*/g, '$1')
    .replace(/;}/g, '}')
    // Restore required space in CSS combinators/expressions (e.g. calc(), + selector, media and)
    .replace(/\band\(/gi, 'and (')
    .replace(/\)and\(/gi, ') and (')
    .replace(/calc\(([^)]*)\)/g, (_, inner) => `calc(${inner.replace(/([0-9a-z%])([+\-])([0-9a-z])/gi, '$1 $2 $3')})`)
    .trim();
}

function buildCssBundles() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const cache = new Map();
  const readPartial = (name) => {
    if (!cache.has(name)) {
      const p = path.join(PARTIALS_DIR, `${name}.css`);
      cache.set(name, fs.readFileSync(p, 'utf8'));
    }
    return cache.get(name);
  };

  const stats = [];
  for (const [bundle, partials] of Object.entries(BUNDLES)) {
    const combined = partials.map(readPartial).join('\n');
    const minified = minifyCss(combined);
    const outPath = path.join(OUT_DIR, `${bundle}.css`);
    fs.writeFileSync(outPath, minified, 'utf8');
    stats.push({ bundle: `${bundle}.css`, bytes: Buffer.byteLength(minified, 'utf8') });
  }

  // Remove legacy standalone form.css (now bundled into home/product/contact)
  const legacyFormCss = path.join(OUT_DIR, 'form.css');
  if (fs.existsSync(legacyFormCss)) {
    fs.unlinkSync(legacyFormCss);
  }

  return stats;
}

if (require.main === module) {
  const stats = buildCssBundles();
  for (const s of stats) {
    console.log(`${s.bundle.padEnd(20)} ${s.bytes} bytes`);
  }
}

module.exports = { buildCssBundles, BUNDLES };
