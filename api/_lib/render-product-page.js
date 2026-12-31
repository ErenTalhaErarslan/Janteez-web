const fs = require('fs');
const path = require('path');
const {
  escHtml,
  normalizeWheel,
  colorSwatchCss,
  finishTone
} = require('./wheel-helpers');

const SITE_ORIGIN = 'https://www.janteez.com';
const PUBLIC_INDEX_PATH = path.join(__dirname, '..', '..', 'public', 'index.html');

let cachedChrome = null;

function getSiteChrome() {
  if (cachedChrome) return cachedChrome;
  const html = fs.readFileSync(PUBLIC_INDEX_PATH, 'utf8');
  const headerMatch = html.match(/<header\b[^>]*class=['"]main-header['"][^>]*>[\s\S]*?<\/header>/i);
  const footerMatch = html.match(/<footer\b[^>]*class=['"]template-footer['"][^>]*>[\s\S]*?<\/footer>/i);
  cachedChrome = {
    header: headerMatch ? headerMatch[0] : '',
    footer: footerMatch ? footerMatch[0] : ''
  };
  return cachedChrome;
}

function buildWheelCardLi(w) {
  return `<li data-brand='${escHtml(w.brandSlug)}' data-tech='${escHtml(w.tech)}' data-dmin='${w.dmin}' data-dmax='${w.dmax}' data-kg='${w.kg}' data-pcd='${escHtml(w.pcds.join(' / '))}' data-wheel-id='${escHtml(w.id)}'><article class='wheel-card'><span class='wheel-card-badge ${escHtml(w.badgeClass)}'>${escHtml(w.techShort)}</span><a href='${escHtml(w.canonicalUrl)}' class='wheel-card-img'><img src='${escHtml(w.img)}' width='760' height='760' alt='${escHtml(w.full)} jant' loading='lazy' decoding='async'></a><h3><a href='${escHtml(w.canonicalUrl)}'>${escHtml(w.full)}</a></h3><p class='wheel-card-specs'>${escHtml(w.specsSummary)}</p><div class='wheel-card-actions'><a href='${escHtml(w.canonicalUrl)}' class='btn-card-details'>İncele</a><a href='${escHtml(w.canonicalUrl)}#talep' class='btn-card-quote'>Teklif Al</a></div></article></li>`;
}

const VEHICLE_MAKES = [
  'BMW', 'Mercedes', 'Porsche', 'Ferrari', 'Fiat', 'Renault',
  'Citroen', 'Volkswagen', 'Cupra', 'Seat', 'Honda', 'Audi'
];

function renderProductPage(wheelDoc, allWheelDocs = []) {
  const w = normalizeWheel(wheelDoc);
  const { header, footer } = getSiteChrome();
  const specs = w.specs && typeof w.specs === 'object' ? w.specs : {};
  const imgs = w.imagesNormalized.length ? w.imagesNormalized : [w.img];
  const primaryImg = imgs[1] || imgs[0];
  const secondaryImg = imgs[0];
  const absImgList = imgs.map((src) => (src.startsWith('http') ? src : `${SITE_ORIGIN}${src}`));
  const absCanonical = `${SITE_ORIGIN}${w.canonicalUrl}`;

  const title = `${w.full} Jant: Ölçü, Üretim ve Araç Uyumu | JANTEEZ`;
  const desc = w.seoMetaDescription || w.description || `${w.full} jant teknik ölçülerini, bijon uyumluluğunu ve üretim sınıfını inceleyin.`;
  const brandUrl = `/marka/${w.brandSlug}-jant/`;
  const techUrl = `/kategori/${w.techSlug}/`;

  const pcdText = specs.pcd || w.pcds.join(' / ') || '-';
  const widthText = specs.width || '-';
  const etText = specs.et || '-';
  const materialText = specs.material || w.techLabel;
  const finishText = specs.finish || 'Standart Renkler';
  const originText = specs.origin || '-';
  const colors = w.colorList.length ? w.colorList : [finishText];
  const baseColor = colors[0];
  const tone = finishTone(baseColor);

  const diameterOpts = [];
  for (let d = w.dmin; d <= w.dmax; d++) {
    diameterOpts.push(d);
  }
  const sizeChipsHtml = diameterOpts
    .map((d, idx) => `<button type='button' class='acg-size-chip${idx === 0 ? ' active' : ''}' data-size='${d} inç'>${d}&quot;</button>`)
    .join('');
  const sizeSelectOpts = diameterOpts
    .map((d) => `<option>${d} inç</option>`)
    .join('');

  const colorSwatchesHtml = colors
    .map((c, idx) => `<button type='button' class='acg-color-swatch${idx === 0 ? ' active' : ''}' data-color='${escHtml(c)}' title='${escHtml(c)}' aria-label='${escHtml(c)}' style='background:${colorSwatchCss(c)}'></button>`)
    .join('');
  const colorSelectOpts = colors
    .map((c) => `<option value='${escHtml(c)}'>${escHtml(c)}</option>`)
    .join('');

  const makeOpts = VEHICLE_MAKES
    .map((m) => `<option value='${escHtml(m)}'>${escHtml(m)}</option>`)
    .join('');

  const compatList = Array.isArray(specs.compatibility) && specs.compatibility.length
    ? specs.compatibility
    : ['BMW', 'Mercedes', 'Audi', 'Volkswagen'];
  const compatHtml = compatList.map((c) => `<li>${escHtml(c)}</li>`).join('');

  const features = Array.isArray(w.features) && w.features.length
    ? w.features
    : ['TÜV Onaylı', 'TPMS Sensör Uyumlu'];
  const featuresHtml = features.map((f) => `<li>${escHtml(f)}</li>`).join('');

  const gallery = Array.isArray(w.vehicleGallery) ? w.vehicleGallery : [];
  const galleryHtml = gallery.length
    ? `<section class='acg-vgal' aria-labelledby='s-vgal'><div class='acg-vgal-head'><span class='acg-card-sub'>Araç Üzerinde Görünüm</span><h2 class='acg-card-h2' id='s-vgal'>${escHtml(w.full)} Araç Uygulamaları</h2></div><div class='acg-vgal-grid'>${gallery.map((g) => `<figure class='acg-vgal-card'><div class='acg-vgal-media'><img src='${escHtml(g.src)}' width='1200' height='750' alt='${escHtml(g.alt || w.full)}' loading='lazy' decoding='async'></div><figcaption>${escHtml(g.caption || '')}<span>${escHtml(g.sub || w.full)}</span></figcaption></figure>`).join('')}</div></section>`
    : '';

  const allNorm = allWheelDocs.map(normalizeWheel).filter((x) => x && x.id !== w.id);
  const sameBrand = allNorm.filter((x) => x.brandSlug === w.brandSlug);
  const sameTech = allNorm.filter((x) => x.brandSlug !== w.brandSlug && x.tech === w.tech);
  const related = [...sameBrand, ...sameTech, ...allNorm].filter((x, i, arr) => arr.findIndex((y) => y.id === x.id) === i).slice(0, 4);
  const relatedHtml = related.length
    ? `<section class='acg-related' aria-labelledby='s-rel'><div class='container'><div class='section-header-centered'><h2 class='section-heading-title' id='s-rel'>Benzer Jantlar</h2><p class='section-heading-subtitle'>Aynı marka veya üretim sınıfındaki diğer jantlar.</p></div><ul class='wheel-grid'>${related.map(buildWheelCardLi).join('')}</ul></div></section>`
    : '';

  const productLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${absCanonical}#product`,
    name: w.full,
    sku: w.id,
    url: absCanonical,
    category: 'Otomobil Jantı',
    image: absImgList,
    description: desc,
    brand: { '@type': 'Brand', name: w.brandDisplay },
    material: w.techLabel,
    weight: {
      '@type': 'QuantitativeValue',
      value: w.kg,
      unitCode: 'KGM',
      description: `${w.kgInch} inç ölçüde`
    },
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Jant Çapı', value: w.diaText },
      { '@type': 'PropertyValue', name: 'Jant Genişliği', value: widthText },
      { '@type': 'PropertyValue', name: 'Bijon Aralığı (PCD)', value: pcdText },
      { '@type': 'PropertyValue', name: 'Ofset (ET)', value: etText },
      { '@type': 'PropertyValue', name: 'Üretim Teknolojisi', value: w.techLabel }
    ]
  };

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: `${SITE_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Kategoriler', item: `${SITE_ORIGIN}/kategori/` },
      { '@type': 'ListItem', position: 3, name: w.techTitle, item: `${SITE_ORIGIN}${techUrl}` },
      { '@type': 'ListItem', position: 4, name: w.brandDisplay, item: `${SITE_ORIGIN}${brandUrl}` },
      { '@type': 'ListItem', position: 5, name: w.full, item: absCanonical }
    ]
  };

  const subCaption = [w.badge || w.techTitle, originText !== '-' ? originText : ''].filter(Boolean).join(' · ');
  const engHeading = w.marketPowerTitle || w.seoHeading || w.techTitle;
  const engDesc = w.marketPowerDesc || w.seoText || w.description || '';

  return `<!doctype html>
<html lang='tr'>
<head>
<meta charset='utf-8'>
<meta name='viewport' content='width=device-width,initial-scale=1'>
<title>${escHtml(title)}</title>
<meta name='description' content='${escHtml(desc)}'>
<link rel='canonical' href='${escHtml(absCanonical)}'>
<meta property='og:type' content='website'><meta property='og:locale' content='tr_TR'><meta property='og:site_name' content='JANTEEZ'>
<meta property='og:title' content='${escHtml(title)}'><meta property='og:description' content='${escHtml(desc)}'><meta property='og:url' content='${escHtml(absCanonical)}'><meta property='og:image' content='${escHtml(absImgList[0] || '')}'>
<meta name='twitter:card' content='summary_large_image'><meta name='twitter:title' content='${escHtml(title)}'><meta name='twitter:description' content='${escHtml(desc)}'><meta name='twitter:image' content='${escHtml(absImgList[0] || '')}'>
<meta name='theme-color' content='#0B0F15'>
<link rel='icon' href='/assets/logo/icon-32.png' sizes='32x32' type='image/png'><link rel='apple-touch-icon' href='/assets/logo/icon-192.png'>
<link rel='preload' href='/assets/fonts/libre-franklin-tr-var.woff2' as='font' type='font/woff2' crossorigin><link rel='preload' href='/assets/fonts/unbounded-tr-var.woff2' as='font' type='font/woff2' crossorigin><style>@font-face{font-family:'Libre Franklin';font-style:normal;font-weight:400 900;font-display:swap;src:url('/assets/fonts/libre-franklin-tr-var.woff2') format('woff2')}@font-face{font-family:'Libre Franklin Fallback';src:local('Arial'),local('Helvetica Neue');size-adjust:103.77%;ascent-override:93.09%;descent-override:23.71%;line-gap-override:0%}@font-face{font-family:'Unbounded';font-style:normal;font-weight:400 900;font-display:swap;src:url('/assets/fonts/unbounded-tr-var.woff2') format('woff2')}@font-face{font-family:'Unbounded Fallback';src:local('Arial Bold'),local('Arial'),local('Helvetica Neue Bold'),local('Helvetica Neue');size-adjust:127.64%;ascent-override:77.95%;descent-override:19.19%;line-gap-override:0%}</style>
<link rel='preload' as='image' href='${escHtml(primaryImg)}' fetchpriority='high'>
<link rel='stylesheet' href='/css/base.css?v=20261220_73'><link rel='stylesheet' href='/css/product.css?v=20261220_68'>
<script type='application/ld+json'>${JSON.stringify(productLd)}</script>
<script type='application/ld+json'>${JSON.stringify(breadcrumbLd)}</script>
</head>
<body>
${header}
<main id='icerik'>
<article data-wheel-id='${escHtml(w.id)}' data-ssr='1'>
<section class='acg-hero' aria-label='${escHtml(w.full)} vitrin sahnesi'><div class='container'><nav class='crumbs' aria-label='Sayfa yolu'><ol><li><a href='/'>Ana Sayfa</a></li><li><a href='/kategori/'>Kategoriler</a></li><li><a href='${escHtml(techUrl)}'>${escHtml(w.techTitle)}</a></li><li><a href='${escHtml(brandUrl)}'>${escHtml(w.brandDisplay)}</a></li><li aria-current='page'>${escHtml(w.full)}</li></ol></nav><div class='acg-stage' id='acgStage'><figure class='acg-wheel-fig acg-wheel-primary'><img src='${escHtml(primaryImg)}' width='760' height='760' alt='${escHtml(w.full)} görünüm' fetchpriority='high'></figure><figure class='acg-wheel-fig acg-wheel-secondary'><img src='${escHtml(secondaryImg)}' width='760' height='760' alt='${escHtml(w.full)} profil görünüm' fetchpriority='high'></figure><div class='acg-headline-col'><a href='${escHtml(brandUrl)}' class='acg-brand'>${escHtml(w.brandDisplay)}</a><h1 class='acg-h1'>${escHtml(w.name)}<span>${escHtml(w.techTitle)}</span></h1><p class='acg-whisper'>${escHtml(w.description || '')}</p><div class='acg-quick-specs'>${escHtml(w.diaText)} <span>/</span> ${escHtml(pcdText)} <span>/</span> ${escHtml(w.kg.toFixed(1).replace('.', ','))} kg</div><div class='acg-config' id='acgConfig' data-base-color='${escHtml(baseColor)}' data-photo-tone='${escHtml(tone)}'><div class='acg-cfg-group'><span class='acg-cfg-label'>Renk Seçenekleri: <strong id='acgColorLabel'>${escHtml(baseColor)}</strong></span><div class='acg-cfg-pills'>${colorSwatchesHtml}</div></div><div class='acg-cfg-group'><span class='acg-cfg-label'>Boyutlar (İnç):</span><div class='acg-cfg-pills'>${sizeChipsHtml}</div></div></div><a href='#talep' class='btn-volt'>Teklif Al →</a></div></div><p class='acg-sub-caption'>${escHtml(subCaption)}</p></div></section>
<div class='acg-deck-band'><div class='container'><section class='acg-fit-strip' id='pdFitBox' data-pcd='${escHtml(pcdText)}' data-et='${escHtml(etText)}' aria-labelledby='s-fit'><div class='acg-fit-strip-main'><div class='acg-fit-strip-head'><h2 class='acg-card-h2' id='s-fit'>Aracına Uygun mu?</h2><p class='acg-fit-spec'>${escHtml(pcdText)} · ${escHtml(etText)}</p></div><div class='acg-fit-controls'><select id='pdMake' aria-label='Araç markası'><option value=''>Araç Markası Seçin</option>${makeOpts}</select><select id='pdModel' aria-label='Model ve kasa' disabled><option value=''>Önce Marka Seçin</option></select></div></div><div class='acg-fit-res' id='pdFitRes' aria-live='polite'></div><div class='acg-fit-strip-compat'><span class='acg-compat-label'>Popüler Uyumlu Platformlar:</span><ul class='acg-compat-list'>${compatHtml}</ul></div></section>
<div class='acg-deck'><figure class='acg-float-detail'><img src='${escHtml(secondaryImg)}' width='760' height='760' alt='${escHtml(w.full)} kol ve göbek geometrisi' loading='lazy' decoding='async'></figure>
<section class='acg-card' aria-labelledby='s-spec'><div><span class='acg-card-sub'>Ölçü Mimarisi</span><h2 class='acg-card-h2' id='s-spec'>Teknik Özellikler</h2><table class='acg-spec-table'><caption>${escHtml(w.full)} Teknik Verileri</caption><tbody><tr><th scope='row'>Marka</th><td><a href='${escHtml(brandUrl)}'>${escHtml(w.brandDisplay)}</a></td></tr><tr><th scope='row'>Kategori</th><td><a href='${escHtml(techUrl)}'>${escHtml(w.techTitle)}</a></td></tr><tr><th scope='row'>Çap</th><td>${escHtml(w.diaText)}</td></tr><tr><th scope='row'>Genişlik</th><td>${escHtml(widthText)}</td></tr><tr><th scope='row'>Bijon (PCD)</th><td>${escHtml(pcdText)}</td></tr><tr><th scope='row'>Ofset (ET)</th><td>${escHtml(etText)}</td></tr><tr><th scope='row'>Üretim</th><td>${escHtml(materialText)}</td></tr><tr><th scope='row'>Ağırlık</th><td>${escHtml(w.weightText)}</td></tr><tr><th scope='row'>Renk Seçenekleri</th><td>${escHtml(finishText)}</td></tr><tr><th scope='row'>Menşei</th><td>${escHtml(originText)}</td></tr></tbody></table><dl class='acg-mini-dl'><div><dt>Ofset &amp; Hiza</dt><dd>${escHtml(etText)} aralığı üzerinden çamurluk hizası ve kademeli kurulum doğrulanır. <a href='/rehber/et-degeri-nedir/'>ET Rehberi →</a></dd></div><div><dt>Fren Kaliperi</dt><dd>Sipariş öncesinde kasa kodu ve fren paketi (M Performance, AMG, Brembo vb.) üzerinden kaliper-kol boşluğu doğrulanır.</dd></div></dl></div><div class='acg-card-foot-wheel'><span>${escHtml(widthText)}<br>${escHtml(etText)}</span><img src='${escHtml(primaryImg)}' width='760' height='760' alt='${escHtml(w.full)} yan açı' loading='lazy' decoding='async'></div></section>
<section class='acg-card acg-quote-card' id='talep' aria-labelledby='s-talep'><div><span class='acg-card-sub'>Araca Özel Kurulum</span><h2 class='acg-card-h2' id='s-talep'>Fitment &amp; Teklif</h2><p>Kasa kodunuza ve kaliper boşluğunuza göre doğrulanmış takım teklifi alın.</p><ul class='acg-trust-micro'><li><svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><polyline points='20 6 9 17 4 12'/></svg> <span>Beş aşamalı uyum kontrolü</span></li><li><svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><polyline points='20 6 9 17 4 12'/></svg> <span>Türkiye geneli sigortalı sevkiyat</span></li></ul></div><form class='j-form' data-wa='JANTEEZ Fitment &amp; Fiyat Talebi - ${escHtml(w.full)}' novalidate><label class='j-field'><span>Araç Markası</span><select name='marka' data-l='Araç Markası' data-car-make required><option value=''>Araç Markası Seçin</option>${makeOpts}<option value='Diğer'>Diğer</option></select></label><label class='j-field'><span>Araç Modeli / Kasa</span><select name='model' data-l='Model / Kasa' data-car-model required disabled><option value=''>Önce Marka Seçin</option></select></label><label class='j-field'><span>Tercih Edilen Çap</span><select name='cap' data-l='Çap' required><option value=''>Çap Seçin</option>${sizeSelectOpts}</select></label><label class='j-field'><span>Tercih Edilen Renk</span><select name='renk' data-l='Renk' required><option value=''>Renk Seçin</option>${colorSelectOpts}</select></label><label class='j-field'><span>Fren Paketi / Not (Opsiyonel)</span><input name='not' data-l='Not' autocomplete='off' placeholder='Örn: M Sport kaliper, staggered'></label><label class='j-field'><span>Telefon Numaranız</span><input name='tel' type='tel' data-l='Telefon' required autocomplete='tel' inputmode='numeric' maxlength='11' placeholder='05XXXXXXXXX' pattern='[0-9]{10,11}' title='Sadece rakam giriniz (en fazla 11 hane)'></label><p class='j-form-err' aria-live='polite'></p><button class='btn-volt' type='submit'><svg class='j-icon' viewBox='0 0 24 24' aria-hidden='true'><path d='M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z'/></svg> Teklif Al →</button></form></section>
<section class='acg-card acg-eng-card' aria-labelledby='s-eng'><div><span class='acg-card-sub'>Mühendislik &amp; Yapı</span><h2 class='acg-card-h2' id='s-eng'>${escHtml(engHeading)}</h2><p>${escHtml(engDesc)}</p><ul class='acg-feat-list'>${featuresHtml}</ul></div></section></div>
${galleryHtml}
</div></div>
${relatedHtml}
</article>
</main>
${footer}
<script type='module' src='/js/nav.js?v=20261231_2'></script><script type='module' src='/js/product.js?v=20261231_2'></script><script type='module' src='/js/form.js?v=20261220_55'></script>
</body>
</html>`;
}

module.exports = {
  renderProductPage
};
