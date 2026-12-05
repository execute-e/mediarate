import { execSync } from 'node:child_process';
import { join } from 'node:path';
import './load-env';
import { assertTestDb } from './helpers/assert-test-db';

// * runs once before all the test files
export default function globalSetup() {
  assertTestDb();

  // * the same migrations as in production, triggers included
  execSync('pnpm prisma migrate deploy', {
    cwd: join(__dirname, '..'),
    stdio: 'pipe',
  });
}
