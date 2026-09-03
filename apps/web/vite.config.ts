import { defineConfig } from "vite";
import { resolve } from "node:path";
import { getAvailablePort } from "@ipod/core";

export default defineConfig(async () => {
  const port = await getAvailablePort(4001);
  return {
    server: { port, host: true },
    build: { target: "es2022" },
    resolve: {
      alias: {
        "@ipod/core": resolve(__dirname, "../../packages/core/src/index.ts"),
      },
    },
  };
});
