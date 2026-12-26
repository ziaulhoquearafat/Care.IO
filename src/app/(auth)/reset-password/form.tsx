"use client";

import { useActionState } from "react";
import { resetPassword } from "../actions";
import { BigLink, Heading, LinkRanOut, PasswordField, Problem, Submit, useFirstError } from "../bits";

export function ResetForm({ token }: { token: string }) {
  const [state, action, busy] = useActionState(resetPassword, {});
  const form = useFirstError(state);

  if (state.used)
    return (
      <LinkRanOut>
        <BigLink href="/forgot-password">Send a new link</BigLink>
        <BigLink href="/login" line>Sign in</BigLink>
      </LinkRanOut>
    );
  if (state.done)
    return (
      <>
        <Heading title="Password saved" focus>Use the new one from now on.</Heading>
        <div className="mt-8"><BigLink href="/login">Sign in</BigLink></div>
      </>
    );

  return (
    <>
      <Heading title="Set a new password">You’ll be signed out on every other phone and computer.</Heading>
      <Problem state={state} />
      <form ref={form} action={action} noValidate className="mt-8.5 grid gap-5">
        <input type="hidden" name="token" value={token} />
        <PasswordField label="New password" name="password" error={state.errors?.password} fresh hint />
        <PasswordField label="Type it again" name="again" error={state.errors?.again} fresh />
        <Submit busy={busy}>Save password</Submit>
      </form>
    </>
  );
}
