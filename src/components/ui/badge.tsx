import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-chip px-[9px] py-[3px] text-small font-semibold whitespace-nowrap",
  {
    variants: {
      tone: {
        info: "bg-secondary text-secondary-foreground",
        ok: "bg-success-tint text-success",
        wait: "bg-warning-tint text-warning",
        bad: "bg-danger-tint text-destructive",
        solid: "bg-primary text-primary-foreground",
        off: "bg-muted text-muted-foreground inset-ring inset-ring-border",
      },
    },
    defaultVariants: { tone: "info" },
  }
)

/** The word carries the meaning, the color only helps. The words for each status are in design/system/components/Badge. */
function Badge({ tone, className, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />
}

export { Badge }
