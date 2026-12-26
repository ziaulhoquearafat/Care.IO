"use client";

import { Moon, Sun } from "lucide-react";
import { useLayoutEffect } from "react";
import { cn } from "@/lib/utils";

function toggle() {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("careio-theme", next);
  } catch {
    // Storage can be blocked; the choice then lasts until the page is reloaded.
  }
}

/** Both icons and words are always there and CSS shows one, so the server never has to know the theme. */
export function ThemeToggle({ wordClass }: { wordClass?: string }) {
  // The script in the root layout sets this first. A 404 from a dashboard is drawn in the browser, where it doesn't run.
  useLayoutEffect(() => {
    try {
      if (localStorage.getItem("careio-theme") === "dark") document.documentElement.dataset.theme = "dark";
    } catch {}
  }, []);

  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border-[1.5px] border-current px-3 text-ui font-semibold hover:bg-[rgb(127_150_175/0.25)]"
    >
      <Moon className="size-5 dark:hidden" strokeWidth={1.8} aria-hidden />
      <Sun className="hidden size-5 dark:block" strokeWidth={1.8} aria-hidden />
      <span className={cn("dark:hidden", wordClass)}>Dark<span className="sr-only"> mode</span></span>
      <span className={cn("hidden dark:inline", wordClass)}>Light<span className="sr-only"> mode</span></span>
    </button>
  );
}
