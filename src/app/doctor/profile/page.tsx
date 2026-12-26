import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { clinic } from "@/lib/clinic";
import { requireRole } from "@/server/auth";
import { myPractice } from "@/server/doctors";
import { NoPractice } from "../no-practice";
import { About, ChangePhoto } from "./forms";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  await requireRole("doctor");
  const me = await myPractice();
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
          </div>
        </div>
      ) : (
        <NoPractice />
      )}
    </>
  );
}
