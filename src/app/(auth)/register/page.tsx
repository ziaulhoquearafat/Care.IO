import type { Metadata } from "next";
import { Split } from "../split";
import { RegisterForm } from "./form";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <Split scene="talk">
      <RegisterForm />
    </Split>
  );
}
