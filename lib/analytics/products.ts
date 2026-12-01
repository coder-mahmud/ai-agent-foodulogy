
import { prisma } from "@/lib/prisma";

const EXCLUDED_REVENUE_STATUSES = ["cancelled", "refunded"];

export async function getTopProducts({
  startDate,
  endDate,
  limit = 10,
  sortBy = "revenue",
}: {
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  sortBy?: "revenue" | "quantity";
} = {}) {
  const orders = await prisma.order.findMany({
    where: {
      ...(startDate || endDate
        ? {
            dateCreated: {
              ...(startDate ? { gte: startDate } : {}),
              ...(endDate ? { lte: endDate } : {}),
            },
          }
        : {}),
      status: {
        notIn: EXCLUDED_REVENUE_STATUSES,
      },
    },

    select: {
      items: {
        select: {
          wooProductId: true,
          productName: true,
          quantity: true,
          total: true,
        },
      },
    },
  });

  const products = new Map<
    number,
    {
      productId: number;
      productName: string;
      quantitySold: number;
      orderCount: number;
      totalRevenue: number;
    }
  >();

  for (const order of orders) {
    const productsInOrder = new Set<number>();

    for (const item of order.items) {
      const existing = products.get(item.wooProductId);

      if (existing) {
        existing.quantitySold += Number(item.quantity);
        existing.totalRevenue += Number(item.total);
      } else {
        products.set(item.wooProductId, {
          productId: item.wooProductId,
          productName: item.productName,
          quantitySold: Number(item.quantity),
          orderCount: 0,
          totalRevenue: Number(item.total),
        });
      }

      productsInOrder.add(item.wooProductId);
    }

    for (const productId of productsInOrder) {
      const product = products.get(productId);

      if (product) {
        product.orderCount += 1;
      }
    }
  }

  return Array.from(products.values())
    .sort((a, b) =>
      sortBy === "quantity"
        ? b.quantitySold - a.quantitySold
        : b.totalRevenue - a.totalRevenue
    )
    .slice(0, Math.max(1, Math.floor(limit)));
}
