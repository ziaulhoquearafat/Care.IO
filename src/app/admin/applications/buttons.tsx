"use client";

import { useState } from "react";
import { useForm } from "@/components/use-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogActions, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field, Input, Textarea, Tick } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { declineReasons } from "@/lib/validation";
import { approve, decline, offerMeeting } from "./actions";

export function Approve({ id, name }: { id: string; name: string }) {
  const { state, busy, form } = useForm(approve);
  return (
    <form {...form}>
      <input type="hidden" name="id" value={id} />
      <Button type="submit" size="md" busy={busy} aria-label={`Approve ${name}`}>Approve</Button>
      {state.problem && <p role="alert" className="text-small text-destructive">{state.problem.text}</p>}
    </form>
  );
}

function Ask({ trigger, title, description, children }: { trigger: React.ReactNode; title: string; description: string; children: (close: () => void) => React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title={title} description={description}>{children(() => setOpen(false))}</DialogContent>
    </Dialog>
  );
}

export function Offer({ id, name }: { id: string; name: string }) {
  return (
    <Ask
      trigger={<Button size="md" aria-label={`Papers are fine, offer ${name} a time to meet`}>Papers are fine</Button>}
      title="Offer times to meet"
      description="They pick one on their application page. Times are Dhaka time."
    >
      {(close) => <OfferForm id={id} close={close} />}
    </Ask>
  );
}

function OfferForm({ id, close }: { id: string; close: () => void }) {
  const { state, busy, form } = useForm(async (before, data) => {
    const after = await offerMeeting(before, data);
    if (after.done) close();
    return after;
  });
  return (
    <form {...form} className="grid gap-3">
      <input type="hidden" name="id" value={id} />
      {state.problem && <Notice tone="bad" title={state.problem.title}>{state.problem.text}</Notice>}
      {[1, 2, 3].map((n) => (
        <Field key={n} label={`Time ${n}`} optional={n > 1} error={n === 1 ? state.errors?.time : undefined}>
          <Input type="datetime-local" name="time" />
        </Field>
      ))}
      <DialogActions>
        <DialogClose asChild><Button variant="outline" size="md">Close</Button></DialogClose>
        <Button type="submit" size="md" busy={busy}>Send times</Button>
      </DialogActions>
    </form>
  );
}

export function Decline({ id, name }: { id: string; name: string }) {
  return (
    <Ask
      trigger={<Button variant="danger" size="md" aria-label={`Decline ${name}`}>Decline</Button>}
      title={`Decline ${name}?`}
      description="They see your reason on their application page. An unreadable certificate is asked for again; anything else closes the application."
    >
      {(close) => <DeclineForm id={id} close={close} />}
    </Ask>
  );
}

function DeclineForm({ id, close }: { id: string; close: () => void }) {
  const { state, busy, form } = useForm(async (before, data) => {
    const after = await decline(before, data);
    if (after.done) close();
    return after;
  });
  return (
    <form {...form} className="grid gap-4">
      <input type="hidden" name="id" value={id} />
      {state.problem && <Notice tone="bad" title={state.problem.title}>{state.problem.text}</Notice>}
      <fieldset className="grid gap-2">
        <legend className="mb-2 text-ui font-semibold">Reason</legend>
        {declineReasons.map((reason) => (
          <Tick key={reason} type="radio" name="reason" value={reason} aria-invalid={state.errors?.reason ? true : undefined}>{reason}</Tick>
        ))}
        {state.errors?.reason && <p role="alert" className="text-small text-destructive">{state.errors.reason}</p>}
      </fieldset>
      <Field label="Anything to add" optional error={state.errors?.note}><Textarea name="note" /></Field>
      <DialogActions>
        <DialogClose asChild><Button variant="outline" size="md">Close</Button></DialogClose>
        <Button type="submit" variant="danger" size="md" busy={busy}>Decline and send</Button>
      </DialogActions>
    </form>
  );
}
