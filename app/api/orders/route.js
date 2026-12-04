import { NextResponse } from "next/server";
import { getDb } from "../../../lib/mongodb";
import { ObjectId } from "mongodb";
import { requireAdmin } from "../../../lib/auth";
import { computeTotals, isValidJordanPhone, normalizeJordanPhone } from "../../../lib/pricing";

const MAX_CART_LINES = 30;
const MAX_QTY_PER_LINE = 50;
const ORDER_STATUSES = ["جديد", "قيد التجهيز", "تم التوصيل", "ملغي"];

const clean = (value, max) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);

// 1. GET: Fetch orders for the admin dashboard
export async function GET(request) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const db = await getDb();
    const orders = await db.collection("orders")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    return NextResponse.json(orders, { status: 200 });
  } catch (e) {
    console.error("Database Error:", e);
    return NextResponse.json({ error: "Failed to load orders" }, { status: 500 });
  }
}

// 2. POST: Handle new order submission
// الأسعار والتوفر والروائح كلها تنحسب من الداتابيز، مش من اللي بيبعته المتصفح
export async function POST(request) {
  try {
    const body = await request.json();
    const name = clean(body.name, 80);
    const street = clean(body.street, 300);
    const phone = normalizeJordanPhone(body.phone);
    const zone = clean(body.zone, 100);
    const notes = clean(body.notes, 500);
    const cart = Array.isArray(body.cart) ? body.cart : [];

    if (!name || !street || !phone || !zone) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (!isValidJordanPhone(phone)) {
      return NextResponse.json({ error: "Invalid phone number" }, { status: 400 });
    }
    if (cart.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }
    if (cart.length > MAX_CART_LINES) {
      return NextResponse.json({ error: "Too many items in one order" }, { status: 400 });
    }

    const ids = [];
    for (const line of cart) {
      const productId = line?.product?._id || line?.product?.id;
      if (!productId || !ObjectId.isValid(productId)) {
        return NextResponse.json({ error: "Invalid product" }, { status: 400 });
      }
      ids.push(String(productId));
    }

    const db = await getDb();
    const [zoneDoc, productDocs] = await Promise.all([
      db.collection("deliveryZones").findOne({ name: zone }),
      db.collection("products")
        .find({ _id: { $in: [...new Set(ids)].map((id) => new ObjectId(id)) } })
        .toArray(),
    ]);
    if (!zoneDoc) {
      return NextResponse.json({ error: "Invalid delivery zone" }, { status: 400 });
    }
    const productsById = new Map(productDocs.map((p) => [p._id.toString(), p]));

    const verifiedCart = [];
    const priceItems = [];
    for (let i = 0; i < cart.length; i++) {
      const line = cart[i];
      const productDoc = productsById.get(ids[i]);
      if (!productDoc || productDoc.inStock === false) {
        return NextResponse.json(
          { error: `Product "${clean(line?.product?.name, 80)}" is currently out of stock` },
          { status: 400 }
        );
      }

      // نقبل فقط الروائح الموجودة فعلاً بالمنتج
      const allowedScents = Array.isArray(productDoc.scents) ? productDoc.scents : [];
      const requestedScents = clean(line?.product?.selectedScent ?? line?.selectedScent, 300)
        .split(" / ").map((s) => s.trim()).filter(Boolean);
      const validScents = requestedScents.filter((s) => allowedScents.includes(s));
      if (allowedScents.length > 0 && validScents.length !== requestedScents.length) {
        return NextResponse.json(
          { error: `Please re-select the scent for "${productDoc.name}"` },
          { status: 400 }
        );
      }

      const qty = Math.min(MAX_QTY_PER_LINE, Math.max(1, Math.floor(Number(line.qty) || 1)));
      const price = Number(productDoc.price) || 0;
      priceItems.push({ price, qty });
      verifiedCart.push({
        product: { _id: productDoc._id.toString(), name: productDoc.name, price },
        qty,
        selectedScent: validScents.join(" / "),
      });
    }

    const totals = computeTotals({ items: priceItems, deliveryFee: Number(zoneDoc.fee) || 0 });

    const result = await db.collection("orders").insertOne({
      name,
      street,
      phone,
      zone,
      ...(notes ? { notes } : {}),
      cart: verifiedCart,
      ...totals,
      status: "جديد",
      createdAt: new Date(),
    });

    return NextResponse.json(
      { success: true, id: result.insertedId, ...totals, cart: verifiedCart },
      { status: 200 }
    );
  } catch (e) {
    console.error("POST Error:", e);
    return NextResponse.json({ error: "Something went wrong, please try again" }, { status: 500 });
  }
}

// 3. PATCH: Update order status (Admin only)
export async function PATCH(request) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id, status } = await request.json();
    if (!id || !ObjectId.isValid(id) || !ORDER_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 });
    }

    const db = await getDb();
    await db.collection("orders").updateOne(
      { _id: new ObjectId(id) },
      { $set: { status, updatedAt: new Date() } }
    );

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("PATCH Error:", e);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
