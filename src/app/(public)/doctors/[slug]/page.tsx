import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { Stars } from "@/components/bars";
import { DoctorCard, grid } from "@/components/doctors/card";
import { Motion } from "@/components/motion";
import { nextFree } from "@/lib/find";
import { clockTime, dayLabel, dayNames, taka, week } from "@/lib/time";
import { publicDoctors } from "@/server/public";
import { publicReviews } from "@/server/reviews";
import { Book } from "./book";

const find = cache(async (slug: string) => (await publicDoctors({ slug }))[0]);
const list = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`);

export async function generateMetadata({ params }: PageProps<"/doctors/[slug]">): Promise<Metadata> {
  await connection();
  const d = await find((await params).slug);
  return d ? { title: `${d.name}, ${d.specialty.name}`, description: `${d.degrees}. ${d.years} years in practice. See free times and the fee.` } : {};
}

export default async function DoctorPage({ params, searchParams }: PageProps<"/doctors/[slug]">) {
  await connection();
  const d = await find((await params).slug);
  if (!d) notFound();
  const reviews = await publicReviews(d.slug);
  const { day, time } = await searchParams;
  const others = (await publicDoctors()).filter((x) => x.slug !== d.slug && nextFree(x));
  const near = [...others.filter((x) => x.specialty.slug === d.specialty.slug), ...others.filter((x) => x.specialty.slug !== d.specialty.slug)].slice(0, 4);
  const sittings = week.flatMap((n) => d.schedule.filter((s) => s.day === n));
  const hours = [...new Set(sittings.map((s) => `${clockTime(s.from)} to ${clockTime(s.to)}`))];
  const facts = [
    ["Sits on", list(sittings.map((s) => dayNames[s.day]))],
    // Different hours on different days are listed day by day.
    ["Hours", hours.length === 1 ? hours[0] : sittings.map((s) => `${dayNames[s.day].slice(0, 3)} ${clockTime(s.from)} to ${clockTime(s.to)}`).join(", ")],
    ["First visit", taka(d.fee)],
    ["Again within 14 days", taka(d.fee / 2)],
  ];
  const see = d.specialty.say.split(",").map((s) => s.trim()).filter(Boolean);

  return (
    <Motion>
      <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-8 pt-8 pb-20 lg:grid-cols-[minmax(0,1fr)_400px]">
        <header className="on-navy grid items-end gap-6 overflow-hidden rounded-panel bg-navy px-6 pt-8 text-on-navy sm:grid-cols-[minmax(0,1fr)_minmax(0,300px)] sm:px-10 lg:col-start-1">
          <div className="self-center pb-2 sm:pb-8">
            <nav data-rise aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-ui text-on-navy-muted">
              <Link href="/doctors" className="underline underline-offset-4">Doctors</Link>
              <span aria-hidden>/</span>
              {d.specialty.on ? <Link href={`/specialties/${d.specialty.slug}`} className="underline underline-offset-4">{d.specialty.name}</Link> : <span>{d.specialty.name}</span>}
            </nav>
            <h1 data-rise className="mt-5 text-display-md">{d.name}</h1>
            <p data-rise className="mt-4 text-lead text-on-navy-muted">{d.specialty.name}. {d.degrees}. {d.years} {d.years === 1 ? "year" : "years"} in practice.</p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary already sizes and crops it */}
          <img data-rise src={d.photo} alt={d.name} width={600} height={750} className="aspect-[4/5] w-full rounded-t-panel object-cover max-sm:mx-auto max-sm:max-w-[300px]" />
        </header>

        <aside id="book" aria-label="Choose a time" className="scroll-mt-22 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div data-rise className="rounded-panel border bg-card p-6 lg:sticky lg:top-22">
            <h2 className="text-heading-md">{nextFree(d) ? "Choose a time" : `${d.name} is away`}</h2>
            {nextFree(d) ? (
              <Book slug={d.slug} days={d.days} fee={d.fee} start={{ day: String(day ?? ""), time: Number(time) }} />
            ) : (
              <p className="mt-3 text-muted-foreground">
                {d.awayUntil ? `Away until ${dayLabel(d.awayUntil)}.` : "No times this week."} <Link href={`/doctors?specialty=${d.specialty.slug}`} className="font-semibold text-link underline underline-offset-4">See who else is free</Link>
              </p>
            )}
          </div>
        </aside>

        <div className="divide-y lg:col-start-1 [&>section]:py-12">
          <section>
            <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
              {facts.map(([term, value]) => (
                <div key={term} data-reveal>
                  <dt className="text-muted-foreground">{term}</dt>
                  <dd className="font-display text-heading-sm font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          {d.bio && (
            <section>
              <h2 data-reveal className="text-display-sm">In their own words</h2>
              <p data-reveal className="mt-5 max-w-[60ch] text-lead wrap-anywhere">{d.bio}</p>
            </section>
          )}
          <section>
            <h2 data-reveal className="text-display-sm">Come to {d.name} for</h2>
            <ul className="mt-6 divide-y border-y">
              {see.map((item) => <li key={item} data-reveal className="py-4 font-display text-heading-md font-semibold first-letter:uppercase">{item}</li>)}
            </ul>
          </section>
        </div>
      </div>

      <section className="on-navy bg-navy py-20 text-on-navy">
        <div className="wrap max-w-[760px]">
          <h2 data-reveal className="text-display-sm">Registered, and checked by us</h2>
          <p data-reveal className="mt-5 text-lead text-on-navy-muted">
            {d.name}’s BMDC number is <b className="whitespace-nowrap text-white">{d.bmdcNo}</b>. We checked it and read the certificates before this page went up.
          </p>
        </div>
      </section>

      <section className="wrap grid gap-x-24 gap-y-8 py-20 lg:grid-cols-2">
        <h2 data-reveal className="text-display-sm">Bring these if you have them</h2>
        <ul className="divide-y border-y text-lead">
          {["Old prescriptions and reports", "The medicines you take now, in their boxes", "A list of what you want to ask"].map((item) => (
            <li key={item} data-reveal className="py-4">{item}</li>
          ))}
        </ul>
      </section>

      <section className="bg-muted py-20">
        <div className="wrap">
          <h2 data-reveal className="text-display-sm">
            {!reviews.count ? "No reviews yet" : `${reviews.average.toFixed(1)} out of 5, from ${reviews.count} ${reviews.count === 1 ? "visit" : "visits"}`}
          </h2>
          <p data-reveal className="mt-4 max-w-[52ch] text-lead text-muted-foreground">
            {reviews.count ? "Written by people who came for a visit." : "Only people who have come for a visit can write one."}
          </p>
          {!!reviews.count && (
            <ul className="mt-10 grid gap-x-16 md:grid-cols-2">
              {reviews.latest.map((r) => (
                <li key={r.id} data-reveal className="border-t py-5">
                  <Stars n={r.stars} />
                  {r.text && <p className="mt-2 text-lead whitespace-pre-line wrap-anywhere">{r.text}</p>}
                  <p className="mt-2 text-muted-foreground">{r.name}, {dayLabel(r.day)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {!!near.length && (
        <section className="wrap py-20">
          <h2 data-reveal className="mb-10 text-display-sm">{near[0].specialty.slug === d.specialty.slug ? "Also free this week" : "Other doctors"}</h2>
          <div className={grid}>{near.map((x) => <DoctorCard key={x.slug} doctor={x} />)}</div>
        </section>
      )}
    </Motion>
  );
}
