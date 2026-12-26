"use client";

import { PaperUpload } from "@/components/paper-upload";
import { useForm } from "@/components/use-form";
import { Button } from "@/components/ui/button";
import { Tick } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { chooseMeeting, sendCert } from "./actions";

export function SendCertForm() {
  const { state, busy, form } = useForm(sendCert);
  return (
    <form {...form} className="mt-6 grid gap-4">
      <PaperUpload kind="cert" label="A new photo of your BMDC certificate" error={state.errors?.cert} />
      <Button type="submit" variant="sky" size="lg" busy={busy} className="justify-self-start max-sm:w-full">Send it again</Button>
    </form>
  );
}

export function MeetForm({ times }: { times: { value: string; label: string }[] }) {
  const { state, busy, form } = useForm(chooseMeeting);
  return (
    <form {...form} className="mt-6 grid gap-4">
      {state.problem && <Notice tone="bad" title={state.problem.title}>{state.problem.text}</Notice>}
      <fieldset className="grid gap-3">
        <legend className="sr-only">Times to meet</legend>
        {times.map((t) => (
          <Tick key={t.value} type="radio" name="meet" value={t.value} aria-invalid={state.errors?.meet ? true : undefined}>{t.label}</Tick>
        ))}
      </fieldset>
      {state.errors?.meet && <p role="alert" className="text-small text-destructive">{state.errors.meet}</p>}
      <Button type="submit" variant="sky" size="lg" busy={busy} className="justify-self-start max-sm:w-full">That time works</Button>
    </form>
  );
}
