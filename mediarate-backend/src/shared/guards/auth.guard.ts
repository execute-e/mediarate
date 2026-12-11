import { BanService } from '@/core/modules/ban/ban.service';
import { MyJwtService } from '@/core/modules/jwt/my-jwt.service';
import { bannedSessionException } from '@/shared/exceptions/moderation.exceptions';
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  public constructor(
    private readonly myJwtService: MyJwtService,
    private readonly banService: BanService,
  ) {}

  public async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<Request>();

    const token = this.extractAccessToken(req);
    if (!token) {
      throw new UnauthorizedException('Unauthorized');
    }

    const payload = await this.myJwtService.verify('access', token);
    if (!payload) {
      throw new UnauthorizedException('Invalid token');
    }

    // * the token stays valid for 15 minutes, a ban must work right away
    if (await this.banService.isBanned(payload.userId)) {
      throw bannedSessionException();
    }

    req.user = payload;
    return true;
  }

  private extractAccessToken(req: Request) {
    const header = req.headers.authorization;
    if (!header) {
      return undefined;
    }

    const [type, token] = header.split(' ');
    return type === 'Bearer' ? token : undefined;
  }
}
