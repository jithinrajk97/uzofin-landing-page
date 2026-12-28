import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: (source, file) =>
          file.replace(/\\/g, '/').includes('/styles/')
            ? source
            : `@use "@styles/tools" as *;\n${source}`,
      },
    },
  },
  resolve: {
    alias: { '@': '/src', '@styles': new URL('./src/styles', import.meta.url).pathname },
  },
});
