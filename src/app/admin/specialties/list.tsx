"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { useForm } from "@/components/use-form";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogActions, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field, Input, Switch } from "@/components/ui/field";
import type { SpecialtyRow } from "@/server/specialties";
import { move, save, show } from "./actions";

export function Specialties({ rows }: { rows: SpecialtyRow[] }) {
  const [busy, start] = useTransition();
  return (
    <Card>
      <CardHeader>
        <CardTitle>{rows.filter((r) => r.on).length} on the site</CardTitle>
        <Edit trigger={<Button size="md">Add a specialty</Button>} />
      </CardHeader>
      {!rows.length && <p className="px-[18px] pb-[18px] text-muted-foreground">No specialties yet. Add the first one. Doctors pick from this list when they apply.</p>}
      <ul className="divide-y border-t empty:hidden">
        {rows.map((row, i) => (
          <li key={row.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-[18px] py-3">
            <div className="flex">
              <Button variant="outline" size="icon" className="rounded-r-none border-border" disabled={busy || i === 0} aria-label={`Move ${row.name} up`} onClick={() => start(() => move(row.id, -1))}>
                <ChevronUp aria-hidden />
              </Button>
              <Button variant="outline" size="icon" className="-ml-px rounded-l-none border-border" disabled={busy || i === rows.length - 1} aria-label={`Move ${row.name} down`} onClick={() => start(() => move(row.id, 1))}>
                <ChevronDown aria-hidden />
              </Button>
            </div>
            <div className="min-w-0 flex-1 basis-48">
              <b className="block font-semibold">{row.name}</b>
              <span className="text-muted-foreground">{row.say}</span>
            </div>
            <span className="text-muted-foreground">{row.doctors ? `${row.doctors} ${row.doctors === 1 ? "doctor" : "doctors"}` : "No doctors yet"}</span>
            <Shown row={row} />
            <Edit row={row} trigger={<Button variant="outline" size="md" aria-label={`Change ${row.name}`}>Change</Button>} />
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Shown({ row }: { row: SpecialtyRow }) {
  const [on, setOn] = useOptimistic(row.on);
  const [, start] = useTransition();
  return (
    <Switch
      className="w-28"
      checked={on}
      aria-label={`${row.name} on the site`}
      onChange={(e) => {
        const next = e.target.checked;
        start(async () => {
          setOn(next);
          await show(row.id, next);
        });
      }}
    >
      {on ? "Shown" : "Hidden"}
    </Switch>
  );
}

function Edit({ row, trigger }: { row?: SpecialtyRow; trigger: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title={row ? `Change ${row.name}` : "Add a specialty"} description={row ? undefined : "It starts hidden. Turn it on once a doctor has joined."}>
        <EditForm row={row} close={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function EditForm({ row, close }: { row?: SpecialtyRow; close: () => void }) {
  const { state, busy, form } = useForm(async (before, data) => {
    const after = await save(before, data);
    if (after.done) close();
    return after;
  });
  return (
    <form {...form} className="grid gap-4">
      <input type="hidden" name="id" value={row?.id ?? ""} />
      <Field label="Name" error={state.errors?.name}><Input name="name" autoComplete="off" maxLength={40} defaultValue={row?.name} /></Field>
      <Field label="What people come for" hint="In everyday words, like “Fever, diabetes, blood pressure”." error={state.errors?.say}>
        <Input name="say" autoComplete="off" maxLength={60} defaultValue={row?.say} />
      </Field>
      <DialogActions>
        <DialogClose asChild><Button variant="outline" size="md">Close</Button></DialogClose>
        <Button type="submit" size="md" busy={busy}>{row ? "Save" : "Add"}</Button>
      </DialogActions>
    </form>
  );
}
