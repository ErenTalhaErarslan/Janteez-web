const { getDb } = require('./_lib/mongodb');
const { verifyAdminToken } = require('./_lib/auth');
const { normalizeWheel } = require('./_lib/wheel-helpers');

const COLLECTION = 'products';

function stripMongoId(doc) {
  if (!doc) return doc;
  const { _id, sortOrder, ...rest } = doc;
  return rest;
}

function buildPersistedMeta(product) {
  const n = normalizeWheel(product);
  return {
    tech: n.tech,
    canonicalUrl: n.canonicalUrl,
    brandSlug: n.brandSlug,
    brandDisplay: n.brandDisplay,
    dmin: n.dmin,
    dmax: n.dmax,
    kg: n.kg,
    pcds: n.pcds
  };
}

module.exports = async function handler(req, res) {
  try {
    const db = await getDb();
    const col = db.collection(COLLECTION);

    if (req.method === 'GET') {
      const docs = await col.find({}).sort({ sortOrder: 1, _id: 1 }).toArray();
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ products: docs.map((d) => normalizeWheel(stripMongoId(d))) });
    }

    const session = verifyAdminToken(req);
    if (!session) {
      return res.status(401).json({ error: 'Yetkisiz erişim. Lütfen tekrar giriş yapın.' });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});

      if (body.action === 'seed' && Array.isArray(body.products)) {
        const docs = body.products.map((p, idx) => ({
          ...p,
          ...buildPersistedMeta(p),
          sortOrder: idx,
          updatedAt: new Date()
        }));
        await col.deleteMany({});
        if (docs.length > 0) {
          await col.insertMany(docs);
        }
        return res.status(200).json({ seeded: docs.length, products: docs.map((d) => normalizeWheel(stripMongoId(d))) });
      }

      const product = body.product || body;
      if (!product || !product.id || !product.name) {
        return res.status(400).json({ error: 'Geçersiz ürün verisi.' });
      }

      const meta = buildPersistedMeta(product);
      const doc = {
        ...product,
        ...meta,
        sortOrder: typeof product.sortOrder === 'number' ? product.sortOrder : -Date.now(),
        updatedAt: new Date()
      };
      await col.updateOne({ id: doc.id }, { $set: doc }, { upsert: true });
      return res.status(201).json({ product: normalizeWheel(stripMongoId(doc)), savedToDb: true });
    }

    if (req.method === 'PUT') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const id = body.id;
      if (!id) {
        return res.status(400).json({ error: 'Ürün id gerekli.' });
      }

      const { _id, ...updateFields } = body;
      if (updateFields.name && updateFields.brand) {
        Object.assign(updateFields, buildPersistedMeta(updateFields));
      }
      updateFields.updatedAt = new Date();

      const result = await col.findOneAndUpdate(
        { id },
        { $set: updateFields },
        { returnDocument: 'after' }
      );

      if (!result) {
        return res.status(404).json({ error: 'Ürün bulunamadı.' });
      }
      return res.status(200).json({ product: normalizeWheel(stripMongoId(result)) });
    }

    if (req.method === 'DELETE') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const id = (req.query && req.query.id) || (body && body.id);
      if (!id) {
        return res.status(400).json({ error: 'Ürün id gerekli.' });
      }

      await col.deleteOne({ id });
      return res.status(200).json({ deleted: true, id });
    }

    res.setHeader('Allow', 'GET, POST, PUT, DELETE');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API /api/products error:', err);
    return res.status(500).json({ error: 'Veritabanı hatası: ' + err.message });
  }
};
