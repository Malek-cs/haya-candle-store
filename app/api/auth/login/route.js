import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "../../../../lib/mongodb";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "../../../../lib/auth";

// حماية من تخمين كلمة السر: 5 محاولات فاشلة خلال 15 دقيقة لنفس الإيميل أو نفس الـ IP = قفل مؤقت
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_WINDOW_MS = 15 * 60 * 1000;
let indexesReady = false;

function clientIp(request) {
  return (request.headers.get("x-forwarded-for") || "").split(",")[0].trim()
    || request.headers.get("x-real-ip")
    || "unknown";
}

async function attemptsCollection(db) {
  const col = db.collection("loginAttempts");
  if (!indexesReady) {
    // السجلات بتنمسح لحالها بعد انتهاء المدة (TTL index)
    await col.createIndex({ createdAt: 1 }, { expireAfterSeconds: LOCK_WINDOW_MS / 1000 });
    await col.createIndex({ key: 1, createdAt: 1 });
    indexesReady = true;
  }
  return col;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    const db = await getDb();
    const attempts = await attemptsCollection(db);
    const keys = [`email:${email}`, `ip:${clientIp(request)}`];
    const since = new Date(Date.now() - LOCK_WINDOW_MS);
    const counts = await Promise.all(
      keys.map((key) => attempts.countDocuments({ key, createdAt: { $gte: since } }))
    );
    if (counts.some((n) => n >= MAX_FAILED_ATTEMPTS)) {
      return NextResponse.json(
        { success: false, error: "محاولات كثيرة، جرّب بعد 15 دقيقة" },
        { status: 429 }
      );
    }
    const recordFailure = () =>
      attempts.insertMany(keys.map((key) => ({ key, createdAt: new Date() })));

    const admin = await db.collection("admins").findOne({ email });

    if (!admin) {
      await recordFailure();
      return NextResponse.json({ success: false }, { status: 401 });
    }

    const isBcryptHash = typeof admin.password === "string" && admin.password.startsWith("$2");
    let passwordMatches = false;

    if (isBcryptHash) {
      passwordMatches = await bcrypt.compare(password, admin.password);
    } else {
      // توافق مع الحسابات القديمة اللي كلمة سرها محفوظة نص عادي:
      // إذا طابقت، نرقّيها فوراً إلى هاش bcrypt عشان ما تبقى نص عادي بالداتابيز
      passwordMatches = password === admin.password;
      if (passwordMatches) {
        const hashed = await bcrypt.hash(password, 12);
        await db.collection("admins").updateOne(
          { _id: admin._id },
          { $set: { password: hashed } }
        );
      }
    }

    if (!passwordMatches) {
      await recordFailure();
      return NextResponse.json({ success: false }, { status: 401 });
    }

    await attempts.deleteMany({ key: { $in: keys } });

    const token = await createSessionToken(email);
    const response = NextResponse.json({ success: true });
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
    return response;
  } catch (e) {
    console.error("Login Error:", e.message);
    return NextResponse.json({ error: "حدث خطأ في الخادم" }, { status: 500 });
  }
}
