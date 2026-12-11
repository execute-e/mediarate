import {
  ForbiddenException,
  HttpStatus,
  UnauthorizedException,
} from '@nestjs/common';
import { AppealStatus, ReportReason } from '@/generated/prisma/enums';

// * "code" is what the frontend checks, "message" is for people

const ACCOUNT_BANNED = 'ACCOUNT_BANNED';
const ACCOUNT_BANNED_MESSAGE = 'This account has been blocked';

export function contentBlockedException(message: string) {
  return new ForbiddenException({
    statusCode: HttpStatus.FORBIDDEN,
    error: 'Forbidden',
    code: 'CONTENT_BLOCKED',
    message,
  });
}

// * someone with the right password (or email link) tries to start a session
export function bannedLoginException(
  reason: ReportReason | null,
  appealStatus: AppealStatus | null,
) {
  return new ForbiddenException({
    statusCode: HttpStatus.FORBIDDEN,
    error: 'Forbidden',
    code: ACCOUNT_BANNED,
    message: ACCOUNT_BANNED_MESSAGE,
    reason,
    appealStatus,
  });
}

// * a token issued before the ban. 401, so the client drops the session
export function bannedSessionException() {
  return new UnauthorizedException({
    statusCode: HttpStatus.UNAUTHORIZED,
    error: 'Unauthorized',
    code: ACCOUNT_BANNED,
    message: ACCOUNT_BANNED_MESSAGE,
  });
}
