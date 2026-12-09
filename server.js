const express = require('express');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT || 3000);

// Yerel geliştirme için .env.local yükle (Vercel salt-okunur ortamda hata vermez)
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
  // Vercel read-only veya env okuma hatasında sessizce process.env ile devam et
}

const app = express();
app.use(express.json({ limit: '5mb' }));

// Statik varlık klasörleri (public/)
app.use('/css', express.static(path.join(PUBLIC_DIR, 'css')));
app.use('/js', express.static(path.join(PUBLIC_DIR, 'js')));
app.use('/assets', express.static(path.join(PUBLIC_DIR, 'assets')));
app.use(express.static(PUBLIC_DIR));

// API / Backend rotaları
const authHandler = require('./api/auth');
const productsHandler = require('./api/products');
app.all('/api/auth', (req, res) => authHandler(req, res));
app.all('/api/products', (req, res) => productsHandler(req, res));

// HTML sayfa rotaları (hem uzantısız hem .html uzantılı)
app.get(['/', '/anasayfa', '/anasayfa/', '/index.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get(['/urunler', '/urunler/', '/tum-jantlar', '/tum-jantlar/', '/urunler.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'urunler.html'));
});

app.get(['/urun', '/urun/', '/urun.html', '/urun/:brand/:model', '/urun/:brand/:model/'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'urun.html'));
});

app.get(['/hakkimizda', '/hakkimizda/', '/manifesto', '/manifesto/', '/hakkimizda.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'hakkimizda.html'));
});

app.get(['/blog', '/blog/', '/blog.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'blog.html'));
});

app.get(['/iletisim', '/iletisim/', '/iletisim.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'iletisim.html'));
});

app.get(['/odeme', '/odeme/', '/odeme.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'odeme.html'));
});

app.get(['/admin', '/admin/', '/admin.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Beklenmeyen sunucu hatalarını yakala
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
