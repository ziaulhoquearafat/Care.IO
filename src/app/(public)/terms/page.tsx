import type { Metadata } from "next";
import Link from "next/link";
import { Legal } from "@/components/site/legal";

export const metadata: Metadata = { title: "Terms", description: "What you can expect from Care.IO, and what we ask of you.", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <Legal
      title="Terms"
      lead="What you can expect from us, and what we ask of you."
      short={[
        "Booking is free. You pay the doctor’s fee and nothing on top.",
        "Cancel six hours ahead and you get all of it back.",
        "This site is for visits, not for emergencies. In an emergency call 999.",
      ]}
      sections={[
        ["Your account", <p key="a">You need a name, a phone number and an email you can open. You can book for your family from one account. Keep your password to yourself, and tell the desk if you think someone else has it.</p>],
        ["Booking a visit", <><p>A time is yours once you’ve paid online, or once you’ve chosen to pay at the desk and we’ve shown you a serial. While you pay online we hold the time for ten minutes.</p><p>Come ten minutes early. If you’re more than fifteen minutes late, the desk may ask you to wait for a gap or take another time.</p></>],
        ["Seeing the same doctor again", <p key="b">Come back to the same doctor within 14 days of a visit you paid in full, and that visit costs half. The site takes it off by itself. It’s for the same patient, and we count from the day of the full-price visit.</p>],
        ["Changing or cancelling", <><p>You can move a visit once for free, up to six hours before it. After that the refund rules decide what comes back. If the doctor or the clinic cancels, you always get everything back.</p><p><Link href="/refund-policy" className="text-link underline underline-offset-4">Read the refund rules</Link></p></>],
        ["What the doctor decides", <p key="c">The doctor alone decides on your diagnosis, medicines and tests. The clinic doesn’t tell doctors what to prescribe and earns nothing from what they prescribe.</p>],
        ["Reviews", <p key="d">Only someone who came to a visit can review it. We remove a review if it’s abusive, names another patient, gives away someone’s health details or isn’t about the visit. We don’t remove one for being critical.</p>],
        ["If something goes wrong", <p key="e">Tell the desk first. If we can’t settle it within seven days, you can take it to the courts of Dhaka under the law of Bangladesh.</p>],
      ]}
    />
  );
}
