import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// Our own names from globals.css, so a later class replaces an earlier one of the same kind.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "micro", "small", "ui", "body", "lead",
        "heading-sm", "heading-md", "heading-lg",
        "display-sm", "display-md", "display-lg", "display-xl",
      ],
      radius: ["chip", "control", "panel", "photo", "dialog"],
      shadow: ["float", "menu", "dialog"],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
