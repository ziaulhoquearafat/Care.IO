"use client";

import { type ComponentProps, useState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Dialog, DialogActions, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";

type Action = (form: FormData) => Promise<void>;

function Send(props: ComponentProps<typeof Button>) {
  const { pending } = useFormStatus();
  return <Button type="submit" size="md" {...props} busy={pending} />;
}

/** One button that does one thing to one visit. */
export function Act({ action, id, method, children, ...props }: { action: Action; id: string; method?: string } & ComponentProps<typeof Button>) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      {method && <input type="hidden" name="method" value={method} />}
      <Send {...props}>{children}</Send>
    </form>
  );
}

/** For what can't be taken back: asks first, says what will happen. */
export function Ask({ action, id, label, title, description, confirm, about, tone = "danger", children }: {
  action: Action; id: string; label: string; title: string; description: string; confirm: string; about: string; tone?: "danger" | "default"; children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="outline" size="md" aria-label={`${label}, ${about}`}>{label}</Button></DialogTrigger>
      <DialogContent title={title} description={description}>
        <form action={async (form) => { await action(form); setOpen(false); }} className="grid gap-3.5">
          <input type="hidden" name="id" value={id} />
          {children}
          <DialogActions>
            <DialogClose asChild><Button variant="outline" size="md">Not now</Button></DialogClose>
            <Send variant={tone}>{confirm}</Send>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  );
}
