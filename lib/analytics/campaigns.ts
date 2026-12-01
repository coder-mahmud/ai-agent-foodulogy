
import { prisma } from "@/lib/prisma";

const EXCLUDED_REVENUE_STATUSES = ["cancelled", "refunded"];

type DateRange = {
  startDate?: Date;
  endDate?: Date;
};

function buildDateFilter({ startDate, endDate }: DateRange) {
  return {
    ...(startDate || endDate
      ? {
          dateCreated: {
            ...(startDate ? { gte: startDate } : {}),
            ...(endDate ? { lte: endDate } : {}),
          },
        }
      : {}),
  };
}

// Group orders by source, medium, and campaign.
export async function getCampaignAnalytics({
  startDate,
  endDate,
}: DateRange = {}) {
  const orders = await prisma.order.findMany({
    where: {
      ...buildDateFilter({ startDate, endDate }),
      status: {
        notIn: EXCLUDED_REVENUE_STATUSES,
      },
    },
    select: {
      total: true,
      attribution: {
        select: {
          utmSource: true,
          utmMedium: true,
          utmCampaign: true,
        },
      },
    },
  });

  const campaigns = new Map<
    string,
    {
      source: string;
      medium: string;
      campaign: string;
      orderCount: number;
      totalRevenue: number;
    }
  >();

  for (const order of orders) {
    const source = order.attribution?.utmSource ?? "(not set)";
    const medium = order.attribution?.utmMedium ?? "(not set)";
    const campaign = order.attribution?.utmCampaign ?? "(not set)";

    const key = JSON.stringify([source, medium, campaign]);
    const existing = campaigns.get(key);

    if (existing) {
      existing.orderCount += 1;
      existing.totalRevenue += Number(order.total);
    } else {
      campaigns.set(key, {
        source,
        medium,
        campaign,
        orderCount: 1,
        totalRevenue: Number(order.total),
      });
    }
  }

  return Array.from(campaigns.values())
    .map((item) => ({
      ...item,
      averageOrderValue: item.totalRevenue / item.orderCount,
    }))
    .sort((a, b) => b.totalRevenue - a.totalRevenue);
}

// Group orders by traffic source only.
export async function getOrdersBySource({
  startDate,
  endDate,
}: DateRange = {}) {
  const orders = await prisma.order.findMany({
    where: {
      ...buildDateFilter({ startDate, endDate }),
      status: {
        notIn: EXCLUDED_REVENUE_STATUSES,
      },
    },
    select: {
      total: true,
      attribution: {
        select: {
          utmSource: true,
        },
      },
    },
  });

  const sources = new Map<
    string,
    {
      source: string;
      orderCount: number;
      totalRevenue: number;
    }
  >();

  for (const order of orders) {
    const source = order.attribution?.utmSource ?? "(not set)";
    const existing = sources.get(source);

    if (existing) {
      existing.orderCount += 1;
      existing.totalRevenue += Number(order.total);
    } else {
      sources.set(source, {
        source,
        orderCount: 1,
        totalRevenue: Number(order.total),
      });
    }
  }

  return Array.from(sources.values())
    .map((item) => ({
      ...item,
      averageOrderValue: item.totalRevenue / item.orderCount,
    }))
    .sort((a, b) => b.totalRevenue - a.totalRevenue);
}