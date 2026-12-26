import { APIError } from "better-auth/api";
import type { Metadata } from "next";
import { getAuth } from "@/server/auth";
import { BigLink, Heading, LinkRanOut } from "../bits";
import { Split } from "../split";

export const metadata: Metadata = { title: "Confirm your email" };

export default async function VerifyEmailPage({ searchParams }: PageProps<"/verify-email">) {
  const { token } = await searchParams;
  const works = typeof token === "string" && (await confirm(token));
  return (
    <Split scene="talk">
      {works ? (
        <>
          <Heading title="You’re all set">Your email works and your account is open.</Heading>
          <div className="mt-8"><BigLink href="/login">Sign in</BigLink></div>
        </>
      ) : (
        // Signing in with the right password sends a new link to an address that isn't confirmed yet.
        <LinkRanOut><BigLink href="/login">Sign in for a new link</BigLink></LinkRanOut>
      )}
    </Split>
  );
}

async function confirm(token: string) {
  const auth = await getAuth();
  try {
    await auth.api.verifyEmail({ query: { token } });
    return true;
  } catch (error) {
    if (error instanceof APIError) return false;
    throw error;
  }
}
