import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'html'],
      include: [
        'src/App.tsx',
        'src/lib/**/*.ts',
        'src/components/**/*.{ts,tsx}',
        'server/runner.ts',
        'server/store.ts',
      ],
      exclude: [
        'src/main.tsx',
        'src/test/**',
        'src/shared/**',
        'src/data/**',
        '**/*.d.ts',
      ],
      thresholds: {
        lines: 90,
        functions: 90,
        statements: 90,
      },
    },
  },
});
