import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  build: {
    target: "es2022",
    cssMinify: true,
    reportCompressedSize: true,
    rollupOptions: {
      output: {
        // Split the React runtime into its own long-cacheable chunk so app
        // updates don't force browsers to re-download the vendor code.
        manualChunks: {
          react: ["react", "react-dom"],
        },
      },
    },
  },
});
