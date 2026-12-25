"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

const Dialog = DialogPrimitive.Root
const DialogTrigger = DialogPrimitive.Trigger
const DialogClose = DialogPrimitive.Close

/** The title asks the question, the description says what will happen, the buttons answer it. */
function DialogContent({
  title,
  description,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof DialogPrimitive.Content>, "title"> & { title: string; description?: string }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[rgb(4_12_24/0.6)] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
      <DialogPrimitive.Content
        {...(!description && { "aria-describedby": undefined })}
        className={cn(
          "fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100dvh-28px)] w-[min(440px,calc(100%-28px))] -translate-1/2 gap-3.5 overflow-y-auto rounded-dialog bg-popover p-[26px] text-[16px] leading-[1.55] text-popover-foreground shadow-dialog duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          className
        )}
        {...props}
      >
        <DialogPrimitive.Title className="text-[26px] leading-[1.2] tracking-[-0.02em]">{title}</DialogPrimitive.Title>
        {description && (
          <DialogPrimitive.Description className="text-muted-foreground">{description}</DialogPrimitive.Description>
        )}
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

function DialogActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-wrap justify-end gap-2", className)} {...props} />
}

export { Dialog, DialogTrigger, DialogClose, DialogContent, DialogActions }
