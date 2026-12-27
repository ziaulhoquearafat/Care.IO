import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { clockTime, dayLabel, taka } from "@/lib/time";
import { bookingPeople, myHold } from "@/server/appointments";
import { getUser } from "@/server/auth";
import { gateways } from "@/server/payments";
import { publicDoctors } from "@/server/public";
import { BookForm } from "./form";

export const metadata: Metadata = { title: "Book a visit", robots: { index: false } };

export default async function BookPage({ params, searchParams }: PageProps<"/book/[slug]">) {
  await connection();
  const { slug } = await params;
  const [d] = await publicDoctors({ slug });
  if (!d) notFound();
  const { day, time } = await searchParams;
  const minute = Number(time);
  const picked = d.days.find((x) => x.key === day);
  if (!picked || !Number.isInteger(minute)) redirect(`/doctors/${slug}#book`);
  const free = picked.times.includes(minute);
  const user = await getUser();
  // Their own unpaid hold is why the time looks taken.
  const held = !free && user?.role === "patient" ? await myHold(slug, picked.key, minute) : null;
  if (held) redirect(`/book/pay/${held}`);
  const people = free && user?.role === "patient" ? await bookingPeople(slug, picked.key) : null;
  // Times closest to the lost one, then the first of the other days.
  const near = [
    ...[...picked.times].sort((a, b) => Math.abs(a - minute) - Math.abs(b - minute)).slice(0, 3).sort((a, b) => a - b).map((t) => [picked.key, t] as const),
    ...d.days.filter((x) => x.key !== picked.key && x.times.length).slice(0, 2).map((x) => [x.key, x.times[0]] as const),
  ];
  const back = encodeURIComponent(`/book/${slug}?day=${picked.key}&time=${minute}`);

  return (
    <div className="wrap grid gap-x-16 gap-y-8 py-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:py-16">
      <div className="max-lg:order-2">
        {!free ? (
          <>
            <h1 className="text-display-sm">{clockTime(minute)} isn’t free any more</h1>
            <p className="mt-4 max-w-[52ch] text-lead text-muted-foreground">Someone may have booked it a moment before you.{near.length ? ` ${d.name} is also free at these times.` : ""}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {near.map(([key, t]) => (
                <Button key={`${key}-${t}`} asChild variant="outline" size="md">
                  <Link href={`/book/${slug}?day=${key}&time=${t}`}>{key === picked.key ? "" : `${dayLabel(key)}, `}{clockTime(t)}</Link>
                </Button>
              ))}
            </div>
            <Button asChild size="md" className="mt-4"><Link href={`/doctors/${slug}#book`}>See the whole week</Link></Button>
          </>
        ) : !user ? (
          <>
            <h1 className="text-display-sm">{clockTime(minute)} is still free</h1>
            <p className="mt-4 max-w-[52ch] text-lead text-muted-foreground">Sign in and you come straight back to this time. It is yours once you confirm.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="sky" size="lg"><Link href={`/login?next=${back}`}>Sign in</Link></Button>
              <Button asChild variant="outline" size="lg"><Link href={`/register?next=${back}`}>Create an account</Link></Button>
            </div>
            <p className="mt-5 max-w-[52ch] text-muted-foreground">A new account needs a name, a phone number and an email. We never ask for your NID.</p>
          </>
        ) : !people ? (
          <Notice tone="wait" title="This is a staff account">
            Online booking is for patient accounts.{user.role === "desk" && <> <Link href={`/desk/new?day=${picked.key}&doctor=${slug}&time=${minute}`} className="font-semibold underline">Book it at the desk</Link>.</>}
          </Notice>
        ) : (
          <>
            <h1 className="text-display-sm">Who is this visit for?</h1>
            <p className="mt-3 text-lead text-muted-foreground">The desk will call this name.</p>
            <BookForm slug={slug} day={picked.key} minute={minute} doctor={d.name} fee={d.fee} people={people} online={gateways()} />
          </>
        )}
      </div>

      <aside aria-label="Your time" className="self-start overflow-hidden rounded-panel border bg-card max-lg:order-1 lg:sticky lg:top-22">
        {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary already sizes and crops it */}
        <img src={d.photo} alt="" width={600} height={750} className="aspect-[4/3] w-full object-cover object-top max-lg:hidden" />
        <div className="grid gap-4 p-6">
          <div>
            <h2 className="text-heading-sm">{d.name}</h2>
            <p className="text-muted-foreground">{d.specialty.name}</p>
          </div>
          <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-t pt-4">
            <dt className="font-display text-heading-sm font-semibold">{dayLabel(picked.key)}, {clockTime(minute)}</dt>
            <dd className="font-display text-heading-sm font-semibold">{taka(d.fee)}</dd>
            <dt className="text-muted-foreground">Twenty minutes</dt>
            <dd className="text-muted-foreground">Full fee</dd>
          </dl>
          <Link href={`/doctors/${slug}?day=${picked.key}#book`} className="justify-self-start font-semibold text-link underline underline-offset-4">Change the time</Link>
        </div>
      </aside>
    </div>
  );
}
