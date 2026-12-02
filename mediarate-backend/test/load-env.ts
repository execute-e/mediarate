import * as dotenv from 'dotenv';
import { join } from 'node:path';

// * override: a DB_URL left in the terminal must not win over the test one
dotenv.config({
  path: join(__dirname, '..', '.env.test'),
  override: true,
  quiet: true,
});
