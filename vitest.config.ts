import { config } from 'dotenv';
import { defineConfig } from 'vitest/config';

// Tests run against a dedicated database from .env.test, never the one in .env.
// Setting it on process.env first means the later `dotenv/config` imports won't override it.
const testEnv = config({ path: '.env.test', quiet: true }).parsed;
if (!testEnv?.DATABASE_URL) {
  throw new Error('DATABASE_URL is missing from .env.test (see docs/testing.md)');
}
// Tests migrate and wipe this database, so refuse anything not clearly a test database.
const dbName = new URL(testEnv.DATABASE_URL).pathname.slice(1);
if (!dbName.endsWith('_test')) {
  throw new Error(
    `Refusing to run tests against database "${dbName}": its name must end with "_test"`,
  );
}
process.env.DATABASE_URL = testEnv.DATABASE_URL;

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    globalSetup: ['test/globalSetup.ts'],
    setupFiles: ['test/setup.ts'],
    // All test files share one database, so run them one at a time.
    fileParallelism: false,
  },
});
