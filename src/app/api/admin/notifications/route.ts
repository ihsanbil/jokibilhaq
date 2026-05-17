import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth-helper";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    // Fetch notifications based on recent PENDING or PAID transactions
    // Priority: PAID (New Order needing attention) -> PENDING (Potential sales)
    const recentOrders = await prisma.transaction.findMany({
      where: {
        status: "PAID",
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
      select: {
        id: true,
        orderId: true,
        customerName: true,
        createdAt: true,
        status: true
      }
    });

    // Transform to notification format
    const notifications = recentOrders.map(order => ({
      id: order.id,
      title: "Pesanan Baru",
      message: `Order #${order.orderId} dari ${order.customerName}`,
      time: order.createdAt,
      type: "order"
    }));

    return NextResponse.json({ success: true, data: notifications });
  } catch (err) {
    console.error("Notification Error:", err);
    return NextResponse.json({ success: false, error: "Failed to fetch notifications" });
  }
}
