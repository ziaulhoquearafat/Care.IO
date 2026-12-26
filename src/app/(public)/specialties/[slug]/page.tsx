import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { AskTheDesk } from "@/components/doctors/ask-the-desk";
import { DoctorCard, grid } from "@/components/doctors/card";
import { Motion } from "@/components/motion";
import { clinic } from "@/lib/clinic";
import { publicDoctors, publicSpecialties } from "@/server/public";

const find = cache(async (slug: string) => (await publicSpecialties()).find((s) => s.slug === slug));

export async function generateMetadata({ params }: PageProps<"/specialties/[slug]">): Promise<Metadata> {
  await connection();
  const specialty = await find((await params).slug);
  return specialty ? { title: specialty.name, description: `${specialty.name}: ${specialty.say}. Our doctors, fees and free times.` } : {};
}

export default async function SpecialtyPage({ params }: PageProps<"/specialties/[slug]">) {
  await connection();
  const specialty = await find((await params).slug);
  if (!specialty) notFound();
  const doctors = (await publicDoctors()).filter((d) => d.specialty.slug === specialty.slug);
  return (
    <Motion>
      <section data-hero className="on-navy -mt-18 bg-navy pt-32 pb-16 text-on-navy">
        <div className="wrap">
          <nav data-rise aria-label="Breadcrumb" className="flex gap-2 text-ui text-on-navy-muted">
            <Link href="/doctors" className="underline underline-offset-4">All doctors</Link>
            <span aria-hidden>/</span>
            <span aria-current="page">{specialty.name}</span>
          </nav>
          <h1 data-rise className="mt-4 text-display-lg">{specialty.name}</h1>
          <p data-rise className="mt-5 max-w-[46ch] text-lead text-on-navy-muted">{specialty.say}</p>
        </div>
      </section>
      <section className="wrap py-20">
        {doctors.length ? (
          <div className={grid}>{doctors.map((d) => <DoctorCard key={d.slug} doctor={d} />)}</div>
        ) : (
          <p className="text-muted-foreground">No doctor is taking bookings here yet. Call the desk on {clinic.phone}.</p>
        )}
      </section>
      <AskTheDesk />
    </Motion>
  );
}
