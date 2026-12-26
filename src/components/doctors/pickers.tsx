"use client";

import Form from "next/form";

/** The address bar holds the filters, so a search can be shared. A changed list sends it at once. */
export function Pickers({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <Form action="/doctors" scroll={false} className={className} onChange={(e) => e.target instanceof HTMLSelectElement && e.currentTarget.requestSubmit()}>
      {children}
    </Form>
  );
}
