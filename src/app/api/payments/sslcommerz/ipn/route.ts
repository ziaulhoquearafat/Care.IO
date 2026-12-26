import { checkSslcommerz, paymentFailed } from "@/server/payments";

/** SSLCommerz's own server calling. An error answers 500, so the news isn't marked as received. */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => new FormData());
  const [valId, status, tranId] = ["val_id", "status", "tran_id"].map((k) => String(form.get(k) ?? ""));
  if (status === "VALID" && valId) await checkSslcommerz(valId);
  // Only an unpaid try can be marked failed, so a made-up call here can't undo a payment.
  else if (status === "FAILED" || status === "CANCELLED") await paymentFailed(tranId);
  return new Response("ok");
}
