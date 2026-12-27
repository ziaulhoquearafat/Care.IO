import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

// OWASP's scrypt settings: slow enough that a stolen database can't be guessed through quickly.
const cost = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    // NFKC: the same letters typed on another keyboard have to give the same bytes.
    scrypt(password.normalize("NFKC"), salt, 32, cost, (error, key) => (error ? reject(error) : resolve(key))),
  );

/** "salt:hash", with a new salt each time, so two people with one password don't look alike. */
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt)).toString("hex")}`;
}

/** With no account it does the same slow work and says no, so the wait doesn't tell who has one. */
export async function checkPassword(password: string, stored: string | undefined) {
  const [salt, hash] = (stored ?? `${"0".repeat(32)}:${"0".repeat(64)}`).split(":").map((part) => Buffer.from(part, "hex"));
  const same = timingSafeEqual(await derive(password, salt), hash);
  return same && !!stored;
}
