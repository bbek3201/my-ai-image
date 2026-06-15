import { NextRequest, NextResponse } from "next/server";
import { getGeminiModel } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();
    const model = getGeminiModel();
    const result = await model.generateContent(message);
    return NextResponse.json({ result: result.response.text() });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
