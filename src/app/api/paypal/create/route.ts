import { NextResponse } from "next/server";
import { createOrder } from "@/lib/paypal";

export async function POST(req: Request) {
  try {
    const { token } = (await req.json()) as { token?: string };
    const id = await createOrder(String(token ?? ""));
    return NextResponse.json({ id });
  } catch (e) {
    console.error("[paypal] create", e, (e as { data?: unknown }).data);
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
