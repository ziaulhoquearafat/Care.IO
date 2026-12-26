import { NotBuiltYet } from "@/components/dashboard/not-built-yet";
import { requireRole } from "@/server/auth";

/** Every page in this menu that has no folder of its own yet. */
export default async function DoctorPage({ params }: PageProps<"/doctor/[[...page]]">) {
  await requireRole("doctor");
  return <NotBuiltYet role="doctor" page={(await params).page} />;
}
