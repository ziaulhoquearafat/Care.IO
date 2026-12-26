import type { Metadata } from "next";
import { getAuth } from "@/server/auth";
import { BigLink, LinkRanOut } from "../bits";
import { Split } from "../split";
import { ResetForm } from "./form";

export const metadata: Metadata = { title: "New password" };

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;
  const works = typeof token === "string" && (await stillWorks(token));
  return (
    <Split scene={works ? "scope" : "desk"}>
      {works ? (
        <ResetForm token={token} />
      ) : (
        <LinkRanOut>
          <BigLink href="/forgot-password">Send a new link</BigLink>
          <BigLink href="/login" line>Sign in</BigLink>
        </LinkRanOut>
      )}
    </Split>
  );
}

/** Only so nobody types a new password for nothing. Saving checks the link again. */
async function stillWorks(token: string) {
  const { internalAdapter } = await (await getAuth()).$context;
  const found = await internalAdapter.findVerificationValue(`reset-password:${token}`);
  return !!found && found.expiresAt > new Date();
}
