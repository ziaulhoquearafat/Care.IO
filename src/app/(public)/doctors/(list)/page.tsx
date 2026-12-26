import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { AskTheDesk } from "@/components/doctors/ask-the-desk";
import { DoctorCard, grid } from "@/components/doctors/card";
import { Pickers } from "@/components/doctors/pickers";
import { WeekRota } from "@/components/doctors/week-rota";
import { Motion } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { clinic } from "@/lib/clinic";
import { findDoctors, readSearch, type Search, sorts } from "@/lib/find";
import { comingDays, weekday } from "@/lib/slots";
import { dayLabel, todayKey } from "@/lib/time";
import { publicDoctors, publicSpecialties } from "@/server/public";

export const metadata: Metadata = { title: "Doctors", description: "See our doctors, their fees and when they’re free this week." };

const href = (s: Search, change: Partial<Search>) => {
  const query = new URLSearchParams(Object.entries({ ...s, ...change }).filter(([k, v]) => v && !(k === "sort" && v === "soon")));
  return query.size ? `/doctors?${query}` : "/doctors";
};

export default async function DoctorsPage({ searchParams }: PageProps<"/doctors">) {
  await connection(); // Free times change by the day, so never built ahead.
  const search = readSearch(await searchParams);
  const [doctors, specialties] = await Promise.all([publicDoctors(), publicSpecialties()]);
  const days = comingDays(todayKey());
  const found = findDoctors(doctors, search);
  const filtered = !!(search.q || search.specialty || search.day || search.who || search.fee);
  const dayOptions = days.map((key, i) => <option key={key} value={key}>{i ? dayLabel(key) : "Tomorrow"}</option>);
  const rota = days.map((key, i) => ({
    key,
    shifts: doctors
      .flatMap((d) => {
        const sitting = d.schedule.find((x) => x.day === weekday(key));
        return sitting ? [{ slug: d.slug, name: d.name, specialty: d.specialty.name, from: sitting.from, to: sitting.to, free: d.days[i].times.length }] : [];
      })
      .sort((a, b) => a.from - b.from),
  }));
  const pick = "min-h-11 max-w-44 cursor-pointer bg-background text-ui font-semibold";

  return (
    <Motion>
      <section data-hero className="on-navy -mt-18 grid min-h-[70svh] content-center gap-10 bg-navy pt-32 pb-14 text-on-navy">
        <div className="wrap text-center">
          <h1 data-rise className="mx-auto max-w-[14ch] text-display-lg">Who would you like to see?</h1>
        </div>
        <div className="wrap" data-rise>
          <Pickers className="mx-auto grid max-w-[860px] gap-1.5 rounded-panel bg-white p-2.5 text-[#0d2036] scheme-light sm:grid-cols-[1.5fr_1fr_auto]">
            <label className="px-3.5 py-1.5 text-small text-[#4a5b70]">
              Name or problem
              <input key={search.q} type="search" name="q" defaultValue={search.q} placeholder="Back pain, Dr. Nusrat, vaccines" autoComplete="off" className="block min-h-8 w-full bg-white text-body font-semibold text-[#0d2036] placeholder:font-normal placeholder:text-[#5d6d80]" />
            </label>
            <label className="px-3.5 py-1.5 text-small text-[#4a5b70]">
              Day
              <select key={search.day} name="day" defaultValue={search.day} className="block min-h-8 w-full bg-white text-body font-semibold text-[#0d2036]">
                <option value="">Any day</option>
                {dayOptions}
              </select>
            </label>
            <button className="min-h-14 rounded-control bg-[#0d2036] px-6 font-semibold text-white hover:bg-[#1d3f63]">Show doctors</button>
          </Pickers>
        </div>
      </section>

      <section id="words" className="scroll-mt-20 border-b py-3.5">
        <div className="wrap flex flex-wrap justify-between gap-x-6 gap-y-2.5">
          <nav aria-label="Specialty" className="flex max-w-full gap-1 overflow-x-auto">
            {[{ name: "Everyone", slug: "" }, ...specialties].map((s) => (
              <Link key={s.slug} href={href(search, { specialty: s.slug })} scroll={false} aria-current={search.specialty === s.slug ? "true" : undefined}
                className="inline-flex min-h-11 shrink-0 items-center rounded-control px-3.5 text-ui font-semibold hover:bg-muted aria-[current]:bg-secondary aria-[current]:text-secondary-foreground">
                {s.name}
              </Link>
            ))}
          </nav>
          <Pickers className="flex max-w-full gap-4 overflow-x-auto">
            <input type="hidden" name="q" value={search.q} />
            <input type="hidden" name="specialty" value={search.specialty} />
            <label className="flex shrink-0 items-center gap-1.5 text-small text-muted-foreground">
              Day
              <select key={search.day} name="day" defaultValue={search.day} className={pick}><option value="">Any day</option>{dayOptions}</select>
            </label>
            <label className="flex shrink-0 items-center gap-1.5 text-small text-muted-foreground">
              Doctor
              <select key={search.who} name="who" defaultValue={search.who} className={pick}>
                <option value="">Anyone</option><option value="woman">A woman</option><option value="man">A man</option>
              </select>
            </label>
            <label className="flex shrink-0 items-center gap-1.5 text-small text-muted-foreground">
              Fee
              <select key={search.fee} name="fee" defaultValue={search.fee} className={pick}>
                <option value="">Any fee</option><option value="800">Up to Tk 800</option><option value="1000">Up to Tk 1,000</option><option value="1500">Up to Tk 1,500</option>
              </select>
            </label>
            <label className="flex shrink-0 items-center gap-1.5 text-small text-muted-foreground">
              First
              <select key={search.sort} name="sort" defaultValue={search.sort} className={pick}>
                {Object.entries(sorts).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <noscript><button className="min-h-11 font-semibold underline">Apply</button></noscript>
          </Pickers>
        </div>
      </section>

      <section className="wrap pt-14 pb-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 aria-live="polite" className="text-display-sm">
            {found.length ? `${found.length} ${found.length === 1 ? "doctor" : "doctors"}` : doctors.length ? "Nobody fits all of that" : "No doctors yet"}
          </h2>
          {filtered && <Button asChild variant="outline" size="md"><Link href="/doctors" scroll={false}>Clear filters</Link></Button>}
        </div>
        {found.length ? (
          <div className={grid}>{found.map((d) => <DoctorCard key={d.slug} doctor={d} day={search.day} />)}</div>
        ) : (
          <p className="max-w-[52ch] text-muted-foreground">
            {doctors.length ? `${search.q ? `We looked for “${search.q}”. ` : ""}Loosen one thing and look again, or let the desk find a gap on ${clinic.phone}.` : `Our doctors’ pages aren’t up yet. Call the desk on ${clinic.phone}.`}
          </p>
        )}
      </section>

      {!!doctors.length && <WeekRota days={rota} />}
      <AskTheDesk />
    </Motion>
  );
}
