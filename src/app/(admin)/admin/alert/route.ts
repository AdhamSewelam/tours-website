import { NextResponse } from "next/server";
import { getSession } from "@/lib/admin";
import { unseenBookings } from "@/lib/booking-alert";

export const dynamic = "force-dynamic";

/** Polled by the dashboard to ring the booking alarm. */
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ unseen: 0, auth: false }, { status: 401 });
  return NextResponse.json({ unseen: await unseenBookings(session.uid) }, { headers: { "Cache-Control": "no-store" } });
}
