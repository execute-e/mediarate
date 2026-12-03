import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './shared/lib/configure-app';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { UPLOADS_ROOT } from './core/modules/storage/const/storage.const';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const PORT = process.env.PORT ?? 3000;

  configureApp(app);

  // the app runs behind a reverse proxy on a private network: without this
  // req.ip is the proxy's ip and all visitors share one rate limit
  app.set('trust proxy', 'uniquelocal');

  // on docker stop: finish the requests and close the db connections
  app.enableShutdownHooks();

  app.useStaticAssets(join(UPLOADS_ROOT, '..', 'uploads'), {
    prefix: '/uploads',
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Mediarate API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document, {
    useGlobalPrefix: true,
  });

  await app.listen(PORT);
}

void bootstrap();
