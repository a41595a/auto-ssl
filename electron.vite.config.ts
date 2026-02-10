import { defineConfig } from "vite";
import { resolve } from "path";
import builtinModules from "builtin-modules";

export default defineConfig({
  build: {
    outDir: "dist-electron",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, "electron/main.ts"),
        preload: resolve(__dirname, "electron/preload.js"),
      },
      output: {
        entryFileNames: "[name].js",
        format: "cjs",
      },
      external: ["electron", ...builtinModules],
    },
  },
});
