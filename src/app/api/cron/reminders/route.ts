import { createHash, timingSafeEqual } from "node:crypto";
import { sendReminders } from "@/server/reminders";

export const maxDuration = 60;

const hash = (s: string) => createHash("sha256").update(s).digest();

/** Vercel calls this once a day (vercel.json) with "Bearer CRON_SECRET". Without the secret it does nothing. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !timingSafeEqual(hash(request.headers.get("authorization") ?? ""), hash(`Bearer ${secret}`)))
    return new Response("Not allowed", { status: 401 });
  return Response.json(await sendReminders());
}
