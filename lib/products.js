import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";

// توحيد أسماء الفئات (القديمة كانت بالعربي) عشان الفلترة والعرض تكون ثابتة
export function normalizeCategory(category) {
  if (["فردي", "شمع فردي", "Single", "Single Candle"].includes(category)) return "Single Candle";
  if (["بكج", "بكجات", "Package", "Packages"].includes(category)) return "Packages";
  return category || "Single Candle";
}

// نصلّح روابط الصور القديمة (بعضها فيه نص قبل http أو بدون /)
export function normalizeImage(image) {
  const raw = String(image || "").trim();
  if (!raw || raw === "/placeholder.png" || raw === "placeholder.png") return "";
  if (raw.includes("http")) return raw.substring(raw.indexOf("http"));
  return raw.startsWith("/") ? raw : `/${raw}`;
}

// يحوّل مستند Mongo لكائن عادي يقدر ينبعت من Server Component للـ Client
export function serializeProduct(doc) {
  const id = doc._id.toString();
  return {
    _id: id,
    id,
    name: doc.name || "",
    price: Number(doc.price) || 0,
    image: normalizeImage(doc.image),
    desc: doc.desc || "",
    category: normalizeCategory(doc.category),
    inStock: doc.inStock !== false,
    available: doc.inStock !== false,
    scents: Array.isArray(doc.scents) ? doc.scents.filter(Boolean) : [],
    scentsCount: Number(doc.scentsCount) || 1,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
  };
}

export async function getProducts() {
  const db = await getDb();
  const docs = await db.collection("products")
    .find({})
    .sort({ inStock: -1, createdAt: -1 })
    .toArray();
  return docs.map(serializeProduct);
}

export async function getProductById(id) {
  if (!id || !ObjectId.isValid(id)) return null;
  const db = await getDb();
  const doc = await db.collection("products").findOne({ _id: new ObjectId(id) });
  return doc ? serializeProduct(doc) : null;
}

// أثناء الـ build ممكن ما يكون في اتصال بالداتابيز؛ وقتها نرجع قائمة فاضية بدل ما يفشل البناء.
// وقت التشغيل نخليه يرمي الخطأ، عشان Next يحتفظ بالنسخة القديمة السليمة من الصفحة بدل صفحة فاضية.
export async function getProductsSafe() {
  try {
    return await getProducts();
  } catch (e) {
    if (process.env.NEXT_PHASE === "phase-production-build") {
      console.warn("Products unavailable during build:", e.message);
      return [];
    }
    throw e;
  }
}
