import { NextResponse } from "next/server";
import { checkStripe } from "@/server/payments";

/** The patient coming back. The payment page says how it went. */
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  await checkStripe(query.get("session_id") ?? "").catch((e) => console.error("[stripe return]", e instanceof Error ? e.message : "failed"));
  return NextResponse.redirect(new URL(`/book/pay/${encodeURIComponent(query.get("visit") ?? "")}`, request.url), 303);
}
