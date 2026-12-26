import type { Metadata } from "next";
import Link from "next/link";
import { Legal } from "@/components/site/legal";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const metadata: Metadata = { title: "Privacy", description: "What Care.IO knows about you, who can see it and how to have it removed.", alternates: { canonical: "/privacy" } };

// Keep this in step with what each role's screens really show.
const who = [
  ["Name and phone", "Yes", "Name only", "Yes", "Yes"],
  ["Visit times", "Yes", "Yes", "Yes", "Yes"],
  ["Reason for the visit", "Yes", "Yes", "No", "No"],
  ["Prescriptions", "Yes", "Yes", "No", "No"],
  ["Payments", "Yes", "Fee only", "Yes", "Yes"],
];

// All five columns have to fit a phone: hidden ones would look like nobody else can see.
const tight = "max-sm:px-1.5 max-sm:whitespace-normal";

export default function PrivacyPage() {
  return (
    <Legal
      title="Privacy"
      lead="What we know about you, who can see it and how to have it removed."
      short={[
        "Only you and the doctor who wrote it can open a prescription.",
        "We never see or keep your card number.",
        "We don’t sell your details, and there are no adverts.",
      ]}
      sections={[
        ["Who sees what", (
          <div key="t" className="overflow-hidden rounded-panel border text-foreground">
            <Table label="Who sees what">
              <TableHeader>
                <TableRow>{["Your details", "You", "Your doctor", "Front desk", "Manager"].map((h) => <TableHead key={h} className={tight}>{h}</TableHead>)}</TableRow>
              </TableHeader>
              <TableBody>
                {who.map(([what, ...can]) => (
                  <TableRow key={what}><TableCell className={tight}>{what}</TableCell>{can.map((c, i) => <TableCell key={i} className={tight}>{c}</TableCell>)}</TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )],
        ["What we keep", <><p>Your name, phone number and email. For each patient, a name and an age. For each visit, the doctor, the time, the reason you typed, the payment and what the doctor wrote. A review, if you write one, shows your first name.</p><p>We don’t ask for your NID.</p></>],
        ["Who we share it with", <p key="s">The payment company you choose gets the amount and a reference. Our email service gets your address so tickets and reminders reach you. The companies that host the site and its database store the data for us. We give details to anyone else only when a court orders it.</p>],
        ["How long we keep it", <p key="l">We keep medical notes for as long as the law asks clinics to. We delete the rest of your account within 30 days of you asking.</p>],
        ["Seeing or deleting your details", <><p>Your visits, receipts and prescriptions are in your account. For a copy of everything, or to delete your account, ask the desk.</p><p><Link href="/contact" className="text-link underline underline-offset-4">Contact the desk</Link></p></>],
      ]}
    />
  );
}
