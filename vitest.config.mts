import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const file = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: "@", replacement: file("./src") },
      // Only Next.js knows this one; it stops server code from reaching the browser.
      { find: "server-only", replacement: file("./tests/empty.ts") },
      // The login library imports it with .js, our code without.
      { find: /^next\/headers(\.js)?$/, replacement: file("./tests/next-headers.ts") },
    ],
  },
  test: { include: ["tests/**/*.test.ts"], setupFiles: ["tests/setup.ts"], server: { deps: { inline: [/better-auth/] } } },
});
