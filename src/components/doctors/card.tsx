import Link from "next/link";
import { nextFree } from "@/lib/find";
import { clockTime, dayLabel, longDay, taka } from "@/lib/time";
import type { PublicDoctor } from "@/server/public";

/** `day` shows the times of that day instead of the soonest ones. */
export function DoctorCard({ doctor: d, day }: { doctor: PublicDoctor; day?: string }) {
  const free = day ? d.days.find((x) => x.key === day) : nextFree(d);
  const href = `/doctors/${d.slug}`;
  const chip = "max-sm:nth-[n+3]:hidden inline-flex min-h-11 items-center rounded-control border-[1.5px] border-input px-2.5 text-ui font-semibold hover:bg-muted";
  return (
    <article data-reveal className="grid content-start gap-2">
      <Link href={href} tabIndex={-1} aria-hidden className="group block overflow-hidden rounded-panel bg-secondary">
        {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary already sizes and crops it */}
        <img src={d.photo} alt="" width={600} height={750} loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04]" />
      </Link>
      <h3 className="mt-1 text-heading-sm"><Link href={href} className="hover:underline">{d.name}</Link></h3>
      <p className="flex flex-wrap justify-between gap-x-3 text-muted-foreground">
        <span>{d.specialty.name}</span>
        <span>{taka(d.fee)}</span>
      </p>
      {free?.times.length ? (
        <>
          <p className="font-semibold">Free {free.key === d.days[0].key ? "tomorrow" : longDay(free.key)}</p>
          <div className="flex flex-wrap gap-2">
            {free.times.slice(0, 3).map((t) => (
              <Link key={t} href={`${href}?day=${free.key}&time=${t}#book`} className={chip} aria-label={`${d.name}, ${dayLabel(free.key)}, ${clockTime(t)}`}>
                {clockTime(t)}
              </Link>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="font-semibold">{d.awayUntil ? `Away until ${dayLabel(d.awayUntil)}` : "No times this week"}</p>
          <div><Link href={href} className={chip}>See the profile</Link></div>
        </>
      )}
    </article>
  );
}

export const grid = "grid grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))] gap-x-5 gap-y-12 max-sm:grid-cols-2 max-sm:gap-x-3.5";
