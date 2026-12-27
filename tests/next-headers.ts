import { world } from "./world";

export const headers = async () => new Headers();
export const cookies = async () => ({
  get: (name: string) => (world.cookies.has(name) ? { name, value: world.cookies.get(name) } : undefined),
  set: (name: string, value: string, options: object = {}) => {
    world.options = options;
    world.cookies.set(name, value);
  },
  delete: (name: string) => world.cookies.delete(name),
});
