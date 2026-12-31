// JANTEEZ search.js - Lazy yüklenen Türkçe uyumlu site içi arama motoru
const STATIC_ITEMS = [
  // Markalar (8)
  { type: 'Marka', title: 'BBS Jantlar', sub: 'Forged / Flow Forming / Döküm · Almanya & Japonya', url: '/marka/bbs-jant/', kw: 'bbs alman dovme fi-r ch-r lm sr xr' },
  { type: 'Marka', title: 'HRE Jantlar', sub: 'Forged / Flow Forming · ABD', url: '/marka/hre-jant/', kw: 'hre p101 ff01 ff10 ff11 flowform' },
  { type: 'Marka', title: 'OZ Racing Jantlar', sub: 'Döküm · İtalya', url: '/marka/oz-racing-jant/', kw: 'oz racing italyan ultraleggera superturismo' },
  { type: 'Marka', title: 'Enkei Jantlar', sub: 'Flow Forming (MAT) · Japonya', url: '/marka/enkei-jant/', kw: 'enkei japon rpf1 ts10 ts-10 ts5 mat' },
  { type: 'Marka', title: 'Vossen Jantlar', sub: 'Flow Forming (Hybrid Forged) · ABD', url: '/marka/vossen-jant/', kw: 'vossen hf2 hf-2 hf3 hf-3 hf5 hf-5 konkav' },
  { type: 'Marka', title: 'Rotiform Jantlar', sub: 'Döküm · ABD', url: '/marka/rotiform-jant/', kw: 'rotiform rse cift bijon' },
  { type: 'Marka', title: 'Arceo Jantlar', sub: 'Flow Forming / Döküm · Almanya', url: '/marka/arceo-jant/', kw: 'arceo roma monaco valencia marseille' },
  { type: 'Marka', title: 'CMS Jantlar', sub: 'Döküm · Türkiye', url: '/marka/cms-jant/', kw: 'cms turk izmir c22 c23 c25 c27 c32 aero' },

  // Kategoriler
  { type: 'Kategori', title: 'Tüm Jantlar', sub: 'Katalogdaki 28 modeli filtreleyin', url: '/kategori/tum-jantlar/', kw: 'tum katalog hepsi filtre' },
  { type: 'Kategori', title: 'Forged (Dövme) Jantlar', sub: 'Ultra hafif yüksek dayanımlı seri', url: '/kategori/forged-jantlar/', kw: 'forged dovme hafif pist' },
  { type: 'Kategori', title: 'Flow Forming Jantlar', sub: 'Hafiflik ve dayanıklılık dengesi', url: '/kategori/flow-forming-jantlar/', kw: 'flow forming hybrid forged mat' },
  { type: 'Kategori', title: 'Döküm Jantlar', sub: 'Günlük sürüş ve OEM+ seçenekler', url: '/kategori/dokum-jantlar/', kw: 'dokum cast gunluk oem' },
  { type: 'Çap', title: '15 İnç Jantlar', sub: 'Kompakt ve hafif spor modeller', url: '/kategori/15-inc-jantlar/', kw: '15 inc 15"' },
  { type: 'Çap', title: '16 İnç Jantlar', sub: 'Konfor ve kışlık takım ölçüsü', url: '/kategori/16-inc-jantlar/', kw: '16 inc 16"' },
  { type: 'Çap', title: '17 İnç Jantlar', sub: 'Konfor ve yol tutuş dengesi', url: '/kategori/17-inc-jantlar/', kw: '17 inc 17"' },
  { type: 'Çap', title: '18 İnç Jantlar', sub: 'Spor sedan ve hatchback standardı', url: '/kategori/18-inc-jantlar/', kw: '18 inc 18"' },
  { type: 'Çap', title: '19 İnç Jantlar', sub: 'Performans ve görünüm dengesi', url: '/kategori/19-inc-jantlar/', kw: '19 inc 19"' },
  { type: 'Çap', title: '20 İnç Jantlar', sub: 'Geniş gövde ve büyük fren uyumu', url: '/kategori/20-inc-jantlar/', kw: '20 inc 20"' },
  { type: 'Çap', title: '21 İnç Jantlar', sub: 'Premium sedan, coupe ve SUV', url: '/kategori/21-inc-jantlar/', kw: '21 inc 21" suv' },
  { type: 'Bijon', title: '5x112 Bijonlu Jantlar', sub: 'BMW G, Mercedes, Audi, VW, Cupra', url: '/kategori/5x112-jantlar/', kw: '5x112 5 112 pcd bijon' },
  { type: 'Bijon', title: '5x114.3 Bijonlu Jantlar', sub: 'Honda, Toyota, Tesla Model Y', url: '/kategori/5x114-3-jantlar/', kw: '5x114.3 5x114 5 114 pcd bijon' },
  { type: 'Bijon', title: '5x120 Bijonlu Jantlar', sub: 'BMW E ve F kasa modelleri', url: '/kategori/5x120-jantlar/', kw: '5x120 5 120 pcd bijon' },

  // Araca Göre
  { type: 'Araç', title: 'Araca Göre Jant Bul', sub: 'Marka ve kasa koduyla uyum kontrolü', url: '/araca-gore/', kw: 'araca gore kasa kodu uyum fitment' },
  { type: 'Araç', title: 'BMW Jantları', sub: 'E, F ve G kasa ölçü rehberi', url: '/araca-gore/bmw/', kw: 'bmw m3 m5 e90 f30 g20 f10 g30' },
  { type: 'Araç', title: 'BMW 3 Serisi F30', sub: '5x120 · 72,6 mm göbek', url: '/araca-gore/bmw/3-serisi-f30/', kw: 'bmw f30 3 serisi 320i 320d 5x120' },
  { type: 'Araç', title: 'BMW 3 Serisi G20', sub: '5x112 · 66,6 mm göbek', url: '/araca-gore/bmw/3-serisi-g20/', kw: 'bmw g20 3 serisi 320i m340i 5x112' },
  { type: 'Araç', title: 'BMW 5 Serisi F10', sub: '5x120 · 72,6 mm göbek', url: '/araca-gore/bmw/5-serisi-f10/', kw: 'bmw f10 5 serisi 520i 520d 5x120' },
  { type: 'Araç', title: 'BMW 5 Serisi G30', sub: '5x112 · 66,6 mm göbek', url: '/araca-gore/bmw/5-serisi-g30/', kw: 'bmw g30 5 serisi 520i 530i 5x112' },
  { type: 'Araç', title: 'Mercedes Jantları', sub: 'C, E ve CLA kasa ölçü rehberi', url: '/araca-gore/mercedes/', kw: 'mercedes amg w204 w205 w206 w213 cla' },
  { type: 'Araç', title: 'Mercedes C Serisi', sub: 'W204 / W205 / W206 · 5x112 · 66,6 mm', url: '/araca-gore/mercedes/c-serisi/', kw: 'mercedes c serisi c180 c200 w204 w205 w206' },
  { type: 'Araç', title: 'Mercedes E Serisi', sub: 'W212 / W213 · 5x112 · 66,6 mm', url: '/araca-gore/mercedes/e-serisi/', kw: 'mercedes e serisi e180 e200 w212 w213' },
  { type: 'Araç', title: 'Mercedes CLA', sub: 'C117 / C118 · 5x112 · 66,6 mm', url: '/araca-gore/mercedes/cla/', kw: 'mercedes cla c117 c118' },
  { type: 'Araç', title: 'Audi Jantları', sub: 'A3 ve A4 göbek çapı farkları', url: '/araca-gore/audi/', kw: 'audi quattro s-line a3 a4 a5 a6' },
  { type: 'Araç', title: 'Audi A3', sub: '8V / 8Y · 5x112 · 57,1 mm', url: '/araca-gore/audi/a3/', kw: 'audi a3 s3 8v 8y 57.1' },
  { type: 'Araç', title: 'Audi A4', sub: 'B8 / B9 · 5x112 · 66,5 mm', url: '/araca-gore/audi/a4/', kw: 'audi a4 s4 b8 b9 66.5' },
  { type: 'Araç', title: 'Volkswagen Golf', sub: 'Golf 7 / 7.5 / 8 · 5x112 · 57,1 mm', url: '/araca-gore/volkswagen-golf/', kw: 'vw volkswagen golf 7 8 gti r mk7 mk8' },
  { type: 'Araç', title: 'Cupra Formentor', sub: '5x112 · 57,1 mm · Brembo uyumu', url: '/araca-gore/cupra-formentor/', kw: 'cupra formentor vz brembo' },
  { type: 'Araç', title: 'Honda Civic', sub: 'FD6 / FC5 / FE1 · 5x114.3 · 64,1 mm', url: '/araca-gore/honda-civic/', kw: 'honda civic fd6 fb7 fc5 fe1 type r' },
  { type: 'Araç', title: 'Tesla Model Y', sub: '5x114.3 · 64,1 mm · Yüksek yük', url: '/araca-gore/tesla-model-y/', kw: 'tesla model y elektrikli ev' },

  // Rehber
  { type: 'Rehber', title: 'Jant Rehberi', sub: 'Ölçü, karşılaştırma ve satın alma', url: '/rehber/', kw: 'rehber bilgi teknik yazi' },
  { type: 'Rehber', title: 'Jant Nasıl Seçilir?', sub: 'Adım adım seçim ve uyum sırası', url: '/rehber/jant-secimi/', kw: 'secim nasil secilir kontrol listesi' },
  { type: 'Rehber', title: 'Jant ET Değeri (Offset) Nedir?', sub: 'Hesaplama ve çamurluk mesafesi', url: '/rehber/et-degeri-nedir/', kw: 'et offset ofset spacer flans' },
  { type: 'Rehber', title: 'Bijon Aralığı (PCD) Nedir?', sub: '4/5 bijon ölçüm ve tablo', url: '/rehber/pcd-bijon-araligi-nedir/', kw: 'pcd bijon araligi konik kuresel' },
  { type: 'Rehber', title: 'Merkez Çapı (CB) Nedir?', sub: 'Bilezik ve göbek çapı tablosu', url: '/rehber/merkez-capi-cb-nedir/', kw: 'merkez capi cb bilezik titresim gobek' },
  { type: 'Rehber', title: 'Jant Değişikliği Araç Muayenesi', sub: 'Ağır ve hafif kusur maddeleri', url: '/rehber/jant-degisikligi-muayene/', kw: 'muayene tuvturk kusur yonetmelik' },
  { type: 'Rehber', title: 'Jant Büyütmeden Önce Kontroller', sub: 'Lastik dış çapı %2 kuralı', url: '/rehber/jant-buyutme/', kw: 'jant buyutme cap degisimi lastik' },
  { type: 'Rehber', title: 'Dövme, Flow Forming ve Döküm Farkı', sub: 'Üretim, ağırlık ve dayanım tablosu', url: '/rehber/forged-flow-forming-dokum-jant-farki/', kw: 'forged flow forming dokum farki' },
  { type: 'Rehber', title: 'Orijinal ve Replika Jant Farkı', sub: 'Parça kodu, damga ve fatura kontrolü', url: '/rehber/orijinal-replika-jant-farki/', kw: 'orijinal replika sahte kopya tuv jwl via' },
  { type: 'Rehber', title: 'Jant Takımı Fiyatını Ne Belirler?', sub: 'Çap, üretim ve yan kalem dökümü', url: '/rehber/jant-fiyatlari/', kw: 'fiyat fiyatlari maliyet teklif' },
  { type: 'Rehber', title: 'Jant Yük Kapasitesi Hesabı', sub: 'Elektrikli araç ve SUV yük limitleri', url: '/rehber/jant-yuk-kapasitesi/', kw: 'yuk kapasitesi aks ev suv kg lb' },
  { type: 'Rehber', title: 'Jant Genişliği ve Lastik Uyumu', sub: 'ETRTO J genişliği – taban tablosu', url: '/rehber/jant-genisligi-lastik-uyumu/', kw: 'genislik lastik uyumu etrto j' },
  { type: 'Rehber', title: 'Fren Kaliperi ile Jant Boşluğu', sub: 'Büyük fren (BBK) ve X-faktör kontrolü', url: '/rehber/fren-kaliperi-boslugu/', kw: 'fren kaliperi bosluk bbk brembo m sport amg' },
];

const POPULAR_URLS = [
  '/kategori/forged-jantlar/bbs/fi-r/',
  '/kategori/flow-forming-jantlar/enkei/ts5/',
  '/kategori/5x112-jantlar/',
  '/kategori/19-inc-jantlar/',
  '/araca-gore/bmw/3-serisi-g20/',
  '/rehber/jant-secimi/',
];

function normTr(s) {
  return String(s || '')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/[şŞ]/g, 's')
    .replace(/[ğĞ]/g, 'g')
    .replace(/[üÜ]/g, 'u')
    .replace(/[öÖ]/g, 'o')
    .replace(/[çÇ]/g, 'c')
    .toLowerCase()
    .replace(/["']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let indexPromise = null;
function loadSearchIndex() {
  if (!indexPromise) {
    indexPromise = fetch('/api/wheels-index', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('api fail'))))
      .catch(() => fetch('/js/wheels-index.json?v=20261220_69').then((r) => (r.ok ? r.json() : [])).catch(() => []))
      .then((wheels) => {
        const wheelItems = wheels.map((w) => ({
          type: w.badge || 'Jant',
          title: w.full,
          sub: w.specs,
          url: w.url,
          img: w.img,
          isWheel: true,
          kw: `${w.brand} ${w.tech} ${(w.pcds || []).join(' ')} ${w.dmin} ${w.dmax} inc`,
        }));
        const staticItems = STATIC_ITEMS.map((it) =>
          it.url === '/kategori/tum-jantlar/'
            ? { ...it, sub: `Katalogdaki ${wheels.length} modeli filtreleyin` }
            : it
        );
        const all = [...wheelItems, ...staticItems].map((it) => ({
          ...it,
          _title: normTr(it.title),
          _sub: normTr(it.sub),
          _type: normTr(it.type),
          _hay: normTr(`${it.title} ${it.sub} ${it.type} ${it.kw || ''}`),
        }));
        return all;
      });
  }
  return indexPromise;
}

function scoreItem(item, tokens, qNorm) {
  let score = 0;
  for (const tok of tokens) {
    if (!item._hay.includes(tok)) return 0;
    if (item._title.startsWith(tok)) score += 10;
    else if (item._title.includes(tok)) score += 6;
    else if (item._sub.includes(tok)) score += 3;
    else score += 1;
  }
  if (item._title === qNorm) score += 20;
  else if (item._title.includes(qNorm)) score += 8;
  if (item.isWheel) score += 2;
  return score;
}

let initialized = false;
export function initHeaderSearch(els) {
  const { root, toggle, input, clearBtn, results } = els || {};
  if (!root || !input || !results || initialized) return;
  initialized = true;

  let itemsCache = [];
  let activeIdx = -1;
  let lastQuery = null;

  const setOpen = (open) => {
    results.hidden = !open;
    input.setAttribute('aria-expanded', String(open));
    if (!open) activeIdx = -1;
  };

  const renderList = (list, heading, isEmptyQuery) => {
    activeIdx = -1;
    if (!list.length) {
      results.innerHTML =
        `<div class='hs-empty'>` +
        `<p><strong>Sonuç bulunamadı.</strong> Farklı bir marka, model, çap veya bijon aralığı deneyin.</p>` +
        `<div class='hs-empty-links'><a href='/kategori/tum-jantlar/'>Tüm Jantlar</a><a href='/araca-gore/'>Araca Göre Ara</a></div>` +
        `</div>`;
      setOpen(true);
      return;
    }

    const rows = list
      .map((it, i) => {
        const media = it.img
          ? `<img class='hs-thumb' src='${escHtml(it.img)}' width='40' height='40' alt='' loading='lazy' decoding='async'>`
          : `<span class='hs-ico' aria-hidden='true'><svg viewBox='0 0 24 24'><circle cx='11' cy='11' r='7'/><line x1='20' y1='20' x2='16.5' y2='16.5'/></svg></span>`;
        return (
          `<li role='option' id='hs-opt-${i}' aria-selected='false'>` +
          `<a class='hs-item' href='${escHtml(it.url)}'>` +
          `${media}` +
          `<span class='hs-meta'><span class='hs-title'>${escHtml(it.title)}</span><span class='hs-sub'>${escHtml(it.sub)}</span></span>` +
          `<span class='hs-tag'>${escHtml(it.type)}</span>` +
          `</a></li>`
        );
      })
      .join('');

    const footer = isEmptyQuery
      ? ''
      : `<div class='hs-foot'><a href='/kategori/tum-jantlar/'>Tüm kataloğu gör →</a></div>`;
    results.innerHTML = `<div class='hs-head'>${escHtml(heading)}</div><ul class='hs-list'>${rows}</ul>${footer}`;
    setOpen(true);
  };

  const updateHighlight = (nextIdx) => {
    const opts = [...results.querySelectorAll('.hs-list li[role="option"]')];
    if (!opts.length) return;
    if (nextIdx < 0) nextIdx = opts.length - 1;
    if (nextIdx >= opts.length) nextIdx = 0;
    opts.forEach((li, i) => {
      const on = i === nextIdx;
      li.classList.toggle('is-active', on);
      li.setAttribute('aria-selected', String(on));
    });
    activeIdx = nextIdx;
    opts[activeIdx].scrollIntoView({ block: 'nearest' });
  };

  const runSearch = () => {
    const raw = input.value;
    if (clearBtn) clearBtn.hidden = raw.length === 0;
    const qNorm = normTr(raw);
    if (qNorm === lastQuery && !results.hidden) return;
    lastQuery = qNorm;

    if (!itemsCache.length) return;

    if (!qNorm) {
      const popular = POPULAR_URLS.map((u) => itemsCache.find((x) => x.url === u)).filter(Boolean);
      renderList(popular, 'Popüler Aramalar', true);
      return;
    }

    const tokens = qNorm.split(' ').filter(Boolean);
    const hits = [];
    for (const it of itemsCache) {
      const sc = scoreItem(it, tokens, qNorm);
      if (sc > 0) hits.push({ it, sc });
    }
    hits.sort((a, b) => b.sc - a.sc || a.it.title.localeCompare(b.it.title, 'tr'));
    renderList(
      hits.slice(0, 8).map((h) => h.it),
      `Sonuçlar (${hits.length})`,
      false
    );
  };

  loadSearchIndex().then((all) => {
    itemsCache = all;
    if (document.activeElement === input || root.classList.contains('is-open')) {
      lastQuery = null;
      runSearch();
    }
  });

  input.addEventListener('focus', () => {
    lastQuery = null;
    runSearch();
  });

  input.addEventListener('input', runSearch);

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (results.hidden) runSearch();
      updateHighlight(activeIdx + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!results.hidden) updateHighlight(activeIdx - 1);
    } else if (e.key === 'Enter') {
      const activeLink = results.querySelector('.hs-list li.is-active a');
      const firstLink = results.querySelector('.hs-list li a');
      const target = activeLink || firstLink;
      if (target) {
        e.preventDefault();
        location.href = target.getAttribute('href');
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
      root.classList.remove('is-open');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
      input.blur();
    }
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      input.value = '';
      clearBtn.hidden = true;
      lastQuery = null;
      input.focus();
      runSearch();
    });
  }

  // Eğer mobilde arama butonu üzerinden ilk açılış yapıldıysa hemen listeyi aç
  if (document.activeElement === input || root.classList.contains('is-open')) {
    runSearch();
  }
}
