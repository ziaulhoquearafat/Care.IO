import { NotBuiltYet } from "@/components/dashboard/not-built-yet";
import { requireRole } from "@/server/auth";

/** Every page in this menu that has no folder of its own yet. */
export default async function AdminPage({ params }: PageProps<"/admin/[[...page]]">) {
  await requireRole("admin");
  return <NotBuiltYet role="admin" page={(await params).page} />;
}
