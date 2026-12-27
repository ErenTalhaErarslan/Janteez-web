'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');

const FONT_DIR = path.join(__dirname, '..', 'public', 'assets', 'fonts');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const CHARS = `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,;:!?-+()/"'&%@#©®°±·×âÂîÎûÛÇĞİÖŞÜçğıöşü–—‘’“”•…€₺←→↳✓✕ℹ|~`;

function fetchBuffer(url, headers = {}) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(fetchBuffer(res.headers.location, headers));
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    }).on('error', reject);
  });
}

async function downloadSubsetFont(familyQuery, outName) {
  const cssUrl = `https://fonts.googleapis.com/css2?family=${familyQuery}&text=${encodeURIComponent(CHARS)}&display=swap`;
  const cssBuf = await fetchBuffer(cssUrl, { 'User-Agent': UA });
  const css = cssBuf.toString('utf8');
  const m = css.match(/url\((https:\/\/[^)]+)\)\s*format\(['"]?woff2['"]?\)/);
  if (!m) {
    throw new Error(`No woff2 URL found in CSS for ${familyQuery}:\n${css.slice(0, 400)}`);
  }
  const woffBuf = await fetchBuffer(m[1], { 'User-Agent': UA });
  const magic = woffBuf.slice(0, 4).toString('ascii');
  if (magic !== 'wOF2') {
    throw new Error(`Invalid wOFF2 magic "${magic}" for ${outName}`);
  }
  fs.mkdirSync(FONT_DIR, { recursive: true });
  const outPath = path.join(FONT_DIR, outName);
  fs.writeFileSync(outPath, woffBuf);
  console.log(`Saved ${outName} (${woffBuf.length} bytes, magic=${magic})`);
}

(async () => {
  await downloadSubsetFont('Unbounded:wght@400;600;700;800;900', 'unbounded-tr-var.woff2');
  await downloadSubsetFont('Libre+Franklin:wght@400;500;600;700;800;900', 'libre-franklin-tr-var.woff2');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
