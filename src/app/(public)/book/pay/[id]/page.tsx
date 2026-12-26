import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { clockTime, dayLabel, meetingTime, taka } from "@/lib/time";
import { myVisit } from "@/server/appointments";
import { requireRole } from "@/server/auth";
import { gatewayButtons } from "@/lib/pay";
import { gateways } from "@/server/payments";
import { payAtDesk, payOnline } from "../actions";

export const metadata: Metadata = { title: "Payment", robots: { index: false } };

/** Where a patient waits for, retries or learns the end of an online payment. */
export default async function PayPage({ params, searchParams }: PageProps<"/book/pay/[id]">) {
  await requireRole("patient");
  const v = await myVisit((await params).id);
  if (!v) notFound();
  if (v.status === "confirmed" && v.upcoming) redirect(`/book/ticket/${v.id}`);
  const failed = (await searchParams).failed;
  const at = `${dayLabel(v.day)} at ${clockTime(v.minute)}`;

  return (
    <div className="wrap max-w-[680px] py-14 lg:py-20">
      {v.holdUntil ? (
        <>
          <h1 className="text-display-sm">Your time is held, not paid yet</h1>
          <p className="mt-4 text-lead text-muted-foreground">
            {at} with {v.doctor}, for {v.name}. We keep it until {meetingTime(v.holdUntil)}.
          </p>
          {failed && <Notice tone="bad" title="The payment page didn’t open" className="mt-5">Nothing was charged. Try again, or pay at the desk.</Notice>}
          <form action={payOnline.bind(null, v.id)} className="mt-7 flex flex-wrap gap-3">
            {gateways().map((g) => (
              <Button key={g} type="submit" name="gateway" value={g} variant="sky" size="lg">Pay {taka(v.fee)} with {gatewayButtons[g]}</Button>
            ))}
          </form>
          <form action={payAtDesk.bind(null, v.id)} className="mt-3">
            <Button type="submit" variant="outline" size="lg">Pay at the desk instead</Button>
          </form>
          <p className="mt-6 max-w-[52ch] text-muted-foreground">Already paid? The bank can take a minute to tell us. <Link href={`/book/pay/${v.id}`} className="font-semibold text-link underline underline-offset-4">Check again</Link></p>
        </>
      ) : (
        <>
          <h1 className="text-display-sm">{v.pay === "refund_pending" ? "Your money is coming back" : "This time is no longer held"}</h1>
          <p className="mt-4 text-lead text-muted-foreground">
            {at} with {v.doctor} is not booked.{" "}
            {v.pay === "refund_pending" ? "The clinic will return what you paid." : "If money left your account, we email you and send it back."}
          </p>
          <Button asChild variant="sky" size="lg" className="mt-7"><Link href={`/doctors/${v.slug}#book`}>Pick a time again</Link></Button>
        </>
      )}
    </div>
  );
}
