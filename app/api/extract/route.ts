import { NextRequest, NextResponse } from "next/server";
import { getGeminiModel } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();
    const model = getGeminiModel();
    const result = await model.generateContent(
      `Extract and list all ingredients from this text: ${text}`,
    );
    return NextResponse.json({ result: result.response.text() });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
