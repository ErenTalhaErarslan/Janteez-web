const { getDb } = require('./_lib/mongodb');
const { toWheelsIndexItem } = require('./_lib/wheel-helpers');

const COLLECTION = 'products';

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const db = await getDb();
    const docs = await db.collection(COLLECTION).find({}).sort({ sortOrder: 1, _id: 1 }).toArray();
    const items = docs.map((d) => {
      const { _id, sortOrder, ...rest } = d;
      return toWheelsIndexItem(rest);
    });
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(items);
  } catch (err) {
    console.error('API /api/wheels-index error:', err);
    return res.status(500).json({ error: 'Veritabanı hatası: ' + err.message });
  }
};
