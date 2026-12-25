"use client"

import * as React from "react"
import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

type FieldState = { id: string; "aria-describedby"?: string; "aria-invalid"?: true }
const FieldContext = React.createContext<FieldState | null>(null)

/** Label above, then one Input, Textarea or Select, then the hint or the error. It joins them for screen readers. */
function Field({
  label,
  hint,
  error,
  optional,
  className,
  children,
}: {
  label: string
  hint?: string
  error?: string
  optional?: boolean
  className?: string
  children: React.ReactNode
}) {
  const id = React.useId()
  const note = error ?? hint
  return (
    <FieldContext
      value={{
        id,
        "aria-describedby": note ? `${id}-note` : undefined,
        "aria-invalid": error ? true : undefined,
      }}
    >
      <div className={cn("grid content-start gap-1.5 text-ui", className)}>
        <label htmlFor={id} className="font-semibold">
          {label}
          {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
        </label>
        {children}
        {note && (
          <p id={`${id}-note`} className={cn("text-small", error ? "text-destructive" : "text-muted-foreground")}>
            {note}
          </p>
        )}
      </div>
    </FieldContext>
  )
}

// 16px text, so iPhones don't zoom in when someone taps the box.
const box =
  "min-h-[50px] w-full rounded-control border-[1.5px] border-input bg-card px-3.5 text-[16px] text-foreground placeholder:text-muted-foreground placeholder:opacity-100 disabled:cursor-not-allowed disabled:border-dashed disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive"

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input {...React.use(FieldContext)} className={cn(box, className)} {...props} />
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea {...React.use(FieldContext)} className={cn(box, "min-h-26 resize-y py-3", className)} {...props} />
  )
}

/** The phone's own picker, which beats any custom list on a small screen. */
function Select({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <span className="relative grid">
      <select {...React.use(FieldContext)} className={cn(box, "appearance-none pr-11", className)} {...props} />
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
    </span>
  )
}

/** A checkbox or, with type="radio", a radio button. */
function Tick({ className, children, ...props }: React.ComponentProps<"input">) {
  return (
    <label className={cn("flex min-h-7 cursor-pointer items-start gap-3 text-ui", className)}>
      <input type="checkbox" className="mt-px size-5 shrink-0 accent-link" {...props} />
      <span>{children}</span>
    </label>
  )
}

/** For settings that apply at once. */
function Switch({ className, children, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <label className={cn("flex min-h-11 cursor-pointer items-center justify-between gap-4 text-ui", className)}>
      <span>{children}</span>
      <input
        type="checkbox"
        role="switch"
        className="relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full bg-input transition-colors duration-200 after:absolute after:top-[3px] after:left-[3px] after:size-[22px] after:rounded-full after:bg-white after:transition-transform after:duration-200 after:ease-out checked:bg-[#2f7fb8] checked:after:translate-x-5"
        {...props}
      />
    </label>
  )
}

export { Field, Input, Textarea, Select, Tick, Switch }
