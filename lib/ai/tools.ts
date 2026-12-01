import { tool } from "ai";
import { z } from "zod";
import { getSalesSummary } from "@/lib/analytics/sales";
import { getCampaignAnalytics } from "@/lib/analytics/campaigns";
import { getOrdersBySource } from "@/lib/analytics/campaigns";
import { getTopProducts } from "@/lib/analytics/products";
import { getBangladeshDateRange } from "@/lib/ai/date-range";




const dateRangeSchema = z.object({
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe("Start date in YYYY-MM-DD format."),
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .describe("End date in YYYY-MM-DD format."),
});

export const analyticsTools = {
  getSalesSummary: tool({
    description:
      "Get a sales summary including total revenue, order count, average order value, discounts, shipping, taxes, and order counts by status. Use this when the user asks about overall sales or revenue for a date range. If no dates are provided, return the all-time summary.",

    inputSchema: dateRangeSchema,

    execute: async ({ startDate, endDate }) => {
      return getSalesSummary(
        getBangladeshDateRange(startDate, endDate)
      );
    },    

    // execute: async ({ startDate, endDate }) => {
    //   return getSalesSummary({
    //     startDate: startDate ? new Date(`${startDate}T00:00:00`) : undefined,
    //     endDate: endDate
    //       ? new Date(`${endDate}T23:59:59.999`)
    //       : undefined,
    //   });
    // },
  }),

  getCampaignAnalytics: tool({
    description:
      "Get campaign performance grouped by traffic source, medium, and campaign. Returns order count, total revenue, and average order value. Use this when the user asks which marketing campaigns perform best or wants campaign-level performance.",
  
    inputSchema: dateRangeSchema,

    execute: async ({ startDate, endDate }) => {
      return getCampaignAnalytics(
        getBangladeshDateRange(startDate, endDate)
      );
    },
  
    // execute: async ({ startDate, endDate }) => {
    //   return getCampaignAnalytics({
    //     startDate: startDate ? new Date(`${startDate}T00:00:00`) : undefined,
    //     endDate: endDate
    //       ? new Date(`${endDate}T23:59:59.999`)
    //       : undefined,
    //   });
    // },
  }),
  

  getOrdersBySource: tool({
    description:
      "Get order count, total revenue, and average order value grouped by traffic source, such as Facebook, Google, or direct traffic. Use this when the user asks about traffic source performance or wants to compare marketing channels.",
  
    inputSchema: dateRangeSchema,

    execute: async ({ startDate, endDate }) => {
      return getOrdersBySource(
        getBangladeshDateRange(startDate, endDate)
      );
    },
  
    // execute: async ({ startDate, endDate }) => {
    //   return getOrdersBySource({
    //     startDate: startDate ? new Date(`${startDate}T00:00:00`) : undefined,
    //     endDate: endDate
    //       ? new Date(`${endDate}T23:59:59.999`)
    //       : undefined,
    //   });
    // },
  }),
  

  getTopProducts: tool({
    description:
      "Get the best-selling products ranked by revenue or quantity sold. Returns product name, product ID, quantity sold, number of orders containing the product, and total revenue. Use this when the user asks about top-selling products or product performance.",
  
    inputSchema: dateRangeSchema.extend({
      limit: z.number().int().min(1).max(50).default(10).describe(
        "Maximum number of products to return. Defaults to 10."
      ),
      sortBy: z.enum(["revenue", "quantity"]).default("revenue").describe(
        "Rank products by total revenue or quantity sold."
      ),
    }),

    execute: async ({ startDate, endDate, limit, sortBy }) => {
      return getTopProducts({
        ...getBangladeshDateRange(startDate, endDate),
        limit,
        sortBy,
      });
    },
    
  
    // execute: async ({ startDate, endDate, limit, sortBy }) => {
    //   return getTopProducts({
    //     startDate: startDate ? new Date(`${startDate}T00:00:00`) : undefined,
    //     endDate: endDate
    //       ? new Date(`${endDate}T23:59:59.999`)
    //       : undefined,
    //     limit,
    //     sortBy,
    //   });
    // },


  }),
  


};
