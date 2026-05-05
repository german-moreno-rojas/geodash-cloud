import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host:   '0.0.0.0', // expone Vite a toda la red del contenedor Docker
    port:    5173,
    watch: {
      usePolling: true, // necesario para hot reload dentro de Docker en algunos OS
    },
  },
  // Optimiza Phaser para que no rompa en el bundle de Vite
  optimizeDeps: {
    include: ['phaser'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          phaser: ['phaser'], // separa Phaser en su propio chunk — reduce tiempo de carga inicial
        },
      },
    },
  },
});