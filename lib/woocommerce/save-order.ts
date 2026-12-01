import { prisma } from "@/lib/prisma";
import { extractOrderAttribution } from "@/lib/woocommerce/attribution";
import type {
  WooCommerceOrder,
} from "@/lib/woocommerce/types";

// WooCommerce GMT dates don't always include a trailing Z.
// Since these fields explicitly represent GMT, we append it.
function parseWooDate(
  gmtDate: string | undefined,
  localDate: string | undefined,
  fieldName: string
): Date {
  let value: string;

  if (gmtDate) {
    value = /(?:Z|[+-]\d{2}:\d{2})$/i.test(gmtDate)
      ? gmtDate
      : `${gmtDate}Z`;
  } else if (
    localDate &&
    /(?:Z|[+-]\d{2}:\d{2})$/i.test(localDate)
  ) {
    value = localDate;
  } else {
    throw new Error(
      `Missing reliable timezone information for ${fieldName}.`
    );
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid WooCommerce date: ${fieldName}`);
  }

  return date;
}

function validateOrder(order: WooCommerceOrder) {
  if (!Number.isInteger(order.id) || order.id <= 0) {
    throw new Error("Invalid WooCommerce order ID.");
  }

  if (!order.currency || order.currency.length !== 3) {
    throw new Error("Invalid order currency.");
  }

  if (!order.status) {
    throw new Error("Missing order status.");
  }

  if (!Array.isArray(order.line_items)) {
    throw new Error("Invalid order line items.");
  }

  for (const item of order.line_items) {
    if (
      !Number.isInteger(item.id) ||
      !Number.isInteger(item.product_id) ||
      !Number.isFinite(Number(item.quantity)) ||
      Number(item.quantity) <= 0
    ) {
      throw new Error("Invalid WooCommerce order item.");
    }
  }
}

export async function saveWooCommerceOrder(
  order: WooCommerceOrder
) {
  validateOrder(order);

  const dateCreated = parseWooDate(
    order.date_created_gmt,
    order.date_created,
    "date_created"
  );

  const dateModified = parseWooDate(
    order.date_modified_gmt,
    order.date_modified,
    "date_modified"
  );

  // Extract both WooCommerce and PYS attribution.
  const attribution = extractOrderAttribution(
    order.meta_data ?? []
  );

  // Map WooCommerce line items.
  const lineItems = (order.line_items ?? []).map((item) => ({
    wooItemId: item.id,
    wooProductId: item.product_id,
    wooVariationId: item.variation_id || null,

    productName: item.name,
    sku: item.sku?.trim() || null,

    quantity: String(item.quantity),
    subtotal: item.subtotal,
    total: item.total,
  }));

  // Main order data.
  const orderData = {
    wooCustomerId: order.customer_id,
    orderNumber: order.number || null,

    status: order.status,
    currency: order.currency.toUpperCase(),

    total: order.total,
    discountTotal: order.discount_total,
    shippingTotal: order.shipping_total,
    totalTax: order.total_tax,

    paymentMethod: order.payment_method || null,
    paymentMethodTitle: order.payment_method_title || null,

    billingCity: order.billing?.city || null,
    billingState: order.billing?.state || null,
    billingCountry: order.billing?.country || null,

    shippingCity: order.shipping?.city || null,
    shippingState: order.shipping?.state || null,
    shippingCountry: order.shipping?.country || null,

    dateCreated,
    dateModified,
  };

  // Save everything atomically.
  return prisma.$transaction(async (tx) => {
    const savedOrder = await tx.order.upsert({
      where: {
        wooOrderId: order.id,
      },

      create: {
        wooOrderId: order.id,

        ...orderData,

        attribution: {
          create: attribution,
        },

        items: {
          create: lineItems,
        },
      },

      update: {
        ...orderData,

        attribution: {
          upsert: {
            create: attribution,
            update: attribution,
          },
        },

        // Replace old items with the latest WooCommerce items.
        items: {
          deleteMany: {},
          create: lineItems,
        },
      },

      include: {
        attribution: true,
        items: true,
      },
    });

    return savedOrder;
  }, {
    maxWait: 10_000, // Wait up to 10 seconds to acquire a transaction
    timeout: 20_000, // Allow up to 20 seconds to complete it
  });
}