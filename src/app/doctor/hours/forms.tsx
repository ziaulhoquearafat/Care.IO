"use client";

import { useState } from "react";
import { useForm } from "@/components/use-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Select, Switch } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { clockTime, dayLabel, dayNames, times, week } from "@/lib/time";
import { addTimeOff, removeTimeOff, saveWeek } from "./actions";

type Sitting = { day: number; from: number; to: number };
const options = times.map((t) => <option key={t} value={t}>{clockTime(t)}</option>);

export function Week({ schedule }: { schedule: Sitting[] }) {
  const { state, busy, form } = useForm(saveWeek);
  return (
    <Card>
      <CardHeader><CardTitle>Every week</CardTitle></CardHeader>
      <CardContent>
        <form {...form} className="grid gap-1">
          {week.map((day) => (
            <Day key={day} day={day} saved={schedule.find((s) => s.day === day)} error={state.errors?.[`to-${day}`]} />
          ))}
          <div className="mt-3 flex items-center gap-4">
            <Button type="submit" size="md" busy={busy}>Save hours</Button>
            <span role="status" className="text-muted-foreground">{state.done}</span>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function Day({ day, saved, error }: { day: number; saved?: Sitting; error?: string }) {
  const [on, setOn] = useState(!!saved);
  const name = dayNames[day];
  return (
    <div className="border-b py-2 last-of-type:border-b-0">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Switch name={`on-${day}`} className="w-48" checked={on} onChange={(e) => setOn(e.target.checked)}>{name}</Switch>
        {on ? (
          <div className="flex items-center gap-2">
            <Select name={`from-${day}`} aria-label={`${name}, from`} defaultValue={saved?.from ?? 600}>{options}</Select>
            <span>to</span>
            <Select name={`to-${day}`} aria-label={`${name}, to`} defaultValue={saved?.to ?? 780} aria-invalid={error ? true : undefined}>{options}</Select>
          </div>
        ) : (
          <span className="text-muted-foreground">Not sitting</span>
        )}
      </div>
      {error && <p role="alert" className="text-small text-destructive">{error}</p>}
    </div>
  );
}

export function TimeOff({ rows, today }: { rows: { id: string; from: string; to: string }[]; today: string }) {
  const { state, busy, form } = useForm(addTimeOff);
  return (
    <Card className="self-start">
      <CardHeader><CardTitle>Time off</CardTitle></CardHeader>
      <CardContent className="grid gap-4">
        {rows.length ? (
          <ul className="divide-y">
            {rows.map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-3 py-2">
                <span>{dayLabel(row.from)}{row.to !== row.from && ` to ${dayLabel(row.to)}`}</span>
                <form action={removeTimeOff}>
                  <input type="hidden" name="id" value={row.id} />
                  <Button type="submit" variant="outline" size="md" aria-label={`Remove time off from ${dayLabel(row.from)}`}>Remove</Button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">Nothing planned.</p>
        )}
        <form {...form} className="grid gap-3">
          <Field label="First day" error={state.errors?.from}><Input type="date" name="from" min={today} /></Field>
          <Field label="Last day" error={state.errors?.to}><Input type="date" name="to" min={today} /></Field>
          {state.problem && (
            <>
              <input type="hidden" name="confirm" value={state.values?.confirm ?? ""} />
              <Notice tone="wait" title={state.problem.title}>{state.problem.text}</Notice>
            </>
          )}
          <Button type="submit" variant={state.problem ? "danger" : "outline"} size="md" busy={busy} className="justify-self-start">{state.problem ? "Cancel them and add time off" : "Add time off"}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
