import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // One `npm run build` per run, before any worker starts (see tests/helpers.ts).
    globalSetup: ['tests/global-setup.ts'],
    hookTimeout: 180_000,
  },
});
