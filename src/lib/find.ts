import type { PublicDoctor } from "@/server/public";

export const sorts = { soon: "Soonest free", low: "Lowest fee", name: "A to Z" };
export type Search = { q: string; specialty: string; day: string; who: string; fee: string; sort: keyof typeof sorts };

/** Reads the address bar, ignoring anything it doesn't know. */
export function readSearch(params: Record<string, string | string[] | undefined>): Search {
  const one = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value.slice(0, 80) : "";
  };
  const sort = one("sort");
  return { q: one("q").trim(), specialty: one("specialty"), day: one("day"), who: one("who"), fee: one("fee"), sort: sort === "low" || sort === "name" ? sort : "soon" };
}

export const nextFree = (d: PublicDoctor) => d.days.find((day) => day.times.length);

/** Minutes from now-ish to the first free time, for sorting. */
function soonest(d: PublicDoctor, key: string) {
  const i = d.days.findIndex((day) => (key ? day.key === key : true) && day.times.length);
  return i < 0 ? Infinity : i * 1440 + d.days[i].times[0];
}

export function findDoctors(doctors: PublicDoctor[], s: Search) {
  const plain = (text: string) => text.toLowerCase().replace(/’/g, "'");
  const words = plain(s.q).replace(/^dr\.?\s+/, "");
  // The whole phrase beats single words, and only the best matches are shown.
  const score = (d: PublicDoctor) => {
    if (!words) return 1;
    const text = plain([d.name, d.specialty.name, d.specialty.say, d.bio].join(" "));
    return text.includes(words) ? 99 : words.split(/\s+/).filter((w) => w.length > 2 && text.includes(w)).length;
  };
  const scores = new Map(doctors.map((d) => [d, score(d)]));
  const best = Math.max(1, ...scores.values());
  const fits = (d: PublicDoctor) =>
    scores.get(d) === best &&
    (!s.specialty || d.specialty.slug === s.specialty) &&
    (!s.who || d.gender === s.who) &&
    (!Number(s.fee) || d.fee <= Number(s.fee)) &&
    (!s.day || d.days.some((day) => day.key === s.day && day.times.length));
  const by = {
    soon: (a: PublicDoctor, b: PublicDoctor) => soonest(a, s.day) - soonest(b, s.day),
    low: (a: PublicDoctor, b: PublicDoctor) => a.fee - b.fee,
    name: (a: PublicDoctor, b: PublicDoctor) => a.name.localeCompare(b.name),
  };
  return doctors.filter(fits).sort(by[s.sort]);
}
