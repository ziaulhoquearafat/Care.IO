import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { clinic } from "@/lib/clinic";
import { getUser } from "@/server/auth";
import { myApplication } from "@/server/doctors";
import { specialtyOptions } from "@/server/specialties";
import { ApplyForm } from "./form";
import { MeetForm, SendCertForm } from "./status";

export const metadata: Metadata = { title: "Apply to join", robots: { index: false } };

export default async function ApplyPage() {
  const user = await getUser();
  if (!user)
    return (
      <Page title="Apply to join" text="First make an account and confirm your email. Then sign in and you’ll land back here.">
        <div className="mt-8 flex flex-wrap gap-2.5">
          <Button asChild variant="sky" size="lg"><Link href="/register">Create an account</Link></Button>
          <Button asChild variant="outline" size="lg"><Link href="/login?next=/for-doctors/apply">Sign in</Link></Button>
        </div>
      </Page>
    );
  if (user.role === "desk" || user.role === "admin")
    return <Page title="Apply to join" text="Staff accounts can’t apply. Sign out and use your own account." />;

  const application = await myApplication();
  if (!application || application.status === "declined") {
    if (user.role === "doctor") return <Done />;
    return (
      <Page title="Apply to join" text="You can go back and change anything until you send it.">
        {application && (
          <Notice tone="wait" title={`We couldn’t accept your last application: ${application.reason}`} className="mt-6">
            {application.note} Fix it and send it again.
          </Notice>
        )}
        <ApplyForm specialties={await specialtyOptions()} name={user.name} phone={user.phone} />
        <p className="mt-6 text-small text-muted-foreground">We don’t ask for your NID. Questions? Call the desk on {clinic.phone}.</p>
      </Page>
    );
  }

  if (application.status === "approved") return <Done />;
  if (application.status === "suspended")
    return <Page title="Your page is switched off." text={`Patients can’t see it or book you. Call the desk on ${clinic.phone}.`} />;
  if (application.status === "returned")
    return (
      <Page title="One paper needs another look." text="Everything else is fine. Send this one again and we’ll carry on.">
        <Notice tone="wait" title="Your BMDC certificate can’t be read" className="mt-6">
          {application.note || "A photo in daylight, with all four edges showing, works best."}
        </Notice>
        <SendCertForm />
      </Page>
    );
  if (application.status === "meeting")
    return (
      <Page
        title={application.meetAt ? `See you on ${application.meetAt}.` : "Your papers are fine. Let’s meet."}
        text={
          application.meetAt
            ? "Come to the front desk and ask for the manager. Bring your BMDC certificate and each degree certificate."
            : "Pick a time that suits you. It takes about half an hour. Bring the originals of your certificates."
        }
      >
        {!application.meetAt && <MeetForm times={application.meetTimes} />}
      </Page>
    );
  return (
    <Page title="We’re reading it." text="You’ll have an answer by email within three working days. You don’t need to do anything.">
      <p className="mt-6 text-muted-foreground">Sent {application.sentAt}.</p>
    </Page>
  );
}

function Page({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="wrap max-w-[760px] pt-12 pb-20">
      <h1 className="text-display-sm">{title}</h1>
      <p className="mt-4 text-lead text-muted-foreground">{text}</p>
      {children}
    </div>
  );
}

function Done() {
  return (
    <Page title="Welcome to the clinic, doctor." text="Your papers are in order. Set your hours and fee: your page stays hidden until you do.">
      <Button asChild variant="sky" size="lg" className="mt-8"><Link href="/doctor/hours">Set your hours</Link></Button>
    </Page>
  );
}
