import * as React from "react"

import { cn } from "@/lib/utils"

/** A white panel with an outline. Panels never have a shadow; only things that float do. */
function Card({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      className={cn("overflow-hidden rounded-panel border bg-card text-ui text-card-foreground", className)}
      {...props}
    />
  )
}

/** The title first; whatever follows it moves to the right. */
function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-wrap items-center gap-3 px-[18px] pt-4 pb-3 [&>:last-child:not(h2)]:ml-auto", className)}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return <h2 className={cn("text-heading-sm", className)} {...props} />
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("px-[18px] pb-[18px]", className)} {...props} />
}

export { Card, CardHeader, CardTitle, CardContent }
