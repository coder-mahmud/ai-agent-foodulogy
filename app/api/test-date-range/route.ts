
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getBangladeshDateRange } from "@/lib/ai/date-range";

export async function GET() {
  const today = getBangladeshDateRange("2026-12-01", "2026-12-01");
  const yesterday = getBangladeshDateRange("2026-11-30", "2026-11-30");

  const [todayOrders, yesterdayOrders] = await Promise.all([
    prisma.order.findMany({
      where: {
        dateCreated: {
          gte: today.startDate,
          lte: today.endDate,
        },
      },
      select: {
        wooOrderId: true,
        dateCreated: true,
      },
      orderBy: { dateCreated: "asc" },
    }),

    prisma.order.findMany({
      where: {
        dateCreated: {
          gte: yesterday.startDate,
          lte: yesterday.endDate,
        },
      },
      select: {
        wooOrderId: true,
        dateCreated: true,
      },
      orderBy: { dateCreated: "asc" },
    }),
  ]);

  return NextResponse.json({
    today: {
      date: "2026-12-01",
      utcRange: today,
      orderCount: todayOrders.length,
      orders: todayOrders,
    },
    yesterday: {
      date: "2026-11-30",
      utcRange: yesterday,
      orderCount: yesterdayOrders.length,
      orders: yesterdayOrders,
    },
  });
}
