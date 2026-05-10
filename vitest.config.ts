import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: false,
    environment: 'node',
    include: [
      'src/__tests__/unit/**/*.test.ts',
      'src/__tests__/http/**/*.test.ts',
    ],
    coverage: {
      provider: 'v8',
      include: ['src/application/**', 'src/infrastructure/**', 'src/presentation/**'],
      exclude: ['src/__tests__/**'],
    },
  },
});
