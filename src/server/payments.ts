import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { Types } from "mongoose";
import type { AppointmentDoc } from "@/models/appointment";
import type { PaymentDoc } from "@/models/payment";
import { dayLabel, taka } from "@/lib/time";
import { requireRole } from "./auth";
import { record } from "./log";
import { siteUrl } from "./email";
import { models } from "./models";
import { tell, when } from "./visit-email";

export type Gateway = "sslcommerz" | "stripe";
export const gatewayNames = { cash: "Cash", card: "Card at the desk", sslcommerz: "SSLCommerz", stripe: "Stripe" } as const;

/** A gateway is offered only when its keys are set. */
export const gateways = (): Gateway[] => [
  ...(process.env.SSLCOMMERZ_STORE_ID && process.env.SSLCOMMERZ_STORE_PASSWORD ? ["sslcommerz" as const] : []),
  ...(process.env.STRIPE_SECRET_KEY ? ["stripe" as const] : []),
];

const sslHost = () => (process.env.SSLCOMMERZ_LIVE === "true" ? "https://securepay.sslcommerz.com" : "https://sandbox.sslcommerz.com");

const stripe = async (path: string, body?: Record<string, string>) => {
  const answer = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: body ? "POST" : "GET",
    headers: { authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}` },
    body: body && new URLSearchParams(body),
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  const data = await answer.json();
  if (!answer.ok) throw new Error(`Stripe ${answer.status}: ${data.error?.message ?? "no reason"}`);
  return data;
};

type Row = AppointmentDoc & { _id: Types.ObjectId };

/** Opens the gateway's payment page for a held time and says where to send the patient. */
export async function startPayment(visit: Row, gateway: Gateway): Promise<string> {
  const { Payment } = await models();
  const tranId = `C${randomBytes(12).toString("hex")}`;
  const amount = Math.round(visit.fee * 100);
  const back = `${siteUrl}/book/pay/${visit._id}`;
  await Payment.create({ appointmentId: visit._id, provider: gateway, tranId, amount, status: "started" });
  // Nothing about the doctor's specialty or the reason for coming goes to a gateway.
  if (gateway === "stripe") {
    const session = await stripe("checkout/sessions", {
      mode: "payment",
      client_reference_id: tranId,
      // Stripe allows no less than 30 minutes. Money paid after our hold ran out is still handled.
      expires_at: String(Math.floor(Date.now() / 1000) + 31 * 60),
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "bdt",
      "line_items[0][price_data][unit_amount]": String(amount),
      "line_items[0][price_data][product_data][name]": "Clinic visit",
      ...(visit.patientEmail && { customer_email: visit.patientEmail }),
      success_url: `${siteUrl}/api/payments/stripe/return?session_id={CHECKOUT_SESSION_ID}&visit=${visit._id}`,
      cancel_url: back,
    });
    return session.url;
  }
  const returns = `${siteUrl}/api/payments/sslcommerz/return?visit=${visit._id}`;
  const answer = await fetch(`${sslHost()}/gwprocess/v4/api.php`, {
    method: "POST",
    body: new URLSearchParams({
      store_id: process.env.SSLCOMMERZ_STORE_ID!,
      store_passwd: process.env.SSLCOMMERZ_STORE_PASSWORD!,
      total_amount: (amount / 100).toFixed(2),
      currency: "BDT",
      tran_id: tranId,
      success_url: returns,
      fail_url: returns,
      cancel_url: returns,
      ipn_url: `${siteUrl}/api/payments/sslcommerz/ipn`,
      cus_name: visit.patientName,
      cus_email: visit.patientEmail ?? "",
      cus_phone: visit.phone,
      cus_add1: "Dhaka",
      cus_city: "Dhaka",
      cus_country: "Bangladesh",
      shipping_method: "NO",
      product_name: "Clinic visit",
      product_category: "Healthcare",
      product_profile: "non-physical-goods",
    }),
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  const data = await answer.json();
  if (data.status !== "SUCCESS" || !data.GatewayPageURL) throw new Error(`SSLCommerz: ${data.failedreason || answer.status}`);
  return data.GatewayPageURL;
}

type Proof = { amount: number; currency: string; reference?: string; risky?: boolean };

/**
 * Money a gateway says it took. Only call this with an answer checked with that gateway.
 * Safe to run any number of times, together or days apart.
 */
export async function settle(tranId: string, proof: Proof) {
  const { Appointment, Payment, Doctor } = await models();
  const payment = await Payment.findOne({ tranId }).lean<PaymentDoc>();
  if (!payment || (payment.status !== "started" && payment.status !== "failed")) return;
  const paid = { paidAt: new Date(), reference: proof.reference, risky: proof.risky };
  const owedBack = (reason: string) =>
    Payment.updateOne({ tranId, status: { $in: ["started", "failed"] } }, { ...paid, status: "refund_pending", reason });
  const done = () => Payment.updateOne({ tranId, status: { $in: ["started", "failed"] } }, { ...paid, status: "paid" });

  if (proof.currency.toUpperCase() !== "BDT" || proof.amount !== payment.amount) {
    console.error("[payment] amount or currency did not match", tranId);
    await owedBack("The amount didn’t match what was asked");
    return;
  }
  const id = payment.appointmentId;
  const visit = await Appointment.findById(id).lean<Row>();
  if (!visit) return void (await owedBack("The visit no longer exists"));
  // An earlier run got as far as the visit and stopped there.
  if (visit.paidTran === tranId) return void (await done());

  let taken = false;
  if (visit.startAt.getTime() > Date.now() || visit.status !== "expired") {
    try {
      // Matches only while nobody has paid. A hold that ran out takes its time back, if the index lets it.
      const row = await Appointment.findOneAndUpdate(
        { _id: id, pay: "unpaid", status: { $in: ["pending_payment", "expired", "confirmed", "checked_in"] } },
        [{ $set: {
          status: { $cond: [{ $in: ["$status", ["pending_payment", "expired"]] }, "confirmed", "$status"] },
          active: true, pay: "paid", method: payment.provider, paidAt: paid.paidAt, paidTran: tranId, holdUntil: "$$REMOVE",
        } }],
        { updatePipeline: true, returnDocument: "after" },
      ).lean<Row>();
      if (row) {
        await done();
        const doctor = await Doctor.findById(row.doctorId, "name").lean<{ name: string }>();
        tell(row.patientEmail, `Paid: your visit on ${dayLabel(row.day)}`, `${row.patientName}, your serial is ${row.serial}`,
          `${when(row.day, row.minute)} with ${doctor?.name ?? "your doctor"}. Receipt: ${taka(row.fee)} paid with ${gatewayNames[payment.provider]}, reference ${tranId}. Come ten minutes early.`);
        return;
      }
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;
      taken = true;
    }
  }
  // Another delivery of the same news may have just won.
  if ((await Appointment.findById(id, "paidTran").lean<Row>())?.paidTran === tranId) return;
  await owedBack(taken || visit.status === "expired" ? "Paid after the hold ran out and the time was gone" : visit.status === "cancelled" ? "Paid after the visit was cancelled" : "This visit was already paid");
  tell(visit.patientEmail, "We will return your payment", "Your payment will be returned",
    `${taka(payment.amount / 100)} arrived but could not be used for the visit on ${when(visit.day, visit.minute)}. The clinic will send it back.`);
}

/** Asks SSLCommerz itself. Nothing in the browser's or the IPN's own fields is trusted but the id to ask about. */
export async function checkSslcommerz(valId: string) {
  const query = new URLSearchParams({
    val_id: valId, store_id: process.env.SSLCOMMERZ_STORE_ID ?? "", store_passwd: process.env.SSLCOMMERZ_STORE_PASSWORD ?? "", format: "json",
  });
  const data = await (await fetch(`${sslHost()}/validator/api/validationserverAPI.php?${query}`, { signal: AbortSignal.timeout(15_000), cache: "no-store" })).json();
  if (data.status !== "VALID" && data.status !== "VALIDATED") return;
  await settle(String(data.tran_id), {
    amount: Math.round(Number(data.currency_amount) * 100),
    currency: String(data.currency_type),
    reference: data.bank_tran_id,
    risky: data.risk_level === "1",
  });
}

type Session = { client_reference_id: string | null; payment_status: string; amount_total: number; currency: string; payment_intent: string | null };

const settleSession = async (session: Session) => {
  if (session.payment_status !== "paid" || !session.client_reference_id) return;
  await settle(session.client_reference_id, { amount: session.amount_total, currency: session.currency, reference: session.payment_intent ?? undefined });
};

/** For the patient coming back from Stripe, so the visit is confirmed even before the webhook arrives. */
export async function checkStripe(sessionId: string) {
  if (/^cs_\w+$/.test(sessionId)) await settleSession(await stripe(`checkout/sessions/${sessionId}`));
}

/** Stripe's webhook. False means the signature is not theirs. */
export async function stripeEvent(payload: string, header: string) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET is not set");
  const parts = header.split(",").map((p) => p.split("="));
  const time = parts.find(([k]) => k === "t")?.[1];
  const expected = createHmac("sha256", secret).update(`${time}.${payload}`).digest();
  const signed = parts.some(([k, v]) => k === "v1" && v?.length === 64 && timingSafeEqual(Buffer.from(v, "hex"), expected));
  if (!signed || Math.abs(Date.now() / 1000 - Number(time)) > 300) return false;
  const event = JSON.parse(payload);
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") await settleSession(event.data.object);
  return true;
}

/** A gateway said the try failed. The hold stays, so the patient can try again until it runs out. */
export async function paymentFailed(tranId: string) {
  const { Payment } = await models();
  await Payment.updateOne({ tranId, status: "started" }, { status: "failed" });
}

/** The desk's own takings, kept beside the gateway ones so refunds are one list. */
export async function recordDeskPayment(appointmentId: Types.ObjectId, method: "cash" | "card", fee: number) {
  const { Payment } = await models();
  await Payment.create({ appointmentId, provider: method, tranId: `D${randomBytes(12).toString("hex")}`, amount: Math.round(fee * 100), status: "paid", paidAt: new Date() });
}

// ---------- the admin

async function paymentViews(filter: Record<string, unknown>, sort: Record<string, 1 | -1>) {
  const { Payment, Appointment } = await models();
  // shortcut: the latest 200, add pages when a clinic takes more than that between visits to this screen.
  const rows = await Payment.find(filter).sort(sort).limit(200).lean<(PaymentDoc & { _id: Types.ObjectId; createdAt: Date })[]>();
  const visits = await Appointment.find({ _id: { $in: rows.map((r) => r.appointmentId) } }).lean<Row[]>();
  return rows.map((r) => {
    const v = visits.find((x) => String(x._id) === String(r.appointmentId));
    return {
      id: String(r._id), provider: gatewayNames[r.provider], amount: r.amount / 100, status: r.status, tranId: r.tranId,
      reference: r.reference ?? "", reason: r.reason ?? "", risky: !!r.risky, at: r.paidAt ?? r.createdAt,
      name: v?.patientName ?? "Unknown", phone: v?.phone ?? "", day: v?.day ?? "",
    };
  });
}

export async function allPayments() {
  await requireRole("admin");
  return paymentViews({ status: { $in: ["paid", "refund_pending", "refunded"] } }, { paidAt: -1 });
}

export async function refundList() {
  await requireRole("admin");
  return paymentViews({ status: "refund_pending" }, { paidAt: 1 });
}

/** The admin returns the money in the gateway's panel or from the drawer, then says so here. */
export async function markRefunded(id: string) {
  const user = await requireRole("admin");
  if (!/^[a-f\d]{24}$/.test(id)) return;
  const { Payment, Appointment } = await models();
  const row = await Payment.findOneAndUpdate({ _id: id, status: "refund_pending" }, { status: "refunded", refundedAt: new Date(), refundedBy: user.id }, { returnDocument: "after" }).lean<PaymentDoc>();
  if (!row) return;
  // An extra payment going back doesn't change a visit that another payment covers.
  const visit = await Appointment.findOneAndUpdate(
    { _id: row.appointmentId, pay: "refund_pending", paidTran: { $in: [row.tranId, null] } },
    { pay: "refunded" },
  ).lean<Row>();
  const patient = visit ?? (await Appointment.findById(row.appointmentId).lean<Row>());
  await record(user, "money", `Marked ${taka(row.amount / 100)} as returned to ${patient?.patientName ?? "a patient"}`, row.reference ?? row.tranId);
  tell(patient?.patientEmail, "Your money was returned", "Your money was returned", `We sent ${taka(row.amount / 100)} back, the way you paid it. A bank can take a few days to show it.`);
}

/** The receipt for the patient's own paid visit. */
export async function myReceipt(visitId: string) {
  const user = await requireRole("patient");
  if (!/^[a-f\d]{24}$/.test(visitId)) return null;
  const { Appointment, Payment, Doctor } = await models();
  const v = await Appointment.findOne({ _id: visitId, patientUserId: user.id }).lean<Row>();
  if (!v) return null;
  const p = await Payment.findOne({ appointmentId: v._id, status: { $in: ["paid", "refund_pending", "refunded"] }, ...(v.paidTran && { tranId: v.paidTran }) }).lean<PaymentDoc>();
  if (!p) return null;
  const doctor = await Doctor.findById(v.doctorId, "name").lean<{ name: string }>();
  return {
    name: v.patientName, doctor: doctor?.name ?? "Doctor", day: v.day, minute: v.minute,
    amount: p.amount / 100, provider: gatewayNames[p.provider], tranId: p.tranId, status: p.status, at: p.paidAt!,
  };
}
