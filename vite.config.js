import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@src": "/src",
      "@components": "/src/components",
      "@hooks": "/src/hooks",
      "@utilities": "/src/utilities",
      "@services": "/src/services",
      "@pages": "/src/pages",
      "@assets": "/src/assets",
    },
  },
});
