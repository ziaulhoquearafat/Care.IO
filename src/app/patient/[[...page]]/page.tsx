import { NotBuiltYet } from "@/components/dashboard/not-built-yet";
import { requireRole } from "@/server/auth";

/** Every page in this menu that has no folder of its own yet. */
export default async function PatientPage({ params }: PageProps<"/patient/[[...page]]">) {
  await requireRole("patient");
  return <NotBuiltYet role="patient" page={(await params).page} />;
}
