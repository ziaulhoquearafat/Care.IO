/** One pretend browser, database and mailbox, shared by the stand-ins and the tests. */
export const world = {
  cookies: new Map<string, string>(),
  db: { user: [], session: [], account: [], verification: [] } as Record<string, Record<string, unknown>[]>,
  limits: new Map<string, number>(),
  mail: [] as { to: string; subject: string; link: string }[],
};
