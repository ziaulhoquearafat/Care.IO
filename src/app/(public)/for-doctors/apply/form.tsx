"use client";

import { useState } from "react";
import { PaperUpload } from "@/components/paper-upload";
import { useForm } from "@/components/use-form";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Tick } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { dayNames, week } from "@/lib/time";
import { applyForm, readForm } from "@/lib/validation";
import { sendApplication } from "./actions";

const steps = [
  { name: "You", title: "About you", boxes: ["name", "phone", "gender"] },
  { name: "Practice", title: "Your practice", boxes: ["bmdcNo", "specialtyId", "degrees", "years", "fee", "sitDays"] },
  { name: "Papers", title: "Your papers", boxes: ["cert", "degreeCert", "photo", "agree"] },
];

export function ApplyForm({ specialties, name, phone }: { specialties: { id: string; name: string }[]; name: string; phone: string }) {
  const { state, busy, form } = useForm(sendApplication);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // What the server refused: show it, on the first step that has a wrong box. Set while drawing, not in an effect.
  const [seen, setSeen] = useState(state);
  if (seen !== state) {
    setSeen(state);
    if (state.errors) {
      setErrors(state.errors);
      const first = steps.findIndex((s) => s.boxes.some((box) => state.errors![box]));
      if (first >= 0) setStep(first);
    }
  }

  const focusFirst = () => requestAnimationFrame(() => form.ref.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());

  function onSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const read = readForm(applyForm, data, ["sitDays"]);
    const found = "state" in read ? (read.state.errors ?? {}) : {};
    // The uploads aren't in the schema, so they're checked here too, with the same words as the server.
    if (step === 2) for (const box of ["cert", "degreeCert", "photo"]) if (!data.get(box)) found[box] = "Add this one so we can check it.";
    const here = Object.fromEntries(Object.entries(found).filter(([box]) => steps[step].boxes.includes(box)));
    setErrors(here);
    if (Object.keys(here).length) return focusFirst();
    if (step === 2) return form.onSubmit(event);
    setStep(step + 1);
    scrollTo(0, 0);
  }

  const group = (box: string) => errors[box] && <p role="alert" className="text-small text-destructive">{errors[box]}</p>;
  const bad = (box: string) => (errors[box] ? true : undefined);

  return (
    <>
      <ol className="mt-8 flex gap-2" aria-label="Steps">
        {steps.map((s, i) => (
          <li key={s.name} aria-current={i === step ? "step" : undefined} className={`flex-1 border-t-4 pt-2 text-ui font-semibold ${i <= step ? "border-link" : "border-border text-muted-foreground"}`}>
            {s.name}
          </li>
        ))}
      </ol>
      <form {...form} onSubmit={onSubmit} className="mt-7 grid gap-5">
        {state.problem && <Notice tone="bad" title={state.problem.title}>{state.problem.text}</Notice>}

        <fieldset hidden={step !== 0} className="grid gap-5">
          <legend className="mb-4 text-heading-sm">{steps[0].title}</legend>
          <Field label="Full name, as BMDC has it" error={errors.name}><Input name="name" autoComplete="name" defaultValue={name} /></Field>
          <Field label="Mobile number" error={errors.phone}><Input name="phone" inputMode="tel" autoComplete="tel" placeholder="01XXX XXXXXX" defaultValue={phone} /></Field>
          <fieldset className="grid gap-2">
            <legend className="mb-2 text-ui font-semibold">Patients can choose a woman or a man</legend>
            <Tick type="radio" name="gender" value="woman" aria-invalid={bad("gender")}>I’m a woman</Tick>
            <Tick type="radio" name="gender" value="man" aria-invalid={bad("gender")}>I’m a man</Tick>
            {group("gender")}
          </fieldset>
        </fieldset>

        <fieldset hidden={step !== 1} className="grid gap-5">
          <legend className="mb-4 text-heading-sm">{steps[1].title}</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="BMDC number" hint="One letter, then the digits." error={errors.bmdcNo}><Input name="bmdcNo" autoComplete="off" placeholder="A-12345" /></Field>
            <Field label="Specialty" error={errors.specialtyId}>
              <Select name="specialtyId" defaultValue="">
                <option value="">Choose one</option>
                {specialties.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
            </Field>
          </div>
          <Field label="Degrees" error={errors.degrees}><Input name="degrees" placeholder="MBBS, FCPS" /></Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Years in practice" error={errors.years}><Input name="years" inputMode="numeric" /></Field>
            <Field label="Fee you’d like, in taka" error={errors.fee}><Input name="fee" inputMode="numeric" /></Field>
          </div>
          <fieldset>
            <legend className="mb-2 text-ui font-semibold">Days you’d like to sit</legend>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {week.map((day) => <Tick key={day} name="sitDays" value={day} aria-invalid={bad("sitDays")}>{dayNames[day]}</Tick>)}
            </div>
            {group("sitDays")}
          </fieldset>
        </fieldset>

        <fieldset hidden={step !== 2} className="grid gap-4">
          <legend className="mb-4 text-heading-sm">{steps[2].title}</legend>
          <PaperUpload kind="cert" label="BMDC certificate" error={errors.cert} />
          <PaperUpload kind="degreeCert" label="Degree certificate" error={errors.degreeCert} />
          <PaperUpload kind="photo" label="A photo of your face" error={errors.photo} />
          <Tick name="agree" aria-invalid={bad("agree")}>These papers are mine, and Care.IO may check them with BMDC.</Tick>
          {group("agree")}
        </fieldset>

        <div className="flex flex-wrap gap-2.5">
          <Button type="submit" variant="sky" size="lg" busy={busy} className="max-sm:w-full">{step === 2 ? "Send application" : "Next"}</Button>
          {step > 0 && <Button variant="outline" size="lg" onClick={() => setStep(step - 1)} className="max-sm:w-full">Back</Button>}
        </div>
      </form>
    </>
  );
}
