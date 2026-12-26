"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { clinic } from "@/lib/clinic";
import { clockTime, dayLabel, dayOfMonth, shortDay, taka } from "@/lib/time";

const parts = [["Morning", 0, 720], ["Afternoon", 720, 1020], ["Evening", 1020, 1440]] as const;

export function Book({ days, fee, start }: { days: { key: string; times: number[] }[]; fee: number; start: { day: string; time: number } }) {
  const first = days.find((d) => d.key === start.day && d.times.length) ?? days.find((d) => d.times.length)!;
  const [key, setKey] = useState(first.key);
  const [at, setAt] = useState(first.times.includes(start.time) ? start.time : null);
  const day = days.find((d) => d.key === key)!;
  return (
    <>
      <p className="mt-1.5 mb-4 flex justify-between gap-3 text-muted-foreground">
        <span>First visit, twenty minutes</span>
        <b className="text-foreground">{taka(fee)}</b>
      </p>
      <div role="group" aria-label="Day" className="-mx-6 flex gap-2 overflow-x-auto px-6 py-1">
        {days.map((d) => (
          <button key={d.key} type="button" disabled={!d.times.length} aria-pressed={d.key === key} onClick={() => { setKey(d.key); setAt(null); }}
            aria-label={`${dayLabel(d.key)}, ${d.times.length || "no"} free`}
            className="grid min-w-16 shrink-0 justify-items-center rounded-control border-[1.5px] border-input py-2 text-small disabled:border-dashed disabled:text-muted-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">
            {shortDay(d.key)}
            <b className="text-heading-sm">{dayOfMonth(d.key)}</b>
            {d.times.length ? `${d.times.length} free` : "Off"}
          </button>
        ))}
      </div>
      {parts.map(([name, from, to]) => {
        const times = day.times.filter((t) => t >= from && t < to);
        return !times.length ? null : (
          <div key={name}>
            <h3 className="mt-4 mb-2 text-ui font-semibold">{name}</h3>
            <div role="group" aria-label={`${name} times`} className="grid grid-cols-3 gap-2">
              {times.map((t) => (
                <button key={t} type="button" aria-pressed={t === at} onClick={() => setAt(t)}
                  className="min-h-11 rounded-control border-[1.5px] border-input text-ui font-semibold hover:bg-muted aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                  {clockTime(t)}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      {/* Booking itself arrives in Phase 4. Until then this says so instead of pretending. */}
      <div aria-live="polite" className="mt-5">
        {at === null ? (
          <p className="text-muted-foreground">Pick a time to see how to book it.</p>
        ) : (
          <>
            <Notice title={`${dayLabel(key)}, ${clockTime(at)}`}>Online booking opens soon. Call the desk and they’ll book this time for you.</Notice>
            <Button asChild variant="sky" size="lg" className="mt-3 w-full">
              <a href={`tel:${clinic.phone.replace(/\s/g, "")}`}>Call {clinic.phone}</a>
            </Button>
          </>
        )}
      </div>
    </>
  );
}
