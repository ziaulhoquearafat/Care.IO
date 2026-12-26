import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email("Enter an email like name@example.com."));
const newPassword = z
  .string()
  .min(10, "Use at least 10 characters.")
  .max(128, "That’s too long. Use 128 characters or fewer.");
const name = (missing: string) => z.string().trim().min(1, missing).max(80, "Use 80 characters or fewer.");

export const signInForm = z.object({ email, password: z.string().min(1, "Enter your password.").max(128, "That’s too long.") });

const phone = z
  .string()
  .transform((v) => v.replace(/\D/g, "").replace(/^88(?=01)/, ""))
  .pipe(z.string().regex(/^01\d{9}$/, "Enter 11 digits, starting with 01."));

export const registerForm = z.object({
  name: name("Enter your name."),
  phone,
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

const whole = (min: number, max: number, message: string) =>
  z.string().trim().regex(/^\d+$/, message).transform(Number).pipe(z.number().min(min, message).max(max, message));
const fee = whole(100, 10000, "Enter an amount from 100 to 10000.");
const objectId = (message: string) => z.string().regex(/^[a-f\d]{24}$/, message);

export const applyForm = z.object({
  name: name("Enter your full name."),
  phone,
  gender: z.enum(["woman", "man"], "Choose one."),
  bmdcNo: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z][- ]?\d{3,6}$/, "Enter one letter and the digits, like A-12345.")
    .transform((v) => v.replace(/^([A-Z])[- ]?/, "$1-")),
  specialtyId: objectId("Choose the closest one."),
  degrees: z.string().trim().min(1, "Enter your degrees, MBBS first.").max(120, "Use 120 characters or fewer."),
  years: whole(0, 60, "Enter a number from 0 to 60."),
  fee,
  sitDays: z.array(z.coerce.number().int().min(0).max(6)).min(1, "Choose at least one day.").max(7),
  agree: z.literal("on", "Tick this so we’re allowed to check."),
});

export const declineReasons = ["BMDC number doesn’t match", "A certificate can’t be read", "No room for this specialty now"] as const;
export const declineForm = z.object({
  id: objectId("Reload the page."),
  reason: z.enum(declineReasons, "Choose a reason."),
  note: z.string().trim().max(500, "Use 500 characters or fewer."),
});

export const specialtyForm = z.object({
  id: z.union([z.literal(""), objectId("Reload the page.")]),
  name: z.string().trim().min(1, "Enter a name.").max(40, "Use 40 characters or fewer."),
  say: z.string().trim().min(1, "Write what people come for.").max(60, "Use 60 characters or fewer."),
});

export const profileForm = z.object({ bio: z.string().trim().max(300, "Use 300 characters or fewer."), fee });

export const timeOffForm = z
  .object({ from: z.iso.date("Pick the first day."), to: z.iso.date("Pick the last day.") })
  .refine((f) => f.to >= f.from, { path: ["to"], message: "This is before the first day." });

/** What a form gets back. `values` refills the boxes, passwords never included. */
export type FormState = {
  errors?: Record<string, string>;
  values?: Record<string, string>;
  problem?: { title: string; text: string };
  /** The email a link went to, or whatever says the form is finished. */
  done?: string;
};

/** `lists` names the boxes that can be ticked more than once. */
export function readForm<T>(schema: z.ZodType<T>, form: FormData, lists: string[] = []): { data: T } | { state: FormState } {
  const raw: Record<string, unknown> = Object.fromEntries([...form].filter((entry): entry is [string, string] => typeof entry[1] === "string"));
  for (const key of lists) raw[key] = form.getAll(key);
  const result = schema.safeParse(raw);
  if (result.success) return { data: result.data };
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) errors[String(issue.path[0])] ??= issue.message;
  return { state: { errors, values: refill(form) } };
}

const secret = ["password", "again", "token", "current"];

export function refill(form: FormData) {
  const values: Record<string, string> = {};
  // Boxes ticked more than once come back comma separated.
  for (const [key, value] of form) if (typeof value === "string" && !secret.includes(key) && !key.startsWith("$")) values[key] = key in values ? `${values[key]},${value}` : value;
  return values;
}

const age = whole(0, 120, "Enter an age from 0 to 120. Use 0 for a baby.");
const optionalPhone = z.union([z.string().trim().length(0), phone]);
const slot = {
  day: z.iso.date("Pick a day."),
  minute: whole(0, 1439, "Pick a time."),
};

export const bookForm = z
  .object({
    ...slot,
    who: z.union([z.literal("me"), z.literal("new"), objectId("Choose a person.")], "Choose a person."),
    name: z.string().trim().max(80, "Use 80 characters or fewer."),
    age: z.string().trim(),
    relation: z.string().trim().max(30, "Use 30 characters or fewer."),
    phone: optionalPhone,
    why: z.string().trim().max(500, "Use 500 characters or fewer."),
    pay: z.enum(["desk", "sslcommerz", "stripe"], "Choose how to pay.").default("desk"),
  })
  .superRefine((f, ctx) => {
    if (f.who !== "new") return;
    if (!f.name) ctx.addIssue({ code: "custom", path: ["name"], message: "Enter the name so the desk knows who to call." });
    if (!age.safeParse(f.age).success) ctx.addIssue({ code: "custom", path: ["age"], message: "Enter an age from 0 to 120. Use 0 for a baby." });
  });

export const memberForm = z.object({
  id: z.union([z.literal(""), objectId("Reload the page.")]),
  name: name("Enter their name."),
  relation: z.string().trim().min(1, "Say who they are to you.").max(30, "Use 30 characters or fewer."),
  age,
  phone: optionalPhone,
});

export const deskForm = z.object({
  ...slot,
  doctor: z.string().min(1, "Choose a doctor."),
  name: name("Enter the patient’s name."),
  phone,
  age,
  payNow: z.enum(["cash", "card", "later"], "Choose how they pay."),
  here: z.literal("on").optional(),
});

export const moveForm = z.object(slot);

export const doses = ["0", "½", "1", "1½", "2", "3"] as const;
export const foods = { after: "after food", before: "before food", any: "with or without food" } as const;
const line = (max: number) => z.string().trim().max(max, `Use ${max} characters or fewer.`);

export const rxForm = z
  .object({
    found: line(1000),
    meds: z
      .array(
        z.object({
          name: line(100).min(1, "Name the medicine, or remove the empty line."),
          morning: z.enum(doses),
          noon: z.enum(doses),
          night: z.enum(doses),
          food: z.enum(["after", "before", "any"]),
          days: z.coerce.number("Say for how many days.").int("Use whole days.").min(1, "Say for how many days.").max(365, "Use 365 days or fewer."),
        }),
      )
      .max(20, "Use 20 medicines or fewer."),
    tests: line(500),
    advice: line(1000),
    back: line(100),
  })
  .refine((r) => r.found || r.meds.length || r.advice, "Write what you found, a medicine or some advice first.")
  .refine((r) => r.meds.every((m) => [m.morning, m.noon, m.night].some((d) => d !== "0")), "One medicine has no dose. Set morning, noon or night.");

export type Rx = z.infer<typeof rxForm>;

export const reviewForm = z.object({
  stars: z.coerce.number().int().min(1).max(5),
  text: z.string().trim().max(500).default(""),
});

export const detailsForm = registerForm.pick({ name: true, phone: true });
export const passwordForm = z
  .object({ current: z.string().min(1, "Enter your password.").max(128, "That’s too long."), password: newPassword, again: z.string() })
  .refine((f) => f.password === f.again, { path: ["again"], message: "The two passwords aren’t the same." });
