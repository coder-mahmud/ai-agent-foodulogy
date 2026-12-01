import { prisma } from "@/lib/prisma";

const EXCLUDED_REVENUE_STATUSES = ["cancelled", "refunded"];

export async function getSalesSummary({
  startDate,
  endDate,
}: {
  startDate?: Date;
  endDate?: Date;
} = {}) {
  const dateFilter = {
    ...(startDate || endDate
      ? {
          dateCreated: {
            ...(startDate ? { gte: startDate } : {}),
            ...(endDate ? { lte: endDate } : {}),
          },
        }
      : {}),
  };

  const [totalOrders, revenueByCurrency, statusCounts] =
    await Promise.all([
      prisma.order.count({
        where: dateFilter,
      }),

      prisma.order.groupBy({
        by: ["currency"],
        where: {
          ...dateFilter,
          status: {
            notIn: EXCLUDED_REVENUE_STATUSES,
          },
        },
        _sum: {
          total: true,
          discountTotal: true,
          shippingTotal: true,
          totalTax: true,
        },
        _count: {
          id: true,
        },
      }),

      prisma.order.groupBy({
        by: ["status"],
        where: dateFilter,
        _count: {
          id: true,
        },
      }),
    ]);

  return {
    totalOrders,

    revenueByCurrency: revenueByCurrency.map((item) => {
      const revenue = Number(item._sum.total ?? 0);
      const revenueOrders = item._count.id;

      return {
        currency: item.currency,
        totalRevenue: revenue,
        revenueOrders,
        averageOrderValue:
          revenueOrders > 0 ? revenue / revenueOrders : 0,

        totalDiscounts: Number(item._sum.discountTotal ?? 0),
        totalShipping: Number(item._sum.shippingTotal ?? 0),
        totalTax: Number(item._sum.totalTax ?? 0),
      };
    }),

    orderCountByStatus: statusCounts.map((item) => ({
      status: item.status,
      count: item._count.id,
    })),
  };
}
