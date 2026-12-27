"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, Input, Tick } from "@/components/ui/field";
import { register } from "../actions";
import { Heading, link, PasswordField, Problem, Submit, useFirstError } from "../bits";

export function RegisterForm({ next }: { next: string | null }) {
  const [state, action, busy] = useActionState(register.bind(null, next), {});
  const form = useFirstError(state);
  const { errors, values } = state;

  return (
    <>
      <Heading title="Create an account">One account can book for your whole family.</Heading>
      <Problem state={state} />
      <form ref={form} action={action} noValidate className="mt-8.5 grid gap-5">
        <Field label="Your name" error={errors?.name}>
          <Input name="name" autoComplete="name" defaultValue={values?.name} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Mobile number" hint="We call only about a visit." error={errors?.phone}>
            <Input name="phone" inputMode="tel" autoComplete="tel" placeholder="01XXX XXXXXX" defaultValue={values?.phone} />
          </Field>
          <Field label="Email" hint="You sign in with this." error={errors?.email}>
            <Input name="email" type="email" autoComplete="email" defaultValue={values?.email} />
          </Field>
        </div>
        <PasswordField label="Password" name="password" error={errors?.password} fresh hint />
        <div>
          <Tick
            name="agree"
            defaultChecked={values?.agree === "on"}
            aria-invalid={errors?.agree ? true : undefined}
            aria-describedby={errors?.agree ? "agree-note" : undefined}
          >
            I agree to the <Link href="/terms" target="_blank" className={link}>terms</Link> and the{" "}
            <Link href="/privacy" target="_blank" className={link}>privacy policy</Link>.
          </Tick>
          {errors?.agree && <p id="agree-note" className="mt-1.5 text-small text-destructive">{errors.agree}</p>}
        </div>
        <Submit busy={busy}>Create account</Submit>
      </form>
      <p className="mt-6.5 text-muted-foreground">Have an account? <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className={link}>Sign in</Link></p>
      <p className="mt-1.5 text-muted-foreground">Are you a doctor? <Link href="/for-doctors" className={link}>Apply to join</Link></p>
    </>
  );
}
