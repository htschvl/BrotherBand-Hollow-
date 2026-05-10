import { defineConfig } from 'vitest/config';

// Integration tests require a MongoDB binary compatible with the host OpenSSL.
// On Fedora/RHEL with OpenSSL 3, set MONGOMS_SYSTEM_BINARY=/usr/bin/mongod
// or install the compat-openssl11 package before running `yarn test:integration`.
export default defineConfig({
  test: {
    globals: false,
    environment: 'node',
    include: ['src/__tests__/integration/**/*.test.ts'],
    testTimeout: 30000,
  },
});
