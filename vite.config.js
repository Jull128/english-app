import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  /* относительный base — сайт работает и на user.github.io/repo/ */
  base: "./",
  build: { outDir: "dist" },
});
