import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Does locally what the rewrite in vercel.json does on the live site
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
});
