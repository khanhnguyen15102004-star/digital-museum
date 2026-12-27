
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],

  server: {
    host: '0.0.0.0',
    port: 5180,
    strictPort: true,

    proxy: {
      '/api/public': {
        target: process.env.CMS_BASE_URL || 'http://localhost:8080',
        changeOrigin: true
      },

      '/api/rag': {
        target: process.env.RAG_BASE_URL || 'http://localhost:8090',
        changeOrigin: true
      }
    }
  }
});
