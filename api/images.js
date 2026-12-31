const crypto = require('crypto');
const { Binary } = require('mongodb');
const { getDb } = require('./_lib/mongodb');
const { verifyAdminToken } = require('./_lib/auth');

const COLLECTION = 'images';
const MAX_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB
const ALLOWED_TYPES = new Set([
  'image/webp',
  'image/jpeg',
  'image/png',
  'image/avif',
  'image/gif'
]);

function getQueryId(req) {
  if (req.query && req.query.id) return String(req.query.id).trim();
  if (req.url) {
    try {
      const u = new URL(req.url, 'http://localhost');
      return (u.searchParams.get('id') || '').trim();
    } catch (e) {}
  }
  return '';
}

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch (e) {
      return {};
    }
  }
  return req.body;
}

module.exports = async function handler(req, res) {
  try {
    const db = await getDb();
    const col = db.collection(COLLECTION);

    if (req.method === 'GET') {
      const id = getQueryId(req);
      if (!id) {
        return res.status(400).json({ error: 'Görsel id gerekli.' });
      }

      const doc = await col.findOne({ id });
      if (!doc || !doc.data) {
        return res.status(404).json({ error: 'Görsel bulunamadı.' });
      }

      const raw = doc.data;
      const buf = Buffer.isBuffer(raw)
        ? raw
        : (raw && raw.buffer
          ? Buffer.from(
              raw.buffer.subarray(
                0,
                typeof raw.length === 'function' ? raw.length() : raw.buffer.length
              )
            )
          : Buffer.from(raw || ''));

      res.setHeader('Content-Type', doc.contentType || 'image/webp');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('Content-Length', buf.length);
      if (typeof res.send === 'function') {
        return res.status(200).send(buf);
      }
      res.statusCode = 200;
      return res.end(buf);
    }

    const session = verifyAdminToken(req);
    if (!session) {
      return res.status(401).json({ error: 'Yetkisiz erişim. Lütfen tekrar giriş yapın.' });
    }

    if (req.method === 'POST') {
      const body = parseBody(req);
      const contentType = String(body.contentType || '').trim().toLowerCase();
      if (!ALLOWED_TYPES.has(contentType)) {
        return res.status(400).json({ error: 'Desteklenmeyen görsel formatı. WebP, JPG, PNG, AVIF veya GIF seçin.' });
      }

      let base64 = String(body.data || '').trim();
      const dataUrlMatch = base64.match(/^data:[^;]+;base64,(.+)$/);
      if (dataUrlMatch) base64 = dataUrlMatch[1];

      if (!base64) {
        return res.status(400).json({ error: 'Görsel verisi boş.' });
      }

      const buf = Buffer.from(base64, 'base64');
      if (buf.length === 0 || buf.length > MAX_SIZE_BYTES) {
        return res.status(400).json({ error: 'Görsel boyutu 0 ile 3 MB arasında olmalıdır.' });
      }

      const id = `img-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
      const filename = String(body.filename || 'wheel.webp').slice(0, 120);

      await col.insertOne({
        id,
        filename,
        contentType,
        size: buf.length,
        data: new Binary(buf),
        createdAt: new Date()
      });

      return res.status(201).json({
        id,
        url: `/api/images?id=${id}`,
        contentType,
        size: buf.length
      });
    }

    if (req.method === 'DELETE') {
      const body = parseBody(req);
      const id = getQueryId(req) || (body.id ? String(body.id).trim() : '');
      if (!id) {
        return res.status(400).json({ error: 'Görsel id gerekli.' });
      }

      await col.deleteOne({ id });
      return res.status(200).json({ deleted: true, id });
    }

    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API /api/images error:', err);
    return res.status(500).json({ error: 'Görsel veritabanı hatası: ' + err.message });
  }
};
