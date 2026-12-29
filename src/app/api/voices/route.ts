import { NextResponse } from "next/server";
import { getStore, saveVoice, upsertBusiness } from "@/lib/store";
import type { VoicePersona } from "@/lib/types";

export async function GET() {
  const s = await getStore();
  return NextResponse.json({ voices: s.voices });
}
export async function POST(req: Request) {
  const body = await req.json();
  if (body.action === "activate") {
    const biz = await upsertBusiness({ id: body.businessId, name: body.businessName, activeVoiceId: body.geminiVoice });
    return NextResponse.json({ business: biz });
  }
  const voice: VoicePersona = {
    id: body.id || `voice_local_${Date.now().toString(36)}`,
    businessId: body.businessId, displayName: body.displayName, kind: body.kind || "preset",
    geminiVoice: body.geminiVoice, style: body.style || "", description: body.description || "",
    createdAt: new Date().toISOString(),
  };
  await saveVoice(voice);
  return NextResponse.json({ voice });
}
