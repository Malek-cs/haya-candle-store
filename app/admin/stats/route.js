import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";

const NEW_STATUSES = ["جديد", "New", "new"];
const DELIVERED_STATUSES = ["تم التوصيل", "Delivered"];

export async function GET(request) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }
  try {
    const db = await getDb();
    const orders = db.collection("orders");

    const [totalProducts, totalOrders, newOrders, salesAgg, recentOrders] = await Promise.all([
      db.collection("products").countDocuments(),
      orders.countDocuments(),
      orders.countDocuments({ status: { $in: NEW_STATUSES } }),
      // المبيعات: فقط الطلبات اللي تم توصيلها
      orders.aggregate([
        { $match: { status: { $in: DELIVERED_STATUSES } } },
        { $group: { _id: null, total: { $sum: { $toDouble: { $ifNull: ["$totalPrice", 0] } } } } },
      ]).toArray(),
      orders.find({}).sort({ createdAt: -1 }).limit(5).toArray(),
    ]);

    return NextResponse.json({
      totalSales: (salesAgg[0]?.total || 0).toFixed(3),
      totalOrders,
      newOrders,
      totalProducts,
      recentOrders,
    });
  } catch (e) {
    console.error("Stats error:", e);
    return NextResponse.json({ error: "حدث خطأ في الخادم" }, { status: 500 });
  }
}
