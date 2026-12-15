import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    name: 'integration',
    globals: true,
    root: './',
    include: [
      'src/**/*.integration.spec.ts',
      'test/integration/**/*.integration.spec.ts',
    ],
    env: loadEnv('test', process.cwd(), ''),
    globalSetup: ['./test/setup/global-setup.ts'],
    setupFiles: ['./test/setup/worker.setup.ts'],
    maxWorkers: 4,
  },
});
