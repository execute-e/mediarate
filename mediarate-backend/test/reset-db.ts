import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { assertTestDb } from './assert-test-db';

// * CASCADE also clears the tables that reference these two:
// * reviews and refresh tokens
export async function resetDb(prisma: PrismaService) {
  assertTestDb();
  await prisma.$executeRaw`TRUNCATE "User", "Media" CASCADE`;
}
