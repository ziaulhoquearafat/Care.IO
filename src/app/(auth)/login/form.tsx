"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, Input, Tick } from "@/components/ui/field";
import { signIn } from "../actions";
import { BigLink, CheckEmail, Heading, link, PasswordField, Problem, Submit, useFirstError } from "../bits";

export function SignInForm({ next }: { next: string | null }) {
  const [state, action, busy] = useActionState(signIn.bind(null, next), {});
  const form = useFirstError(state);

  if (state.unconfirmed) return <CheckEmail email={state.unconfirmed} />;
  if (state.locked)
    return (
      <>
        <Heading title="Locked for 15 minutes" focus>
          There were five wrong passwords in a row, so we’ve stopped sign-ins to keep your account safe.
        </Heading>
        <div className="mt-8"><BigLink href="/forgot-password">Set a new password</BigLink></div>
        <p className="mt-[18px] text-ui text-muted-foreground">A new password opens it right away. If this wasn’t you, do that now.</p>
      </>
    );

  return (
    <>
      <Heading title="Sign in">Patients, doctors and staff all use this page.</Heading>
      <Problem state={state} />
      <form ref={form} action={action} noValidate className="mt-8.5 grid gap-5">
        <Field label="Email" error={state.errors?.email}>
          <Input name="email" type="email" autoComplete="username" defaultValue={state.values?.email} />
        </Field>
        <PasswordField label="Password" name="password" error={state.errors?.password} />
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-2.5 text-ui">
          <Tick name="remember" defaultChecked>Keep me signed in</Tick>
          <Link href="/forgot-password" className={link}>Forgot your password?</Link>
        </div>
        <Submit busy={busy}>Sign in</Submit>
      </form>
      <p className="mt-6.5 text-muted-foreground">New here? <Link href="/register" className={link}>Create an account</Link></p>
    </>
  );
}
