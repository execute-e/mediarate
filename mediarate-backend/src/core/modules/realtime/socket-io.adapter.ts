import { INestApplicationContext } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { ServerOptions } from 'socket.io';

// * the gateway decorator can't read the config, so CORS is set here
export class SocketIoAdapter extends IoAdapter {
  public constructor(
    app: INestApplicationContext,
    private readonly origin: string,
  ) {
    super(app);
  }

  public createIOServer(port: number, options?: ServerOptions) {
    return super.createIOServer(port, {
      ...options,
      cors: { origin: this.origin, credentials: true },
    }) as unknown;
  }
}
