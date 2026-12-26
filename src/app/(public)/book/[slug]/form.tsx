"use client";

import { useState } from "react";
import { useForm } from "@/components/use-form";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { dayLabel, taka } from "@/lib/time";
import { bookVisit } from "../actions";

type Person = { id: string; name: string; who: string; halfFrom: string | null };

const ways: Record<"sslcommerz" | "stripe" | "desk", [string, string]> = {
  sslcommerz: ["bKash, Nagad or local card", "Through SSLCommerz. We hold your time for 10 minutes."],
  stripe: ["International card", "Through Stripe. We hold your time for 10 minutes."],
  desk: ["At the desk", "Cash or card on the day. Your visit is confirmed now."],
};

export function BookForm({ slug, day, minute, doctor, fee, people, online }: { slug: string; day: string; minute: number; doctor: string; fee: number; people: Person[]; online: ("sslcommerz" | "stripe")[] }) {
  const { state, busy, form } = useForm(bookVisit.bind(null, slug));
  const [who, setWho] = useState("me");
  const [pay, setPay] = useState<keyof typeof ways>(online[0] ?? "desk");
  const price = people.find((p) => p.id === who)?.halfFrom ? fee / 2 : fee;
  const card = (group: string, id: string, checked: boolean, pick: () => void, name: string, note: string) => (
    <label key={id} className="flex cursor-pointer items-start gap-3 rounded-control border-[1.5px] border-input p-3.5 has-checked:border-primary has-checked:bg-secondary has-checked:text-secondary-foreground">
      <input type="radio" name={group} value={id} checked={checked} onChange={pick} className="mt-1 size-4 accent-link" />
      <span className="min-w-0 wrap-anywhere"><b className="block font-semibold">{name}</b><span className="text-small">{note}</span></span>
    </label>
  );
  const choice = (id: string, name: string, note: string) => card("who", id, who === id, () => setWho(id), name, note);
  return (
    <form {...form} className="mt-7 grid max-w-[560px] gap-5">
      <input type="hidden" name="day" value={day} />
      <input type="hidden" name="minute" value={minute} />
      <fieldset className="grid gap-2">
        <legend className="sr-only">Who is this visit for?</legend>
        {people.map((p) => choice(p.id, p.name, p.halfFrom ? `${p.who}. Seen on ${dayLabel(p.halfFrom)}, so half: ${taka(fee / 2)}` : p.who))}
        {choice("new", "Someone new", "We’ll add them to your family")}
      </fieldset>
      {who === "new" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Patient’s name" error={state.errors?.name}><Input name="name" defaultValue={state.values?.name} autoComplete="off" /></Field>
          <Field label="Age" error={state.errors?.age}><Input name="age" inputMode="numeric" defaultValue={state.values?.age} /></Field>
          <Field label="Who they are to you" optional error={state.errors?.relation}><Input name="relation" placeholder="Father" defaultValue={state.values?.relation} /></Field>
          <Field label="Their phone" optional error={state.errors?.phone}><Input name="phone" type="tel" placeholder="If it isn’t yours" defaultValue={state.values?.phone} /></Field>
        </div>
      )}
      {who !== "new" && ["name", "age", "relation", "phone"].map((field) => <input key={field} type="hidden" name={field} value="" />)}
      <Field label="What’s the visit about?" optional hint={`Only ${doctor} reads this.`} error={state.errors?.why}>
        <Textarea name="why" maxLength={500} placeholder="Fever for three days, worse at night" defaultValue={state.values?.why} />
      </Field>
      {online.length > 0 && (
        <fieldset className="grid gap-2">
          <legend className="mb-2 font-display text-heading-sm font-semibold">How will you pay {taka(price)}?</legend>
          {[...online, "desk" as const].map((way) => card("pay", way, pay === way, () => setPay(way), ...ways[way]))}
        </fieldset>
      )}
      {state.problem && <Notice tone="bad" title={state.problem.title}>{state.problem.text}</Notice>}
      <div>
        <Button type="submit" variant="sky" size="lg" busy={busy}>{pay === "desk" ? "Confirm my visit" : `Pay ${taka(price)}`}</Button>
        <p className="mt-3 text-small text-muted-foreground">
          {pay === "desk"
            ? `${taka(price)} at the desk, cash or card, on the day. Plans change? Cancel any time before, or move it once for free until 6 hours before.`
            : "Cancel 6 hours or more before and you get all of it back. You can also move it once for free until then."}
        </p>
      </div>
    </form>
  );
}
