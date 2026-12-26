"use client";

import { useEffect, useState } from "react";
import { useForm } from "@/components/use-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogActions, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { saveMember } from "../actions";

type Member = { id: string; name: string; relation: string; age: number | null; phone: string };

export function EditMember({ member, trigger }: { member?: Member; trigger: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title={member ? `Change ${member.name}` : "Add someone"}>
        <MemberForm member={member} done={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function MemberForm({ member, done }: { member?: Member; done: () => void }) {
  const { state, busy, form } = useForm(saveMember);
  useEffect(() => {
    if (state.done) done();
  }, [state, done]);
  return (
    <form {...form} className="grid gap-3.5">
      <input type="hidden" name="id" value={member?.id ?? ""} />
      <Field label="Name" error={state.errors?.name}><Input name="name" defaultValue={member?.name} autoComplete="off" /></Field>
      <Field label="Who they are to you" error={state.errors?.relation}><Input name="relation" defaultValue={member?.relation} placeholder="Mother" /></Field>
      <Field label="Age" error={state.errors?.age}><Input name="age" inputMode="numeric" defaultValue={member?.age ?? ""} /></Field>
      <Field label="Phone" optional error={state.errors?.phone}><Input name="phone" type="tel" defaultValue={member?.phone} /></Field>
      {state.problem && <Notice tone="bad" title={state.problem.title}>{state.problem.text}</Notice>}
      <DialogActions>
        <DialogClose asChild><Button variant="outline" size="md">Not now</Button></DialogClose>
        <Button type="submit" size="md" busy={busy}>Save</Button>
      </DialogActions>
    </form>
  );
}
