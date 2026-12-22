import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  /* относительный base — сайт работает и на user.github.io/repo/ */
  base: "./",
  build: { outDir: "dist" },
});
