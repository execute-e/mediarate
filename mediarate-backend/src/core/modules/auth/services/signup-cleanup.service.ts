import { Injectable, Logger } from '@nestjs/common';
import { AuthRepository } from '../auth.repository';

// * accounts whose email was never confirmed hold a username and an email
// * that nobody uses. they are removed once all their links have expired.
// * expired refresh tokens are dropped too: nothing else removes them
// * when a user just stops visiting. runs from AuthCleanupProcessor
@Injectable()
export class SignupCleanupService {
  private readonly logger = new Logger(SignupCleanupService.name);

  public constructor(private readonly authRepository: AuthRepository) {}

  public async cleanUp() {
    const users = await this.authRepository.deleteAbandonedSignups();
    const links = await this.authRepository.deleteExpiredUserTokens();
    const sessions = await this.authRepository.deleteExpiredRefreshTokens();

    if (users.count > 0 || links.count > 0 || sessions.count > 0) {
      this.logger.log(
        `deleted ${users.count} unconfirmed signups, ${links.count} expired links and ${sessions.count} expired refresh tokens`,
      );
    }

    return {
      users: users.count,
      links: links.count,
      refreshTokens: sessions.count,
    };
  }
}
