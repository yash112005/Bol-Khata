import mongoose from 'mongoose';

const cache = globalThis.__bolKhataMongo || (globalThis.__bolKhataMongo = { conn: null, promise: null });
export async function connectMongo() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw Object.assign(new Error('MONGODB_URI is not configured. Add it to .env.'), { status: 503, code: 'MONGODB_URI_MISSING' });
  if (cache.conn?.readyState === 1) return cache.conn;
  if (!cache.promise) {
    cache.promise = mongoose.connect(uri, { maxPoolSize: 10, serverSelectionTimeoutMS: 8000, autoIndex: true })
      .then((connection) => { cache.conn = connection.connection; return cache.conn; })
      .catch((error) => { cache.promise = null; throw error; });
  }
  return cache.promise;
}
export default connectMongo;
