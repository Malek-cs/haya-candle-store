import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import { getDb } from "../../../lib/mongodb";
import { requireAdmin } from "../../../lib/auth";

// القائمة دايماً طازجة للوحة التحكم
export const dynamic = "force-dynamic";

// يقبل scents أو flavors (مصفوفة أو نص مفصول بفواصل)
function parseScents(body) {
  const raw = Array.isArray(body.scents) ? body.scents
            : Array.isArray(body.flavors) ? body.flavors
            : typeof body.flavors === "string" ? body.flavors.split(",")
            : typeof body.scents === "string" ? body.scents.split(",")
            : [];
  return [...new Set(raw.map((s) => String(s).trim()).filter(Boolean))].slice(0, 40);
}

function parseImage(image) {
  const value = String(image || "").trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value) || value.startsWith("/")) return value;
  return `/products/${value}`;
}

// يبني بيانات المنتج من الطلب ويتحقق منها؛ يرجع { error } لو في مشكلة
function buildProduct(body) {
  const name = String(body.name || "").trim().slice(0, 120);
  const price = Number.parseFloat(body.price);
  if (!name) return { error: "اسم المنتج مطلوب" };
  if (!Number.isFinite(price) || price < 0) return { error: "السعر غير صحيح" };

  const scentsCount = Number.parseInt(body.scentsCount, 10);
  return {
    data: {
      name,
      price: Math.round(price * 1000) / 1000,
      image: parseImage(body.image),
      desc: String(body.desc || "").trim().slice(0, 2000),
      category: body.category || "فردي",
      inStock: body.inStock !== undefined ? Boolean(body.inStock) : true,
      scents: parseScents(body),
      scentsCount: Number.isFinite(scentsCount) && scentsCount > 0 ? Math.min(scentsCount, 20) : 1,
    },
  };
}

// بعد أي تعديل نحدّث الصفحات العامة فوراً (الرئيسية، صفحة المنتج، السايت ماب)
function refreshPublicPages(id) {
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  if (id) revalidatePath(`/product/${id}`);
}

function getId(request) {
  const id = new URL(request.url).searchParams.get("id");
  return id && ObjectId.isValid(id) ? id : null;
}

// 1. جلب المنتجات (GET) - عام
export async function GET() {
  try {
    const db = await getDb();
    const products = await db.collection("products")
      .find({})
      .sort({ inStock: -1, createdAt: -1 })
      .toArray();
    return NextResponse.json(products);
  } catch (e) {
    console.error("GET products error:", e);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}

// 2. إضافة منتج جديد (POST) - أدمن فقط
export async function POST(request) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }
  try {
    const { data, error } = buildProduct(await request.json());
    if (error) return NextResponse.json({ error }, { status: 400 });

    const db = await getDb();
    const now = new Date();
    const result = await db.collection("products").insertOne({ ...data, createdAt: now, updatedAt: now });
    refreshPublicPages(result.insertedId.toString());
    return NextResponse.json({ success: true, id: result.insertedId });
  } catch (e) {
    console.error("POST product error:", e);
    return NextResponse.json({ error: "حدث خطأ في الخادم" }, { status: 500 });
  }
}

// 3. حذف منتج (DELETE) - أدمن فقط
export async function DELETE(request) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }
  const id = getId(request);
  if (!id) return NextResponse.json({ error: "ID مطلوب" }, { status: 400 });
  try {
    const db = await getDb();
    await db.collection("products").deleteOne({ _id: new ObjectId(id) });
    refreshPublicPages(id);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("DELETE product error:", e);
    return NextResponse.json({ error: "حدث خطأ في الخادم" }, { status: 500 });
  }
}

// 4. تعديل منتج (PUT) - أدمن فقط
export async function PUT(request) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }
  const id = getId(request);
  if (!id) return NextResponse.json({ error: "ID مطلوب" }, { status: 400 });
  try {
    const { data, error } = buildProduct(await request.json());
    if (error) return NextResponse.json({ error }, { status: 400 });

    const db = await getDb();
    await db.collection("products").updateOne(
      { _id: new ObjectId(id) },
      { $set: { ...data, updatedAt: new Date() } }
    );
    refreshPublicPages(id);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("PUT product error:", e);
    return NextResponse.json({ error: "حدث خطأ في الخادم" }, { status: 500 });
  }
}
