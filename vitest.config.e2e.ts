import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    name: 'e2e',
    globals: true,
    root: './',
    include: ['test/e2e/**/*.e2e.spec.ts'],
    env: loadEnv('test', process.cwd(), ''),
    globalSetup: ['./test/setup/global-setup.ts'],
    setupFiles: ['./test/setup/worker.setup.ts'],
    maxWorkers: 4,
  },
});
