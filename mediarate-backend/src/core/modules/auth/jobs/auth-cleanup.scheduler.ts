import { describeError } from '@/shared/utils/describe-error';
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { Queue } from 'bullmq';
import {
  AUTH_CLEANUP_INTERVAL_MS,
  AUTH_CLEANUP_JOB_OPTIONS,
  AUTH_CLEANUP_QUEUE,
  AUTH_CLEANUP_SCHEDULER_ID,
} from '../const/tokens';

// * the schedule is kept in redis, so a restart doesn't start a second one
@Injectable()
export class AuthCleanupScheduler implements OnApplicationBootstrap {
  private readonly logger = new Logger(AuthCleanupScheduler.name);

  public constructor(
    @InjectQueue(AUTH_CLEANUP_QUEUE) private readonly queue: Queue,
  ) {
    this.queue.on('error', (error) =>
      this.logger.warn(`Auth cleanup queue: ${describeError(error)}`),
    );
  }

  // * redis being down mustn't stop the app from starting
  public async onApplicationBootstrap() {
    try {
      await this.queue.upsertJobScheduler(
        AUTH_CLEANUP_SCHEDULER_ID,
        { every: AUTH_CLEANUP_INTERVAL_MS },
        { name: 'delete-stale', opts: AUTH_CLEANUP_JOB_OPTIONS },
      );
    } catch (e) {
      this.logger.error(
        `Could not schedule the auth cleanup: ${describeError(e as Error)}`,
      );
    }
  }
}
