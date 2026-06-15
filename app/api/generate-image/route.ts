import { NextRequest, NextResponse } from "next/server";
import { InferenceClient } from "@huggingface/inference";

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    const client = new InferenceClient(process.env.HF_API_KEY!);
    const result = await client.textToImage({
      model: "black-forest-labs/FLUX.1-dev",
      inputs: prompt,
    });
    const blob = result as unknown as Blob;
    const arrayBuffer = await blob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64 = buffer.toString("base64");
    return NextResponse.json({ imageUrl: `data:image/png;base64,${base64}` });
  } catch (e: unknown) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
