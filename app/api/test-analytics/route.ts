
import { NextResponse } from "next/server";
import { getTopProducts } from "@/lib/analytics/products";

export async function GET() {
  try {
    const products = await getTopProducts({
      limit: 10,
      sortBy: "revenue",
    });

    return NextResponse.json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error("Product analytics error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch product analytics.",
      },
      { status: 500 }
    );
  }
}
