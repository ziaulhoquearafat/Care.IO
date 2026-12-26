"use client";

import { Button } from "@/components/ui/button";

export function PrintButton() {
  return <Button variant="outline" size="md" onClick={() => window.print()}>Print</Button>;
}
