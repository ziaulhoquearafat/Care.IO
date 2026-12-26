import { NotBuiltYet } from "@/components/dashboard/not-built-yet";
import { requireRole } from "@/server/auth";

/** Every page in this menu that has no folder of its own yet. */
export default async function DeskPage({ params }: PageProps<"/desk/[[...page]]">) {
  await requireRole("desk");
  return <NotBuiltYet role="desk" page={(await params).page} />;
}
