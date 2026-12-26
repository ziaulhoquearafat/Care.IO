"use client";

import { startTransition, useActionState, useState } from "react";
import { RxPaper, type Sheet } from "@/components/rx-paper";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { doses, foods, type Rx } from "@/lib/validation";
import { signPrescription } from "./actions";

type Med = Rx["meds"][number];
const blank = (): Med => ({ name: "", morning: "1", noon: "0", night: "1", food: "after", days: 5 });

// shortcut: nothing is saved until it is signed, add drafts if doctors lose work by leaving the page.
export function Write({ id, start, sheet }: { id: string; start: Rx; sheet: Omit<Sheet, keyof Rx> }) {
  const [state, send, busy] = useActionState(signPrescription.bind(null, id), {});
  const [rx, setRx] = useState<Rx>(start.meds.length ? start : { ...start, meds: [blank()] });
  const set = <K extends keyof Rx>(key: K, value: Rx[K]) => setRx((old) => ({ ...old, [key]: value }));
  const med = (i: number, change: Partial<Med>) => set("meds", rx.meds.map((m, n) => (n === i ? { ...m, ...change } : m)));
  // An untouched empty line isn't a medicine.
  const filled = { ...rx, meds: rx.meds.filter((m) => m.name.trim()) };

  return (
    <div className="grid gap-5 2xl:grid-cols-2 2xl:items-start">
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData();
          data.set("rx", JSON.stringify(filled));
          startTransition(() => send(data));
        }}
      >
        <Field label="What you found"><Textarea value={rx.found} maxLength={1000} onChange={(e) => set("found", e.target.value)} /></Field>
        <fieldset className="grid gap-3">
          <legend className="mb-1.5 font-semibold">Medicines</legend>
          {rx.meds.map((m, i) => (
            <div key={i} className="grid gap-2 border-b pb-3">
              <Input aria-label={`Medicine ${i + 1}, name and strength`} placeholder="Name and strength" value={m.name} maxLength={100} onChange={(e) => med(i, { name: e.target.value })} />
              <div className="flex flex-wrap items-end gap-2">
                {(["morning", "noon", "night"] as const).map((time) => (
                  <label key={time} className="grid gap-1 text-small capitalize">
                    {time}
                    <Select value={m[time]} aria-label={`Medicine ${i + 1}, ${time}`} onChange={(e) => med(i, { [time]: e.target.value })}>
                      {doses.map((d) => <option key={d}>{d}</option>)}
                    </Select>
                  </label>
                ))}
                <Select value={m.food} aria-label={`Medicine ${i + 1}, with food`} onChange={(e) => med(i, { food: e.target.value as Med["food"] })}>
                  {Object.entries(foods).map(([value, words]) => <option key={value} value={value}>{words}</option>)}
                </Select>
                <label className="grid gap-1 text-small">
                  Days
                  <Input className="w-20" inputMode="numeric" value={m.days || ""} onChange={(e) => med(i, { days: Number(e.target.value.replace(/\D/g, "").slice(0, 3)) })} />
                </label>
                <Button type="button" variant="outline" size="md" aria-label={`Remove medicine ${i + 1}`} onClick={() => set("meds", rx.meds.filter((_, n) => n !== i))}>Remove</Button>
              </div>
            </div>
          ))}
          <Button type="button" variant="outline" size="md" className="justify-self-start" disabled={rx.meds.length >= 20} onClick={() => set("meds", [...rx.meds, blank()])}>Add a medicine</Button>
        </fieldset>
        <Field label="Tests" optional><Textarea value={rx.tests} maxLength={500} onChange={(e) => set("tests", e.target.value)} /></Field>
        <Field label="Advice" optional><Textarea value={rx.advice} maxLength={1000} onChange={(e) => set("advice", e.target.value)} /></Field>
        <Field label="Come back in" optional><Input value={rx.back} maxLength={100} placeholder="7 days" onChange={(e) => set("back", e.target.value)} /></Field>
        {state.problem && <Notice tone="bad" title={state.problem.title}>{state.problem.text}</Notice>}
        {state.done && <Notice tone="ok" title="Signed. The patient can read it now." />}
        <Button type="submit" size="lg" busy={busy} className="justify-self-start">{sheet.signed ? "Sign the correction" : "Sign and finish"}</Button>
      </form>
      <RxPaper sheet={{ ...sheet, ...filled, signed: sheet.signed && !state.problem }} />
    </div>
  );
}
