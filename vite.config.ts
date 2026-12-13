import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { tailorChatPlugin } from "./server/tailor-chat-plugin";

export default defineConfig({
  plugins: [react(), tailwindcss(), tailorChatPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
