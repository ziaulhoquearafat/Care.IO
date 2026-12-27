"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogActions, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field, Input, Tick } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { add } from "./actions";

const roles = [
  ["desk", "Front desk", "Checks people in and takes payments"],
  ["admin", "Admin", "Everything, including refunds and roles"],
];

export function AddStaff() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="md">Add staff</Button></DialogTrigger>
      <DialogContent
        title="Add staff"
        description="They can sign in as soon as you save. Doctors apply on their own page instead."
      >
        {/* Lives inside the dialog, so it starts empty each time it opens. */}
        <AddForm />
      </DialogContent>
    </Dialog>
  );
}

function AddForm() {
  const [state, action, busy] = useActionState(add, {});
  const form = useRef<HTMLFormElement>(null);
  const { errors, values } = state;
  useEffect(() => {
    if (state.errors) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  if (state.done)
    return (
      <>
        <Notice tone="ok" title={`${state.done} can sign in now`}>Tell them the email and password you chose. The password isn’t shown again.</Notice>
        <DialogActions><DialogClose asChild><Button size="md">Done</Button></DialogClose></DialogActions>
      </>
    );

  return (
    <form ref={form} action={action} noValidate className="grid gap-4">
      {state.problem && <Notice tone="bad" title={state.problem.title}>{state.problem.text}</Notice>}
      <Field label="Name" error={errors?.name}><Input name="name" autoComplete="off" defaultValue={values?.name} /></Field>
      <Field label="Email" error={errors?.email}><Input name="email" type="email" autoComplete="off" defaultValue={values?.email} /></Field>
      <Field label="Password" hint="At least 10 characters. You tell them what it is." error={errors?.password}><Input name="password" autoComplete="off" spellCheck={false} /></Field>
      <fieldset className="grid gap-2.5">
        <legend className="mb-1.5 text-ui font-semibold">Role</legend>
        {roles.map(([value, label, what]) => (
          <Tick key={value} type="radio" name="role" value={value} defaultChecked={(values?.role ?? "desk") === value}>
            <b className="font-semibold">{label}</b>
            <span className="block text-small text-muted-foreground">{what}</span>
          </Tick>
        ))}
        {errors?.role && <p className="text-small text-destructive">{errors.role}</p>}
      </fieldset>
      <DialogActions>
        <DialogClose asChild><Button variant="outline" size="md">Close</Button></DialogClose>
        <Button type="submit" size="md" busy={busy}>Add</Button>
      </DialogActions>
    </form>
  );
}
