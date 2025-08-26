import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // Configuración específica para SQL.js
  optimizeDeps: {
    exclude: ['sql.js'],
    include: []
  },
  worker: {
    format: 'es'
  },
  // Configuración para archivos WASM y SQL.js
  assetsInclude: ['**/*.wasm'],
  define: {
    global: 'globalThis',
  }
}));
