import * as React from "react"

import { cn } from "@/lib/utils"

/** On a small screen the table scrolls inside its own box, never the page. `label` names it for screen readers. */
function Table({ label, className, ...props }: React.ComponentProps<"table"> & { label: string }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="relative overflow-x-auto focus-visible:-outline-offset-3">
      <table className={cn("w-full border-collapse text-ui tabular-nums", className)} {...props} />
    </div>
  )
}

function TableHeader(props: React.ComponentProps<"thead">) {
  return <thead {...props} />
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody className={cn("[&_tr]:hover:bg-muted [&_tr:last-child_td]:border-b-0", className)} {...props} />
}

function TableRow(props: React.ComponentProps<"tr">) {
  return <tr {...props} />
}

/** `num` is for amounts and counts: they line up on the right. */
function TableHead({ num, className, ...props }: React.ComponentProps<"th"> & { num?: boolean }) {
  return (
    <th
      scope="col"
      className={cn(
        "border-y bg-muted px-[18px] py-2 text-left text-small font-medium whitespace-nowrap text-muted-foreground",
        num && "text-right",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ num, className, ...props }: React.ComponentProps<"td"> & { num?: boolean }) {
  return (
    <td className={cn("border-b px-[18px] py-[11px] whitespace-nowrap", num && "text-right", className)} {...props} />
  )
}

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell }
