import {
  INestApplication,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import { SocketIoAdapter } from '@/core/modules/realtime/socket-io.adapter';

// * everything that changes how requests are handled,
// * shared by main.ts and the integration tests
export function configureApp(app: INestApplication) {
  const config = app.get(ConfigService);

  app.use(cookieParser());

  // Auto-transform payloads into DTO instances
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  // CORS
  app.enableCors({
    origin: config.getOrThrow<string>('ALLOWED_ORIGIN'),
    // allows to provide cookies and authorization headers in requests
    credentials: true,
  });

  // websockets, same CORS as above
  app.useWebSocketAdapter(
    new SocketIoAdapter(app, config.getOrThrow<string>('ALLOWED_ORIGIN')),
  );

  app.setGlobalPrefix('api');

  app.enableVersioning({
    type: VersioningType.URI,
    prefix: 'v',
    defaultVersion: '1',
  });
}
