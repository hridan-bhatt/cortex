import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: true,
    proxy: {
      '/adapters': { target: 'http://localhost:8080', changeOrigin: true },
      '/ingest': { target: 'http://localhost:8080', changeOrigin: true },
      '/graph': { target: 'http://localhost:8080', changeOrigin: true },
      '/rules': { target: 'http://localhost:8080', changeOrigin: true },
      '/reason': { target: 'http://localhost:8080', changeOrigin: true },
      '/traverse': { target: 'http://localhost:8080', changeOrigin: true },
      '/analysis': { target: 'http://localhost:8080', changeOrigin: true },
      '/entity': { target: 'http://localhost:8080', changeOrigin: true },
      '/dependencies': { target: 'http://localhost:8080', changeOrigin: true },
      '/evidence': { target: 'http://localhost:8080', changeOrigin: true },
      '/status': { target: 'http://localhost:8080', changeOrigin: true },
      '/api': { target: 'http://localhost:8080', changeOrigin: true },
      '/ws': { target: 'ws://localhost:8080', ws: true, changeOrigin: true },
    },
  },
  build: {
    target: 'esnext',
    minify: false,
  },
});
