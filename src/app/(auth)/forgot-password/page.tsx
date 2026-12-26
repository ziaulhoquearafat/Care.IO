import type { Metadata } from "next";
import { Split } from "../split";
import { ForgotForm } from "./form";

export const metadata: Metadata = { title: "Forgot your password" };

export default function ForgotPasswordPage() {
  return (
    <Split scene="desk">
      <ForgotForm />
    </Split>
  );
}
