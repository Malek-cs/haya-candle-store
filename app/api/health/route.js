import { NextResponse } from "next/server";
import { getDb, describeDbError } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

// فحص سريع: افتح /api/health بالمتصفح عشان تعرف إذا الموقع متصل بالداتابيز
export async function GET() {
  const started = Date.now();
  try {
    const db = await getDb();
    const [products, zones] = await Promise.all([
      db.collection("products").estimatedDocumentCount(),
      db.collection("deliveryZones").estimatedDocumentCount(),
    ]);
    return NextResponse.json(
      { ok: true, database: "connected", products, deliveryZones: zones, ms: Date.now() - started },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    console.error("Health check failed:", e);
    return NextResponse.json(
      { ok: false, database: "error", reason: describeDbError(e), ms: Date.now() - started },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
