"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogActions, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field, Input, Tick } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { invite } from "./actions";

const roles = [
  ["desk", "Front desk", "Checks people in and takes payments"],
  ["admin", "Admin", "Everything, including refunds and roles"],
];

export function InviteStaff() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="md">Invite staff</Button></DialogTrigger>
      <DialogContent
        title="Invite staff"
        description="They get a link to set their own password. It works for 24 hours. Doctors apply on their own page instead."
      >
        {/* Lives inside the dialog, so it starts empty each time it opens. */}
        <InviteForm />
      </DialogContent>
    </Dialog>
  );
}

function InviteForm() {
  const [state, action, busy] = useActionState(invite, {});
  const form = useRef<HTMLFormElement>(null);
  const { errors, values } = state;
  useEffect(() => {
    if (state.errors) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  if (state.done)
    return (
      <>
        <Notice tone="ok" title={`We sent ${state.done} a link`}>They show as Invited until they set a password.</Notice>
        <DialogActions><DialogClose asChild><Button size="md">Done</Button></DialogClose></DialogActions>
      </>
    );

  return (
    <form ref={form} action={action} noValidate className="grid gap-4">
      {state.problem && <Notice tone="bad" title={state.problem.title}>{state.problem.text}</Notice>}
      <Field label="Name" error={errors?.name}><Input name="name" autoComplete="off" defaultValue={values?.name} /></Field>
      <Field label="Email" error={errors?.email}><Input name="email" type="email" autoComplete="off" defaultValue={values?.email} /></Field>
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
        <Button type="submit" size="md" busy={busy}>Send invite</Button>
      </DialogActions>
    </form>
  );
}
