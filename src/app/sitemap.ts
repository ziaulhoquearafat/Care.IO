import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { siteUrl } from "@/server/email";
import { publicDoctors } from "@/server/public";

const pages = ["", "/doctors", "/about", "/contact", "/for-doctors", "/terms", "/privacy", "/refund-policy"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection(); // Doctors come and go, so this is never built ahead.
  const doctors = await publicDoctors();
  return [...pages, ...doctors.map((d) => `/doctors/${d.slug}`)].map((path) => ({ url: siteUrl + path }));
}
