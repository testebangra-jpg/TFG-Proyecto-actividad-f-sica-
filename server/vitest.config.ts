import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [swc.vite({ module: { type: 'es6' } })],
  resolve: { alias: { '@': new URL('./src', import.meta.url).pathname } },
  test: {
    coverage: {
      exclude: ['src/**/*.module.ts', 'src/server.ts', 'src/bootstrap.ts', 'src/seed.ts', '**/index.ts', 'src/**/*.dto.ts'],
      include: ['src/**/*'],
      provider: 'v8',
      reporter: ['text', 'lcov'],
      reportsDirectory: 'test/results/coverage',
    },
    environment: 'node',
    globals: true,
    include: ['test/**/*.spec.ts'],
    root: '.',
    setupFiles: ['test/setup.ts'],
  },
});
