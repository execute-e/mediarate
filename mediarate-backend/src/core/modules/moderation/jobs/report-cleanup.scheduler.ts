import { describeError } from '@/shared/utils/describe-error';
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { Queue } from 'bullmq';
import {
  REPORT_CLEANUP_INTERVAL_MS,
  REPORT_CLEANUP_JOB_OPTIONS,
  REPORT_CLEANUP_QUEUE,
  REPORT_CLEANUP_SCHEDULER_ID,
} from '../const/moderation.const';

// * the schedule is kept in redis, so a restart doesn't start a second one
@Injectable()
export class ReportCleanupScheduler implements OnApplicationBootstrap {
  private readonly logger = new Logger(ReportCleanupScheduler.name);

  public constructor(
    @InjectQueue(REPORT_CLEANUP_QUEUE) private readonly queue: Queue,
  ) {
    this.queue.on('error', (error) =>
      this.logger.warn(`Report cleanup queue: ${describeError(error)}`),
    );
  }

  // * redis being down mustn't stop the app from starting
  public async onApplicationBootstrap() {
    try {
      await this.queue.upsertJobScheduler(
        REPORT_CLEANUP_SCHEDULER_ID,
        { every: REPORT_CLEANUP_INTERVAL_MS },
        { name: 'delete-resolved', opts: REPORT_CLEANUP_JOB_OPTIONS },
      );
    } catch (e) {
      this.logger.error(
        `Could not schedule the report cleanup: ${describeError(e as Error)}`,
      );
    }
  }
}
