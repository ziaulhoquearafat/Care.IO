"use client";

import { useForm } from "@/components/use-form";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { changePassword, saveProfile } from "./actions";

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

export function Password() {
  const { state, busy, form } = useForm(changePassword);
  return (
    <form {...form} key={state.done} className="grid max-w-[460px] gap-3.5">
      <Field label="Password now" error={state.errors?.current}><Input name="current" type="password" autoComplete="current-password" /></Field>
      <Field label="New password" hint="At least 10 characters." error={state.errors?.password}><Input name="password" type="password" autoComplete="new-password" /></Field>
      <Field label="New password again" error={state.errors?.again}><Input name="again" type="password" autoComplete="new-password" /></Field>
      {state.problem && <Notice tone="bad" title={state.problem.title}>{state.problem.text}</Notice>}
      {state.done && <Notice tone="ok" title="Password changed. Your other devices are signed out." />}
      <Button type="submit" size="lg" busy={busy} className="justify-self-start">Change password</Button>
    </form>
  );
}
