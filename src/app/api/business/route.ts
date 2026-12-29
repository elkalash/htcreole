import { NextResponse } from "next/server";
import { getStore, upsertBusiness } from "@/lib/store";
import { hasGeminiKey } from "@/lib/gemini";

export async function GET() {
  const s = await getStore();
  return NextResponse.json({ business: s.businesses[0], businesses: s.businesses, voices: s.voices, bookings: s.bookings, geminiConfigured: hasGeminiKey() });
}
export async function POST(req: Request) {
  const body = await req.json();
  const biz = await upsertBusiness(body);
  return NextResponse.json({ business: biz });
}
