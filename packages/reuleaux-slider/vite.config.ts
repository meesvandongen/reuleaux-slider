import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite-plus';
import { playwright } from 'vite-plus/test/browser-playwright';

export default defineConfig({
  pack: {
    entry: ['src/index.ts'],
    tsconfig: 'tsconfig.build.json',
    format: 'esm',
    platform: 'neutral',
    target: 'es2022',
    dts: true,
    sourcemap: true,
    publint: true,
  },
  plugins: [react()],
  // Pre-bundled up front so Vite does not reload a running test.
  optimizeDeps: {
    include: ['react', 'react-dom/client', 'react/jsx-dev-runtime'],
  },
  test: {
    include: ['test/**/*.test.{ts,tsx}'],
    // The component is tested in a real browser, with real layout and pointer events.
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
    },
  },
});
