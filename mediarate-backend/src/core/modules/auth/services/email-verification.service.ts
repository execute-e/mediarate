import { UserTokenPurpose } from '@/generated/prisma/enums';
import { generateToken, hashToken } from '@/shared/utils/hash-token';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailService } from '../../mail/mail.service';
import { verifyEmailTemplate } from '../../mail/templates/verify-email.template';
import { UserService } from '../../user/user.service';
import { AuthRepository } from '../auth.repository';
import {
  EMAIL_VERIFICATION_RESEND_COOLDOWN_MS,
  EMAIL_VERIFICATION_TTL_MS,
} from '../const/tokens';

interface Recipient {
  id: string;
  email: string;
  displayName: string;
}

@Injectable()
export class EmailVerificationService {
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

  // * older links keep working until one of them is used
  public async sendLink(user: Recipient) {
    const token = generateToken();

    await this.authRepository.createUserToken(
      user.id,
      UserTokenPurpose.VERIFY_EMAIL,
      hashToken(token),
      new Date(Date.now() + EMAIL_VERIFICATION_TTL_MS),
    );

    const link = `${this.siteUrl}/auth/verify?${new URLSearchParams({ token })}`;

    await this.mailService.send({
      to: user.email,
      ...verifyEmailTemplate({
        displayName: user.displayName,
        link,
        validForHours: EMAIL_VERIFICATION_TTL_MS / (60 * 60 * 1000),
      }),
    });
  }

  // * says nothing back: whether the user exists, is already verified or
  // * asked too often, the answer is the same
  public async resend(username: string) {
    const user = await this.userService.findOneByUsername(username);
    if (!user || user.emailVerifiedAt) return;

    const latest = await this.authRepository.findLatestUserToken(
      user.id,
      UserTokenPurpose.VERIFY_EMAIL,
    );
    const sentRecently =
      latest &&
      Date.now() - latest.createdAt.getTime() <
        EMAIL_VERIFICATION_RESEND_COOLDOWN_MS;
    if (sentRecently) return;

    await this.sendLink(user);
  }

  // * the verified user, or null when the link is wrong, already used or expired
  public async verify(token: string) {
    const userId = await this.authRepository.consumeUserToken(
      hashToken(token),
      UserTokenPurpose.VERIFY_EMAIL,
    );
    if (!userId) return null;

    return this.userService.markEmailVerified(userId);
  }
}
