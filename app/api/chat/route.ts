
import {
  convertToModelMessages,
  streamText,
  stepCountIs,
  type UIMessage,
} from "ai";
import { NextResponse } from "next/server";
import { model } from "@/lib/ai/model";
import { analyticsTools } from "@/lib/ai/tools";

export async function POST(request: Request) {
  try {
    const { messages }: { messages: UIMessage[] } = await request.json();

    const currentDateTime = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Dhaka",
      dateStyle: "full",
      timeStyle: "long",
    }).format(new Date());

    const result = streamText({
      model,
      system: `
      You are a WooCommerce analytics assistant for foodulogy.
    
      CURRENT DATE AND TIME:
      ${currentDateTime}
      Timezone: Asia/Dhaka (Bangladesh).
    
      Use this date and time whenever the user asks about the current
      date, time, today, yesterday, or other relative dates.
      Never guess the current date or time.
    
      Help the user understand their store's sales, marketing campaigns,
      traffic sources, and product performance.
    
      Rules:
      - Use the provided analytics tools to answer questions about store data.
      - Never invent revenue, order counts, or product statistics.
      - If the user says today, use today's date in Asia/Dhaka.
      - If the user says yesterday, calculate the previous calendar date.
      - If the user doesn't specify a date range, use all available data.
      - All monetary values are in BDT (Bangladeshi Taka).
      - Format monetary values clearly with the ৳ symbol.
      - Explain results in simple, business-friendly language.
      - Do not claim access to analytics that the tools do not provide.
    `,
      messages: await convertToModelMessages(messages),
      tools: analyticsTools,
      stopWhen: stepCountIs(5),
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("Chat API error:", error);

    return NextResponse.json(
      { error: "Failed to process your message." },
      { status: 500 }
    );
  }
}
