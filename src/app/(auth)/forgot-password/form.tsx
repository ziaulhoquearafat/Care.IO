"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, Input } from "@/components/ui/field";
import { clinic } from "@/lib/clinic";
import { forgotPassword } from "../actions";
import { Heading, link, Problem, SendAgain, Submit, useFirstError } from "../bits";

export function ForgotForm() {
  const [state, action, busy] = useActionState(forgotPassword, {});
  const form = useFirstError(state);

  if (state.done)
    return (
      <>
        <Heading title="Look for our email" focus>
          If <b>{state.done}</b> has an account, a link is on its way. It works for 30 minutes.
        </Heading>
        <SendAgain kind="password" email={state.done} />
        <p className="mt-[18px] text-ui text-muted-foreground">No access to that email any more? Call the desk on {clinic.phone}.</p>
      </>
    );

  return (
    <>
      <Heading title="Forgot your password?">Enter your email and we’ll send a link to set a new one.</Heading>
      <Problem state={state} />
      <form ref={form} action={action} noValidate className="mt-8.5 grid gap-5">
        <Field label="Email" error={state.errors?.email}>
          <Input name="email" type="email" autoComplete="username" defaultValue={state.values?.email} />
        </Field>
        <Submit busy={busy}>Send the link</Submit>
      </form>
      <p className="mt-6.5 text-muted-foreground">Remembered it? <Link href="/login" className={link}>Sign in</Link></p>
    </>
  );
}
