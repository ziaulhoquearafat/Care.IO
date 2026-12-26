"use client";

import { useState } from "react";
import { taka } from "@/lib/time";

const handles = [
  ["days", "Days a week", 1, 6, 1],
  ["hours", "Hours each day", 1, 8, 1],
  ["fee", "Your fee", 500, 2000, 50],
] as const;

export function Week() {
  const [week, setWeek] = useState({ days: 3, hours: 4, fee: 1000 });
  const visits = week.days * week.hours * 3; // twenty minutes each
  return (
    <div className="wrap">
      <div>
        <h2 data-lines>Work out a week</h2>
        <p className="lead">Move the three handles. Every visit is twenty minutes.</p>
        {handles.map(([key, label, min, max, step]) => (
          <div key={key} className="slide">
            <label htmlFor={key}>{label}</label>
            <output htmlFor={key}>{key === "fee" ? taka(week.fee) : week[key]}</output>
            <input id={key} type="range" min={min} max={max} step={step} value={week[key]} onChange={(e) => setWeek({ ...week, [key]: Number(e.target.value) })} />
          </div>
        ))}
      </div>
      <div>
        <div className="chart" aria-hidden>
          {Array.from({ length: 6 }, (_, day) => (
            <span key={day}>{day < week.days ? Array.from({ length: week.hours }, (_, hour) => <i key={hour} />) : <b />}</span>
          ))}
        </div>
        <p className="sum" aria-live="polite">
          <b>{visits} visits</b> <b>{taka(visits * week.fee)}</b>
        </p>
        <p className="fine">This assumes every time is booked at the full fee. Follow-ups within 14 days cost half. The clinic’s share comes out of this total, and we agree it in writing before your first day.</p>
      </div>
    </div>
  );
}
