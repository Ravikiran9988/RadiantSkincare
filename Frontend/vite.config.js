import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'charts-vendor': ['chart.js', 'react-chartjs-2'],
          'skincare-catalog': ['./src/data/products.js', './src/data/skincareRecommender.js'],
        },
      },
    },
  },
});
