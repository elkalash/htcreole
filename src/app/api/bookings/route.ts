import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
export async function GET() {
  const s = await getStore();
  return NextResponse.json({ bookings: s.bookings });
}
