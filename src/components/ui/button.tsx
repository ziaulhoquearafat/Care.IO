import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { LoaderCircle } from "lucide-react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-control border-[1.5px] border-transparent font-semibold whitespace-nowrap transition-[background-color,color,scale] duration-200 ease-out active:scale-[0.97] disabled:scale-100 disabled:cursor-not-allowed disabled:border-dashed disabled:border-input disabled:bg-muted disabled:text-muted-foreground aria-busy:cursor-progress [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        /** The one main button in a dashboard. */
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        /** The one main button on a public page. */
        sky: "bg-sky text-on-sky hover:bg-sky-hover",
        outline: "border-input hover:bg-muted [.on-navy_&]:hover:bg-sky/15",
        danger: "border-destructive text-destructive hover:bg-danger-tint",
      },
      size: {
        default: "min-h-12 px-[22px] text-[16px]",
        lg: "min-h-[58px] px-[34px] text-heading-sm tracking-normal",
        md: "min-h-11 px-4 text-ui",
        /** Only inside dashboard rows. */
        sm: "min-h-9 px-3 text-small",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

/** `busy` shows a spinner and ignores presses until the answer comes back. */
function Button({
  className,
  variant,
  size,
  asChild = false,
  busy = false,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean; busy?: boolean }) {
  const classes = cn(buttonVariants({ variant, size, className }))
  if (asChild) return <Slot.Root className={classes} {...props}>{children}</Slot.Root>

  return (
    <button
      type="button"
      className={classes}
      {...props}
      {...(busy && { "aria-busy": true, onClick: (e: React.MouseEvent) => e.preventDefault() })}
    >
      {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  )
}

export { Button, buttonVariants }
