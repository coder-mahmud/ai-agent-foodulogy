import { generateText } from "ai";
import { NextResponse } from "next/server";
import { model } from "@/lib/ai/model";

export async function GET() {
  try {
    const { text } = await generateText({
      model,
      prompt: "Calculate 125 + 275. Answer briefly.",
      maxOutputTokens: 100,
    });

    return NextResponse.json({
      success: true,
      response: text,
    });
  } catch (error) {
    console.error("Gemini API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: String(error),
      },
      { status: 500 }
    );
  }
}