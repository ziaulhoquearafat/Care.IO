"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import type { FormState } from "@/lib/validation";
import { sendAgain } from "./actions";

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

/** A minute between two emails. */
export function SendAgain({ kind, email }: { kind: "confirm" | "password"; email: string }) {
  const [left, setLeft] = useState(0);
  const [said, setSaid] = useState("");
  const [busy, start] = useTransition();
  useEffect(() => {
    if (!left) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);

  return (
    <>
      <div className="mt-8">
        <Button
          variant="outline"
          size="lg"
          className="max-sm:w-full"
          busy={busy}
          disabled={left > 0}
          onClick={() =>
            start(async () => {
              const ok = await sendAgain(kind, email).catch(() => false);
              setSaid(ok ? "Sent again just now." : "We couldn’t send it. Try again in an hour, or call the desk.");
              if (ok) setLeft(60);
            })
          }
        >
          {left ? `Send again in ${left}s` : "Send it again"}
        </Button>
      </div>
      <p aria-live="polite" className="mt-[18px] text-ui text-muted-foreground empty:hidden">{said}</p>
    </>
  );
}

export function CheckEmail({ email }: { email: string }) {
  return (
    <>
      <Heading title="Check your email" focus>
        We sent a link to <b>{email}</b>. Open it to finish. It works for 24 hours.
      </Heading>
      <SendAgain kind="confirm" email={email} />
      <p className="mt-[18px] text-ui text-muted-foreground">
        {/* A plain link: it has to load the form again, even from the register page itself. */}
        Nothing there? Look in spam, or <a href="/register" className={link}>use a different email</a>.
      </p>
    </>
  );
}

export function LinkRanOut({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Heading title="This link has run out" focus>It was used already, or it’s too old. A new one takes a minute.</Heading>
      <div className="mt-8 flex flex-wrap gap-2.5">{children}</div>
    </>
  );
}

export function BigLink({ href, line, children }: { href: string; line?: boolean; children: React.ReactNode }) {
  return (
    <Button asChild variant={line ? "outline" : "sky"} size="lg" className="max-sm:w-full">
      <Link href={href}>{children}</Link>
    </Button>
  );
}
