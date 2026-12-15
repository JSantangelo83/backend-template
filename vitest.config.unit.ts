import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';

export default defineConfig({
  // Resolves the path aliases declared in tsconfig.json, including the ones
  // added by `nest g library`. Requires Vite 8, which ships this option.
  resolve: { tsconfigPaths: true },
  test: {
    name: 'unit',
    globals: true,
    root: './',
    include: ['**/*.unit.spec.ts'],
    env: loadEnv('test', process.cwd(), ''),
  },
});
