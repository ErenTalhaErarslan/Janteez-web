const { MongoClient } = require('mongodb');

const dbName = process.env.MONGODB_DB || 'janteez';

let cachedClient = global._janteezMongoClient || null;
let cachedPromise = global._janteezMongoPromise || null;

async function getDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not set');
  }

  if (cachedClient) {
    return cachedClient.db(dbName);
  }

  if (!cachedPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      family: 4,
      tls: true
    });
    cachedPromise = client.connect()
      .then((connected) => {
        cachedClient = connected;
        global._janteezMongoClient = connected;
        return connected;
      })
      .catch((err) => {
        cachedPromise = null;
        global._janteezMongoPromise = null;
        throw err;
      });
    global._janteezMongoPromise = cachedPromise;
  }

  const client = await cachedPromise;
  return client.db(dbName);
}

module.exports = { getDb };
