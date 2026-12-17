import { defineConfig } from 'vitest/config';

const TEST_TIMEOUT_MS = 15_000;
const MAX_WORKERS = 2;

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: 'jsdom',
    isolate: false,
    testTimeout: TEST_TIMEOUT_MS,
    maxWorkers: MAX_WORKERS,
    setupFiles: ['tests/support/setup.ts'],
    include: ['**/*.test.{ts,tsx}'],
    exclude: ['node_modules/**', '.next/**', 'tests/e2e/**'],
  },
});
