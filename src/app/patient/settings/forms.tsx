"use client";

import { useForm } from "@/components/use-form";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { saveProfile } from "./actions";

export function Details({ name, phone }: { name: string; phone: string }) {
  const { state, busy, form } = useForm(saveProfile);
  return (
    <form {...form} className="grid max-w-[460px] gap-3.5">
      <Field label="Name" error={state.errors?.name}><Input name="name" defaultValue={name} autoComplete="name" /></Field>
      <Field label="Phone" error={state.errors?.phone}><Input name="phone" type="tel" defaultValue={phone} autoComplete="tel" /></Field>
      {state.problem && <Notice tone="bad" title={state.problem.title}>{state.problem.text}</Notice>}
      {state.done && <Notice tone="ok" title="Saved. New bookings use these." />}
      <Button type="submit" size="lg" busy={busy} className="justify-self-start">Save</Button>
    </form>
  );
}
