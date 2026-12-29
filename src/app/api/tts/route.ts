import { NextResponse } from "next/server";
import { geminiTTS } from "@/lib/gemini";

export async function POST(req: Request) {
  try {
    const { text, voice = "Kore", style } = await req.json();
    if (!text) return NextResponse.json({ error: "text manke" }, { status: 400 });
    const { wav, model } = await geminiTTS({ text, voice, style });
    return NextResponse.json({ audioBase64: Buffer.from(wav).toString("base64"), mimeType: "audio/wav", model });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
