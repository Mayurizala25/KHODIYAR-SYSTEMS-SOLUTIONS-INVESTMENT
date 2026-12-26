import { NextResponse } from "next/server";
import {
  applyWebhookEvent,
  verifyWebhookSignature,
} from "@/lib/razorpay/server";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid or missing Razorpay webhook signature." },
      { status: 401 }
    );
  }

  try {
    const payload = JSON.parse(rawBody) as Parameters<typeof applyWebhookEvent>[0];
    applyWebhookEvent(payload);
    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json(
      { error: "Invalid webhook JSON payload." },
      { status: 400 }
    );
  }
}
