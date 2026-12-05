import { UserTokenPurpose } from '@/generated/prisma/enums';
import { User } from '@/generated/prisma/client';
import { generateToken, hashToken } from '@/shared/utils/token';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { MailService } from '../../mail/mail.service';
import { resetPasswordTemplate } from '../../mail/templates/reset-password.template';
import { UserService } from '../../user/user.service';
import { AuthRepository } from '../auth.repository';
import { PASSWORD_CRYPT_SALT } from '../const/passwd';
import {
  EMAIL_RESEND_COOLDOWN_MS,
  PASSWORD_RESET_TTL_MS,
} from '../const/tokens';

@Injectable()
export class PasswordResetService {
  private readonly logger = new Logger(PasswordResetService.name);
  private readonly siteUrl: string;

  public constructor(
    private readonly authRepository: AuthRepository,
    private readonly userService: UserService,
    private readonly mailService: MailService,
    config: ConfigService,
  ) {
    // * the link leads to the frontend, it sends the token to the backend
    this.siteUrl = config.getOrThrow<string>('SITE_URL');
  }

  // * says nothing back: whether the email is unknown, unconfirmed, asked too
  // * often or the email failed to send, the answer is the same
  public async requestLink(email: string) {
    const user = await this.userService.findOneByEmail(email);
    // * an unconfirmed signup has no password worth resetting, it confirms its email first
    if (!user || !user.emailVerifiedAt) return;

    const latest = await this.authRepository.findLatestUserToken(
      user.id,
      UserTokenPurpose.RESET_PASSWORD,
    );
    const sentRecently =
      latest &&
      Date.now() - latest.createdAt.getTime() < EMAIL_RESEND_COOLDOWN_MS;
    if (sentRecently) return;

    const token = generateToken();
    const { id: tokenId } = await this.authRepository.createUserToken(
      user.id,
      UserTokenPurpose.RESET_PASSWORD,
      hashToken(token),
      new Date(Date.now() + PASSWORD_RESET_TTL_MS),
    );

    try {
      await this.mailService.send({
        to: user.email,
        ...resetPasswordTemplate({
          displayName: user.displayName,
          username: user.username,
          link: `${this.siteUrl}/auth/reset-password?${new URLSearchParams({ token })}`,
          validForMs: PASSWORD_RESET_TTL_MS,
        }),
      });
    } catch (e) {
      // * an error would tell that the email is registered. the link nobody got
      // * is removed, so asking again works right away instead of after the cooldown
      this.logger.error(
        `Failed to send the password reset email: ${String(e)}`,
      );
      await this.authRepository.deleteUserToken(tokenId);
    }
  }

  // * the user with the new password, or null when the link is wrong, already used or expired.
  // * every session of the user ends: whoever knew the old password is logged out
  public async reset(token: string, password: string): Promise<User | null> {
    // * hashed first: bcrypt is slow, and the link should be used up right before the update
    const passwordHash = await bcrypt.hash(password, PASSWORD_CRYPT_SALT);

    const userId = await this.authRepository.consumeUserToken(
      hashToken(token),
      UserTokenPurpose.RESET_PASSWORD,
    );
    if (!userId) return null;

    const user = await this.userService.updatePassword(userId, passwordHash);
    await this.authRepository.deleteUserRefreshTokens(userId);

    return user;
  }
}
