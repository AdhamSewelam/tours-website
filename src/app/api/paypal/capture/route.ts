import { NextResponse } from "next/server";
import { captureOrder } from "@/lib/paypal";

export async function POST(req: Request) {
  try {
    const { token, orderId } = (await req.json()) as { token?: string; orderId?: string };
    await captureOrder(String(token ?? ""), String(orderId ?? ""));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[paypal] capture", e, (e as { data?: unknown }).data);
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
