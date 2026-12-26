import type { Metadata } from "next";
import { Stars } from "@/components/bars";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Select } from "@/components/ui/field";
import { Ask } from "@/components/visits";
import { clinic } from "@/lib/clinic";
import { dayLabel } from "@/lib/time";
import { hideReasons } from "@/models/review";
import { requireRole } from "@/server/auth";
import { myPractice } from "@/server/doctors";
import { doctorReviews } from "@/server/reviews";
import { NoPractice } from "../no-practice";
import { flagReview } from "./actions";
import { About, ChangePhoto } from "./forms";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  await requireRole("doctor");
  const me = await myPractice();
  const reviews = await doctorReviews();
  return (
    <>
      <DashboardHeader title="Your page" sub="What patients see before they book" />
      {me ? (
        <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
          <Card className="self-start">
            {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary already sizes and crops it */}
            <img src={me.photo} alt="Your photo" width={600} height={750} className="aspect-[4/5] w-full object-cover" />
            <CardContent className="pt-[18px]"><ChangePhoto key={me.photo} /></CardContent>
          </Card>
          <div className="grid content-start gap-4">
            <Card>
              <CardHeader><CardTitle>You can change these any time</CardTitle></CardHeader>
              <CardContent><About bio={me.bio} fee={me.fee} /></CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Checked by the clinic</CardTitle></CardHeader>
              <CardContent>
                <p>{me.name}, {me.specialty}. {me.degrees}. BMDC {me.bmdcNo}.</p>
                <p className="mt-2 text-muted-foreground">To change any of these, call the desk on {clinic.phone}.</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>What patients wrote</CardTitle></CardHeader>
              {!reviews.length ? (
                <CardContent className="text-muted-foreground">Nothing yet. A patient can write one after a finished visit.</CardContent>
              ) : (
                <ul className="divide-y border-t">
                  {reviews.map((r) => (
                    <li key={r.id} className="flex flex-wrap items-start gap-3 px-[18px] py-3">
                      <div className="min-w-[200px] flex-1">
                        <Stars n={r.stars} />
                        {r.text && <p className="whitespace-pre-line wrap-anywhere">{r.text}</p>}
                        <p className="text-muted-foreground">{r.name}, {dayLabel(r.day)}</p>
                      </div>
                      {r.reported ? (
                        <Badge tone="wait">The clinic is reading it</Badge>
                      ) : (
                        <Ask action={flagReview} id={r.id} label="Report" about={`review by ${r.name}`} title="Report this review?"
                          description="It stays up while the clinic reads it. A review is never removed for being critical." confirm="Report it">
                          <Field label="Why">
                            <Select name="why" defaultValue="" required>
                              <option value="" disabled>Choose a reason</option>
                              {hideReasons.map((why) => <option key={why}>{why}</option>)}
                            </Select>
                          </Field>
                        </Ask>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>
      ) : (
        <NoPractice />
      )}
    </>
  );
}
