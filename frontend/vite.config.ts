import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
// Dev only: proxy API calls to FastAPI so the browser sees one origin (no CORS needed locally).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy: { "/chat": "http://127.0.0.1:8000", "/match": "http://127.0.0.1:8000" } },
});
