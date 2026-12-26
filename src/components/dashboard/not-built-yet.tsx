import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardHeader } from "./dashboard-shell";
import { menus, type Role } from "./menus";

/** Says so honestly, inside the right menu, until the real page takes its place. */
export function NotBuiltYet({ role, page = [] }: { role: Role; page?: string[] }) {
  const href = ["", role, ...page].join("/");
  const item = menus[role].find((entry) => entry.href === href);
  if (!item) notFound();
  return (
    <>
      <DashboardHeader title={item.label} />
      <Card>
        <CardHeader><CardTitle>This page isn’t ready yet</CardTitle></CardHeader>
        <CardContent className="text-muted-foreground">We’re still building it. Your sign-in works, and this page will open here.</CardContent>
      </Card>
    </>
  );
}
