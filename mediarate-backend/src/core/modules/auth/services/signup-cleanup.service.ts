import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
import { AuthRepository } from '../auth.repository';

const CLEANUP_INTERVAL_MS = 60 * 60 * 1000;
// * a deploy restarts the app and the interval with it, so the first run doesn't wait an hour
const FIRST_RUN_DELAY_MS = 60 * 1000;

// * accounts whose email was never confirmed hold a username and an email
// * that nobody uses. they are removed once all their links have expired
// TODO: move to a bullmq job once redis is added
@Injectable()
export class SignupCleanupService
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(SignupCleanupService.name);
  private timers: NodeJS.Timeout[] = [];

  public constructor(private readonly authRepository: AuthRepository) {}

  public onApplicationBootstrap() {
    const run = () => {
      this.cleanUp().catch((e) =>
        this.logger.error(`Signup cleanup failed: ${String(e)}`),
      );
    };

    // * unref: the timers alone don't keep the process running
    this.timers = [
      setTimeout(run, FIRST_RUN_DELAY_MS).unref(),
      setInterval(run, CLEANUP_INTERVAL_MS).unref(),
    ];
  }

  public onModuleDestroy() {
    this.timers.forEach(clearTimeout);
  }

  public async cleanUp() {
    const users = await this.authRepository.deleteAbandonedSignups();
    const tokens = await this.authRepository.deleteExpiredUserTokens();

    if (users.count > 0 || tokens.count > 0) {
      this.logger.log(
        `deleted ${users.count} unconfirmed signups and ${tokens.count} expired links`,
      );
    }
  }
}
