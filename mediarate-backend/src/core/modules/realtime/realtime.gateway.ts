import { UserRole } from '@/generated/prisma/enums';
import {
  OnGatewayConnection,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { DefaultEventsMap, Server, Socket } from 'socket.io';
import { BanService } from '../ban/ban.service';
import { MyJwtService } from '../jwt/my-jwt.service';
import { UserAuthPayload } from '../jwt/types/user-auth-payload';
import {
  ADMINS_ROOM,
  REALTIME_EVENTS,
  SOCKET_PATH,
  userRoom,
} from './realtime.const';

type AuthedSocket = Socket<
  DefaultEventsMap,
  DefaultEventsMap,
  DefaultEventsMap,
  { user: UserAuthPayload }
>;

// * the server only pushes, clients send nothing. logged-in users only,
// * with the access token in the handshake: io(url, { auth: { token } })
@WebSocketGateway({ path: SOCKET_PATH })
export class RealtimeGateway implements OnGatewayInit, OnGatewayConnection {
  private readonly logger = new Logger(RealtimeGateway.name);

  @WebSocketServer() private readonly server: Server;

  public constructor(
    private readonly myJwtService: MyJwtService,
    private readonly banService: BanService,
  ) {}

  public afterInit(server: Server) {
    server.use((socket, next) => {
      this.authenticate(socket as AuthedSocket).then(
        () => next(),
        (e: Error) => next(e),
      );
    });
  }

  public async handleConnection(socket: AuthedSocket) {
    const { userId, role } = socket.data.user;

    await socket.join(userRoom(userId));
    if (role === UserRole.ADMIN) await socket.join(ADMINS_ROOM);

    try {
      // * banned between the handshake and joining the room
      if (await this.banService.isBanned(userId)) socket.disconnect(true);
    } catch (e) {
      this.logger.warn(`Could not check a new connection: ${String(e)}`);
      socket.disconnect(true);
    }
  }

  public emitToUser(userId: string, event: string, payload: unknown) {
    this.server.to(userRoom(userId)).emit(event, payload);
  }

  public emitToAdmins(event: string, payload: unknown) {
    this.server.to(ADMINS_ROOM).emit(event, payload);
  }

  // * tells the open tabs why, then cuts them off
  public disconnectUser(userId: string) {
    this.emitToUser(userId, REALTIME_EVENTS.accountBanned, {});
    this.server.in(userRoom(userId)).disconnectSockets(true);
  }

  // * the error message reaches the client in "connect_error"
  private async authenticate(socket: AuthedSocket) {
    const { token } = socket.handshake.auth as { token?: unknown };

    const payload =
      typeof token === 'string'
        ? await this.myJwtService.verify('access', token)
        : undefined;
    if (!payload) throw new Error('UNAUTHORIZED');

    if (await this.banService.isBanned(payload.userId)) {
      throw new Error('ACCOUNT_BANNED');
    }

    socket.data.user = payload;
  }
}
