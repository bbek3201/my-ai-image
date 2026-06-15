import { NextRequest, NextResponse } from "next/server";
import { getGeminiModel } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { imageBase64, mimeType } = await req.json();
    const model = getGeminiModel();
    const result = await model.generateContent([
      { inlineData: { data: imageBase64, mimeType } },
      {
        text: "Describe this image in detail. What ingredients or food items do you see?",
      },
    ]);
    return NextResponse.json({ result: result.response.text() });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
