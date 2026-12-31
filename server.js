const express = require('express');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT || 3000);

try {
  const envPath = path.join(ROOT, '.env.local');
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^([^#=]+)=(.*)$/);
      if (m && !process.env[m[1].trim()]) {
        process.env[m[1].trim()] = m[2].trim();
      }
    }
  }
} catch (err) {
  // Vercel read-only ortamında sessizce devam et
}

let redirects = {};
try {
  const redirFile = path.join(ROOT, 'build', 'redirects.json');
  if (fs.existsSync(redirFile)) {
    redirects = JSON.parse(fs.readFileSync(redirFile, 'utf8'));
  }
} catch (err) {}

const app = express();
app.use(express.json({ limit: '8mb' }));

// Eski URL yönlendirmeleri (301)
app.use((req, res, next) => {
  const key = req.path === '/' ? '/' : req.path.replace(/\/+$/, '').toLowerCase();
  if (redirects[key]) {
    return res.redirect(301, redirects[key]);
  }
  next();
});

// API / Backend rotaları (Admin paneli)
const authHandler = require('./api/auth');
const productsHandler = require('./api/products');
const imagesHandler = require('./api/images');
const wheelsIndexHandler = require('./api/wheels-index');
const { getDb } = require('./api/_lib/mongodb');
const { normalizeWheel } = require('./api/_lib/wheel-helpers');
const { renderProductPage } = require('./api/_lib/render-product-page');
app.all('/api/auth', (req, res) => authHandler(req, res));
app.all('/api/products', (req, res) => productsHandler(req, res));
app.all('/api/images', (req, res) => imagesHandler(req, res));
app.get('/api/wheels-index', (req, res) => wheelsIndexHandler(req, res));

// Admin paneli rotası
app.get(['/admin', '/admin/', '/admin.html'], (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'admin.html'));
});

function sendNotFound(req, res) {
  if (req.path.startsWith('/api/')) {
    return res.status(404).set('Cache-Control', 'no-store').json({ error: 'Bulunamadı' });
  }
  res
    .status(404)
    .set({
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    })
    .sendFile(
      path.join(PUBLIC_DIR, '404.html'),
      { cacheControl: false, etag: false, lastModified: false },
      (err) => {
        if (err && !res.headersSent) {
          res.status(404).type('text/plain; charset=utf-8').send('404 Not Found');
        }
      }
    );
}

// /404(.html) doğrudan çağrıldığında da gerçek 404 döndür
app.all(['/404', '/404/', '/404.html'], sendNotFound);

// Statik sayfalar ve varlıklar (public/ altındaki temiz URL klasörleri)
app.use(express.static(PUBLIC_DIR, { redirect: true }));

// Dinamik MongoDB ürün sayfası rotaları (admin panelinden eklenen yeni jantlar için)
async function handleDynamicProductPage(req, res, next) {
  try {
    const db = await getDb();
    const docs = await db.collection('products').find({}).sort({ sortOrder: 1, _id: 1 }).toArray();
    const allWheels = docs.map((d) => {
      const { _id, sortOrder, ...rest } = d;
      return normalizeWheel(rest);
    });

    const reqPath = req.path.endsWith('/') ? req.path.toLowerCase() : `${req.path.toLowerCase()}/`;
    const brandParam = String(req.params.brandSlug || '').toLowerCase();
    const modelParam = String(req.params.modelSlug || '').toLowerCase();

    const found = allWheels.find((w) => {
      const cUrl = String(w.canonicalUrl || '').toLowerCase();
      const oUrl = String(w.url || '').toLowerCase();
      if (cUrl && (cUrl === reqPath || `${cUrl.replace(/\/+$/, '')}/` === reqPath)) return true;
      if (oUrl && (oUrl === reqPath || `${oUrl.replace(/\/+$/, '')}/` === reqPath)) return true;
      return brandParam && modelParam && w.brandSlug === brandParam && w.modelSlug === modelParam;
    });

    if (!found) return next();

    const html = renderProductPage(found, allWheels);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(html);
  } catch (err) {
    console.error('Dynamic product page error:', err);
    return next();
  }
}

app.get(['/kategori/:techSlug/:brandSlug/:modelSlug', '/kategori/:techSlug/:brandSlug/:modelSlug/'], handleDynamicProductPage);
app.get(['/urun/:brandSlug/:modelSlug', '/urun/:brandSlug/:modelSlug/'], handleDynamicProductPage);

// 404 sayfası
app.use(sendNotFound);

app.use((err, req, res, next) => {
  console.error('Express error:', err);
  res.status(500).json({ error: 'Sunucu hatası oluştu.' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`JANTEEZ server running at http://localhost:${PORT}`);
  });
}

module.exports = app;
