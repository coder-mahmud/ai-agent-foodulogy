import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { saveWooCommerceOrder } from "@/lib/woocommerce/save-order";


export async function GET() {
  console.log("WooCommerce webhook GET route reached!");

  return NextResponse.json({
    success: true,
    message: "WooCommerce webhook endpoint is reachable.",
  });
}


export async function POST(request: Request) {
  console.log("Webhook route hit!")
  try {
    const secret = process.env.WOOCOMMERCE_WEBHOOK_SECRET;

    if (!secret) {
      return NextResponse.json(
        { success: false, message: "Webhook configuration error." },
        { status: 500 }
      );
    }

    // Read raw request body
    const rawBody = await request.text();

    // Get WooCommerce signature
    const receivedSignature = request.headers.get(
      "x-wc-webhook-signature"
    );

    // Handle WooCommerce activation ping
    if (
      !receivedSignature &&
      /^webhook_id=\d+$/.test(rawBody)
    ) {
      return NextResponse.json({
        success: true,
        message: "Webhook activation ping acknowledged.",
      });
    }

    if (!receivedSignature) {
      return NextResponse.json(
        { success: false, message: "Missing webhook signature." },
        { status: 401 }
      );
    }

    // Generate expected HMAC-SHA256 signature
    const expectedSignature = createHmac("sha256", secret)
      .update(rawBody, "utf8")
      .digest("base64");

    // Compare signatures safely
    const receivedBuffer = Buffer.from(receivedSignature, "utf8");
    const expectedBuffer = Buffer.from(expectedSignature, "utf8");

    if (
      receivedBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(receivedBuffer, expectedBuffer)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid webhook signature." },
        { status: 401 }
      );
    }

    // Parse JSON after signature verification
    let payload;

    try {
      payload = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const savedOrder = await saveWooCommerceOrder(payload);

    return NextResponse.json({
      success: true,
      message: "WooCommerce order saved successfully.",
      orderId: savedOrder.wooOrderId,
    });


  } catch (error) {
    console.error("WooCommerce webhook processing failed:", {
      name: error instanceof Error ? error.name : "UnknownError",
      message: error instanceof Error ? error.message : "Unknown error",
      code:
        typeof error === "object" && error !== null && "code" in error
          ? error.code
          : undefined,
    });
  
    return NextResponse.json(
      { success: false, message: "Webhook processing failed." },
      { status: 500 }
    );
  }
}