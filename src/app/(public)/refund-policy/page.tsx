import type { Metadata } from "next";
import { Legal } from "@/components/site/legal";

export const metadata: Metadata = { title: "Refunds", description: "What comes back when a visit is cancelled, and how.", alternates: { canonical: "/refund-policy" } };

export default function RefundPage() {
  return (
    <Legal
      title="Refunds"
      lead="What comes back when a visit is cancelled, and how."
      short={[
        "You cancel six hours or more before the visit: all of it comes back.",
        "You cancel later than that, or don’t come: the fee isn’t returned.",
        "The doctor or the clinic cancels, at any time: all of it comes back.",
        "You paid after the ten minutes ran out and the time was taken: all of it comes back.",
      ]}
      sections={[
        ["How the money comes back", <p key="h">It goes back the way you paid. The clinic sends it within three working days, and your bank may take a few days more to show it.</p>],
        ["If you chose to pay at the desk", <p key="d">You haven’t paid yet, so there’s nothing to send back. Please still cancel, so someone else can have the time.</p>],
        ["Moving instead of cancelling", <p key="m">Move a visit once for free, up to six hours before it. What you paid moves with it.</p>],
        ["If you were charged twice", <p key="t">One payment counts for the visit. We send the other one back without you asking.</p>],
      ]}
    />
  );
}
