import { NextResponse } from "next/server";
import { getBusiness, addBooking } from "@/lib/store";
import { geminiChat, parseBooking } from "@/lib/gemini";
import type { Booking } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const { businessId, history = [], userText } = await req.json();
    if (!userText) return NextResponse.json({ error: "userText manke" }, { status: 400 });
    const business = await getBusiness(businessId);
    const { text, model } = await geminiChat({ business, history, userText });
    const parsed = parseBooking(text);
    let booking: Booking | null = null;
    if (parsed) {
      booking = { id: `bk_${Date.now().toString(36)}`, businessId: business.id, ...parsed, raw: text, createdAt: new Date().toISOString() };
      await addBooking(booking);
    }
    return NextResponse.json({ text: text.replace(/\[BOOKING:[^\]]+\]/g, "").trim(), rawText: text, model, booking });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
