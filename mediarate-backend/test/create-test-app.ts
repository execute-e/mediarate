import { Test } from '@nestjs/testing';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from '@/app.module';
import { configureApp } from '@/shared/lib/configure-app';

// * the real app with the same settings as in main.ts
export async function createTestApp() {
  const module = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = module.createNestApplication<NestExpressApplication>({
    logger: false,
  });

  configureApp(app);

  // * 0 = any free port
  await app.listen(0, '127.0.0.1');

  return app;
}
