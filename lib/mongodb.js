import { MongoClient } from 'mongodb';

// اتصال واحد مشترك لكل الطلبات.
// مهم: لو فشل الاتصال (انقطاع شبكة لحظي أو الداتابيز ما ردّت)، ما بنحتفظ بالفشل،
// الطلب الجاي بيعيد المحاولة. قبل هيك السيرفر على Railway كان يضل معطّل لحد ما ينعمل له restart.
const options = {
  serverSelectionTimeoutMS: 7000, // نفشل خلال 7 ثواني (أقل من حد Netlify وهو 10 ثواني) بدل 30
};

function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set');
  }
  const promise = new MongoClient(uri, options).connect().catch((err) => {
    if (globalThis._mongoClientPromise === promise) {
      globalThis._mongoClientPromise = undefined;
    }
    throw err;
  });
  globalThis._mongoClientPromise = promise;
  return promise;
}

// كل الكولكشنز (products, orders, admins, deliveryZones) بنفس الداتابيز
export async function getDb() {
  const client = await (globalThis._mongoClientPromise || connect());
  return client.db(process.env.MONGODB_DB || 'hayastore');
}

// يشرح سبب فشل الاتصال بكلام واضح، بدون ما يكشف كلمة السر أو الرابط
export function describeDbError(err) {
  const name = err?.name || 'Error';
  const message = String(err?.message || '');
  if (message.includes('MONGODB_URI is not set')) {
    return 'MONGODB_URI is not set on the server. Add it in the hosting variables.';
  }
  if (name === 'MongoParseError' || /Invalid scheme|URI/i.test(message)) {
    return 'MONGODB_URI is malformed. Copy the connection string again from MongoDB Atlas.';
  }
  if (err?.code === 8000 || /auth|authentication|bad auth/i.test(message)) {
    return 'Database login failed: the username or password inside MONGODB_URI is wrong.';
  }
  if (name === 'MongoServerSelectionError' || /timed out|ECONNREFUSED|ENOTFOUND|querySrv/i.test(message)) {
    return 'Cannot reach the database. In MongoDB Atlas > Network Access, allow this server (for Railway: 0.0.0.0/0), and check the cluster is not paused.';
  }
  return `Database error (${name}).`;
}
