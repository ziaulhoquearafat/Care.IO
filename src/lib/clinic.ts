/** Sample details from the designs. Put the clinic's real ones here before patients use the site. */
export const clinic = {
  phone: "09600\u00a0555\u00a0555",
  address: "House 12, Road 5, Dhanmondi, Dhaka 1205",
};

/** The week from Saturday, with the hour the doors open. They close at 9 pm every day. */
export const openingDays = [["Saturday", 9], ["Sunday", 9], ["Monday", 9], ["Tuesday", 9], ["Wednesday", 9], ["Thursday", 9], ["Friday", 16]] as const;
export const hoursText = (opens: number) => `${opens === 16 ? "4 pm" : "9 am"} to 9 pm`;

/** Today in Dhaka, and whether the clinic is open this minute. */
export function openState(now = new Date()) {
  const at = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", weekday: "long", hour: "2-digit", hourCycle: "h23" }).formatToParts(now).map((p) => [p.type, p.value]),
  );
  const [day, opens] = openingDays.find(([name]) => name === at.weekday)!;
  return { day, open: Number(at.hour) >= opens && Number(at.hour) < 21 };
}
