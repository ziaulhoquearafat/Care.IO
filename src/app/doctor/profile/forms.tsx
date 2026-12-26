"use client";

import { PaperUpload } from "@/components/paper-upload";
import { useForm } from "@/components/use-form";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { changePhoto, save } from "./actions";

export function About({ bio, fee }: { bio: string; fee: number }) {
  const { state, busy, form } = useForm(save);
  return (
    <form {...form} className="grid gap-4">
      <Field label="In your own words" hint="Up to 300 characters." error={state.errors?.bio}><Textarea name="bio" maxLength={300} defaultValue={bio} /></Field>
      <Field label="Fee for a first visit, in taka" hint="Follow-ups within 14 days cost half." error={state.errors?.fee}>
        <Input name="fee" inputMode="numeric" defaultValue={fee} />
      </Field>
      <div className="flex items-center gap-4">
        <Button type="submit" size="md" busy={busy}>Save</Button>
        <span role="status" className="text-muted-foreground">{state.done}</span>
      </div>
    </form>
  );
}

export function ChangePhoto() {
  return <PaperUpload kind="photo" label="Change photo" onDone={(answer) => answer && changePhoto(answer)} />;
}
