import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "/guitar-tuner/",
  build: {
    target: "es2022",
    sourcemap: false,
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
