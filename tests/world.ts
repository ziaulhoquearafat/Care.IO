/** One pretend browser and mailbox, shared by the stand-ins and the tests. */
export const world = {
  cookies: new Map<string, string>(),
  /** How the last cookie was set. */
  options: {} as object,
  limits: new Map<string, number>(),
  mail: [] as { to: string; subject: string; link: string }[],
};
