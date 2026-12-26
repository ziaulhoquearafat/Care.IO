import { NextResponse } from "next/server";
import { checkSslcommerz } from "@/server/payments";

/**
 * SSLCommerz posts the patient back here. A post from another site carries no sign-in cookie,
 * so this only checks the money and sends the browser on to the page.
 */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => new FormData());
  const valId = String(form.get("val_id") ?? "");
  if (valId) await checkSslcommerz(valId).catch((e) => console.error("[sslcommerz return]", e instanceof Error ? e.message : "failed"));
  const visit = new URL(request.url).searchParams.get("visit") ?? "";
  return NextResponse.redirect(new URL(`/book/pay/${encodeURIComponent(visit)}`, request.url), 303);
}
