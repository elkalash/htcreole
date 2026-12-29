import { NextResponse } from "next/server";
import { designVoice } from "@/lib/gemini";
import { getBusiness, saveVoice } from "@/lib/store";
import type { VoicePersona } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const { businessId, displayName, description, gender } = await req.json();
    if (!displayName || !description) return NextResponse.json({ error: "displayName ak description obligatwa" }, { status: 400 });
    const business = await getBusiness(businessId);
    const { id, sampleBase64 } = await designVoice({ displayName, description, gender });
    const voice: VoicePersona = {
      id, businessId: business.id, displayName, kind: "designed", geminiVoice: id,
      style: description, description, gender, createdAt: new Date().toISOString(),
    };
    await saveVoice(voice);
    return NextResponse.json({ voice, sampleBase64 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
