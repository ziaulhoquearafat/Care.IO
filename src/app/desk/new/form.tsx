"use client";

import Link from "next/link";
import { useForm } from "@/components/use-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Tick } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { book } from "../actions";

export function DeskForm({ doctor, day, minute, isToday, when }: { doctor: string; day: string; minute: number; isToday: boolean; when: string }) {
  const { state, busy, form } = useForm(book);
  if (state.done)
    return (
      <Notice tone="ok" title={`Booked. Serial ${state.done}`}>
        {when}. <Link href="/desk/new" className="font-semibold underline">Book another</Link> or <Link href={`/desk?day=${day}`} className="font-semibold underline">see the day</Link>.
      </Notice>
    );
  const v = state.values;
  return (
    <Card>
      <CardHeader><CardTitle>Who, for {when}</CardTitle></CardHeader>
      <CardContent>
        <form {...form} className="grid max-w-[640px] gap-4">
          <input type="hidden" name="doctor" value={doctor} />
          <input type="hidden" name="day" value={day} />
          <input type="hidden" name="minute" value={minute} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Phone number" error={state.errors?.phone}><Input name="phone" type="tel" defaultValue={v?.phone} autoComplete="off" /></Field>
            <Field label="Patient’s name" error={state.errors?.name}><Input name="name" defaultValue={v?.name} autoComplete="off" /></Field>
            <Field label="Age" error={state.errors?.age}><Input name="age" inputMode="numeric" defaultValue={v?.age} /></Field>
          </div>
          <fieldset className="flex flex-wrap gap-x-6 gap-y-2">
            <legend className="mb-1.5 font-semibold">Payment</legend>
            {[["cash", "Took cash"], ["card", "Took card"], ["later", "Pays on the day"]].map(([value, label]) => (
              <Tick key={value} type="radio" name="payNow" value={value} defaultChecked={(v?.payNow ?? "later") === value}>{label}</Tick>
            ))}
          </fieldset>
          {isToday && <Tick name="here" defaultChecked>They’re here now, so check them in too</Tick>}
          {state.problem && <Notice tone="bad" title={state.problem.title}>{state.problem.text}</Notice>}
          <Button type="submit" size="lg" busy={busy} className="justify-self-start">Book</Button>
        </form>
      </CardContent>
    </Card>
  );
}
