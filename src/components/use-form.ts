"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import type { FormState } from "@/lib/validation";

/** A Server Action form that keeps what was typed (React would empty it), and focuses the first box that's wrong. */
export function useForm(action: (state: FormState, data: FormData) => Promise<FormState>) {
  const [state, send, busy] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.errors) ref.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);
  const onSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => send(data));
  };
  return { state, busy, form: { ref, onSubmit, noValidate: true } };
}
