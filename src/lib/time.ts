/** Clinic weeks start on Saturday. 0 is Sunday, as in Date. */
export const week = [6, 0, 1, 2, 3, 4, 5];
export const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Minutes after midnight, as "4:30 pm". */
export const clockTime = (t: number) => `${Math.floor(t / 60) % 12 || 12}:${String(t % 60).padStart(2, "0")} ${t < 720 ? "am" : "pm"}`;

/** Every start or end a sitting can have: each twenty minutes, 9 am to 9 pm. */
export const times = Array.from({ length: (21 - 9) * 3 + 1 }, (_, i) => 540 + i * 20);

const dhaka = { timeZone: "Asia/Dhaka" } as const;

/** "Monday 4 January, 4:00 pm" */
export const meetingTime = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", { ...dhaka, weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", hour12: true }).format(date);

/** Today in Dhaka as "2026-12-26". */
export const todayKey = () => new Intl.DateTimeFormat("en-CA", dhaka).format(new Date());


const utc = (options: Intl.DateTimeFormatOptions) => (key: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }).format(new Date(key));
export const dayLabel = (key: string) => utc({ weekday: "long", day: "numeric", month: "long" })(key);
export const shortDay = utc({ weekday: "short" });
export const dayOfMonth = utc({ day: "numeric" });
export const longDay = utc({ weekday: "long" });

export const taka = (n: number) => `Tk ${n.toLocaleString("en-US")}`;
