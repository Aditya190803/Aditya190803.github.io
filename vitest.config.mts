import { fileURLToPath } from "node:url";
// oxlint-disable-next-line vite-plus/prefer-vite-plus-imports -- vite-plus is not a dependency of this repo
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});
