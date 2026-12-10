import { ExecutionContext, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { AuthGuard } from './auth.guard';

// * for routes that guests may open but that show more to a logged-in user.
// * a bad token is still a 401, so the client refreshes it instead of
// * silently being treated as a guest
@Injectable()
export class OptionalAuthGuard extends AuthGuard {
  public async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<Request>();
    if (!req.headers.authorization) return true;

    return super.canActivate(context);
  }
}
