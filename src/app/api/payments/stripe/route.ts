import { stripeEvent } from "@/server/payments";

/** Stripe's webhook. An error answers 500, and Stripe sends the news again. */
export async function POST(request: Request) {
  const signed = await stripeEvent(await request.text(), request.headers.get("stripe-signature") ?? "");
  return new Response(signed ? "ok" : "bad signature", { status: signed ? 200 : 400 });
}
