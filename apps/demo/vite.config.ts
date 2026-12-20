import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Use the library source directly, so the demo needs no prior `vp pack`.
      '@mvd/reuleaux-slider': fileURLToPath(
        new URL('../../packages/reuleaux-slider/src/index.ts', import.meta.url),
      ),
    },
  },
  build: {
    target: 'es2022',
  },
});
