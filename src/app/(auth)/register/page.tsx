import type { Metadata } from "next";
import { Split } from "../split";
import { RegisterForm } from "./form";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const { next } = await searchParams;
  return (
    <Split scene="talk">
      <RegisterForm next={typeof next === "string" ? next : null} />
    </Split>
  );
}
