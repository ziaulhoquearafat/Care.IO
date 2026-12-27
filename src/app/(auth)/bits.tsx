"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import type { FormState } from "@/lib/validation";

export const link = "font-semibold text-link underline underline-offset-4";

/** The heading takes the focus when a finished form swaps it in, so a screen reader hears what happened. */
export function Heading({ title, focus, children }: { title: string; focus?: boolean; children: React.ReactNode }) {
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focus) h1.current?.focus();
  }, [focus]);
  return (
    <>
      <h1 ref={h1} tabIndex={-1} className="text-[clamp(40px,4.8vw,72px)] leading-[1.06] tracking-[-0.04em] outline-none">
        {title}
      </h1>
      <p className="mt-4 text-lead text-muted-foreground [&_b]:wrap-anywhere [&_b]:text-foreground">{children}</p>
    </>
  );
}

export function Submit({ busy, children }: { busy: boolean; children: React.ReactNode }) {
  return (
    <Button type="submit" variant="sky" size="lg" busy={busy} className="mt-2 justify-self-start max-sm:w-full">
      {children}
    </Button>
  );
}

export function Problem({ state }: { state: FormState }) {
  return state.problem ? <Notice tone="bad" title={state.problem.title} className="mt-6.5">{state.problem.text}</Notice> : null;
}

/** After a refused form, puts the cursor in the first box that needs fixing. */
export function useFirstError(state: FormState) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.errors) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);
  return form;
}

const HINT = "Use at least 10 characters. Three words in a row work well.";

/** `fresh` is a password being chosen: it counts down to ten characters. */
export function PasswordField({ label, name, error, fresh, hint }: { label: string; name: string; error?: string; fresh?: boolean; hint?: boolean }) {
  const [shown, setShown] = useState(false);
  const [length, setLength] = useState(0);
  const text = !hint ? undefined : length === 0 ? HINT : length < 10 ? `${10 - length} more to go.` : "Long enough.";
  return (
    <Field label={label} error={error} hint={text}>
      <PasswordBox
        name={name}
        shown={shown}
        onToggle={() => setShown(!shown)}
        onLength={setLength}
        label={label}
        autoComplete={fresh ? "new-password" : "current-password"}
      />
    </Field>
  );
}

function PasswordBox({ name, label, shown, onToggle, onLength, autoComplete }: { name: string; label: string; shown: boolean; onToggle: () => void; onLength: (n: number) => void; autoComplete: string }) {
  return (
    <span className="relative grid">
      <Input
        name={name}
        type={shown ? "text" : "password"}
        autoComplete={autoComplete}
        onChange={(e) => onLength(e.target.value.length)}
        className="pr-21"
      />
      <button
        type="button"
        onClick={onToggle}
        aria-label={`${shown ? "Hide" : "Show"} ${label.toLowerCase()}`}
        className="absolute top-[3px] right-1 h-11 rounded-control px-3.5 text-ui font-semibold text-link"
      >
        {shown ? "Hide" : "Show"}
      </button>
    </span>
  );
}
