import { world } from "./world";

export const headers = async () =>
  new Headers({ cookie: [...world.cookies].map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("; ") });
export const cookies = async () => ({
  get: (name: string) => (world.cookies.has(name) ? { name, value: world.cookies.get(name) } : undefined),
  set: (name: string, value: string, options?: { maxAge?: number }) =>
    options?.maxAge === 0 ? world.cookies.delete(name) : world.cookies.set(name, value),
});
