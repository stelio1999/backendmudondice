// CAMINHO: frontend/vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),   // <-- Plugin do Tailwind v4
  ],

  resolve: {
    alias: {
      // Força o html2pdf.js a usar o html2canvas-pro
      'html2canvas': 'html2canvas-pro',
    },
  },
});