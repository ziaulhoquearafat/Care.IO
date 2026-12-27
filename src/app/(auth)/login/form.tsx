"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, Input, Tick } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { clinic } from "@/lib/clinic";
import { signIn } from "../actions";
import { Heading, link, PasswordField, Problem, Submit, useFirstError } from "../bits";

/** `fresh` is someone who has just made their account. */
export function SignInForm({ next, fresh }: { next: string | null; fresh: boolean }) {
  const [state, action, busy] = useActionState(signIn.bind(null, next), {});
  const form = useFirstError(state);

  if (state.locked)
    return (
      <>
        <Heading title="Locked for 15 minutes" focus>
          There were five wrong passwords in a row, so we’ve stopped sign-ins to keep your account safe.
        </Heading>
        <p className="mt-[18px] text-ui text-muted-foreground">Wait, then try again. If this wasn’t you, call the desk on {clinic.phone}.</p>
      </>
    );

  return (
    <>
      <Heading title="Sign in">Patients, doctors and staff all use this page.</Heading>
      {fresh && !state.problem && !state.errors && <Notice tone="ok" title="Your account is ready" className="mt-6.5">Sign in with the email and password you just chose.</Notice>}
      <Problem state={state} />
      <form ref={form} action={action} noValidate className="mt-8.5 grid gap-5">
        <Field label="Email" error={state.errors?.email}>
          <Input name="email" type="email" autoComplete="username" defaultValue={state.values?.email} />
        </Field>
        <PasswordField label="Password" name="password" error={state.errors?.password} />
        <div className="text-ui"><Tick name="remember" defaultChecked>Keep me signed in</Tick></div>
        <Submit busy={busy}>Sign in</Submit>
      </form>
      <p className="mt-6.5 text-muted-foreground">New here? <Link href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"} className={link}>Create an account</Link></p>
    </>
  );
}
