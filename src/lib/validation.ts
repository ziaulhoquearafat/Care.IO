import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email("Enter an email like name@example.com."));
const newPassword = z
  .string()
  .min(10, "Use at least 10 characters.")
  .max(128, "That’s too long. Use 128 characters or fewer.");
const name = (missing: string) => z.string().trim().min(1, missing).max(80, "Use 80 characters or fewer.");

export const signInForm = z.object({ email, password: z.string().min(1, "Enter your password.").max(128, "That’s too long.") });

export const registerForm = z.object({
  name: name("Enter your name."),
  phone: z
    .string()
    .transform((v) => v.replace(/\D/g, "").replace(/^88(?=01)/, ""))
    .pipe(z.string().regex(/^01\d{9}$/, "Enter 11 digits, starting with 01.")),
  email,
  password: newPassword,
  agree: z.literal("on", "Tick this to go on."),
});

export const emailForm = z.object({ email });

export const resetForm = z
  .object({ token: z.string(), password: newPassword, again: z.string() })
  .refine((f) => f.password === f.again, { path: ["again"], message: "The two passwords aren’t the same." });

/** Patients register and doctors apply, so only these two are invited. */
export const inviteForm = z.object({ name: name("Enter their name."), email, role: z.enum(["desk", "admin"], "Pick a role.") });

/** What a form gets back. `values` refills the boxes, passwords never included. */
export type FormState = {
  errors?: Record<string, string>;
  values?: Record<string, string>;
  problem?: { title: string; text: string };
  /** The email a link went to, or whatever says the form is finished. */
  done?: string;
};

export function readForm<T>(schema: z.ZodType<T>, form: FormData): { data: T } | { state: FormState } {
  const raw = Object.fromEntries([...form].filter((entry): entry is [string, string] => typeof entry[1] === "string"));
  const result = schema.safeParse(raw);
  if (result.success) return { data: result.data };
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) errors[String(issue.path[0])] ??= issue.message;
  return { state: { errors, values: refill(form) } };
}

export function refill(form: FormData) {
  return Object.fromEntries(
    ["name", "phone", "email", "agree", "role"].flatMap((key) => {
      const value = form.get(key);
      return typeof value === "string" ? [[key, value]] : [];
    }),
  );
}
