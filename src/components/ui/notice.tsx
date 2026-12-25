import * as React from "react"
import { CircleAlert, CircleCheck } from "lucide-react"

import { cn } from "@/lib/utils"

const tones = {
  info: "bg-secondary text-secondary-foreground",
  ok: "bg-success-tint text-success",
  wait: "bg-warning-tint text-warning",
  bad: "bg-danger-tint text-destructive",
}

/** Something the person must read before going on: what happened, then what to do. */
function Notice({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: keyof typeof tones
  title: string
  children?: React.ReactNode
  className?: string
}) {
  const Icon = tone === "ok" ? CircleCheck : CircleAlert
  return (
    <div
      role={tone === "bad" ? "alert" : "status"}
      className={cn("flex gap-3 rounded-panel px-[18px] py-[15px] text-ui", tones[tone], className)}
    >
      <Icon className="size-[22px] shrink-0" strokeWidth={1.8} aria-hidden />
      <div>
        <b className="font-semibold">{title}</b>
        {children && <p>{children}</p>}
      </div>
    </div>
  )
}

export { Notice }
