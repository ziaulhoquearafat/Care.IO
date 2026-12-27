import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { landing } from "@/lib/landing";
import { getUser } from "@/server/auth";
import { canSendEmail } from "@/server/email";
import { Split } from "../split";
import { SignInForm } from "./form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  const to = typeof next === "string" ? next : null;
  const user = await getUser();
  if (user) redirect(landing(user.role, to));
  return (
    <Split scene="hands">
      <SignInForm next={to} canReset={canSendEmail()} />
    </Split>
  );
}
