import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { Queue } from 'bullmq';
import { describeError } from '@/shared/utils/describe-error';
import {
  MEDIA_SYNC_INTERVAL_MS,
  MEDIA_SYNC_JOB_OPTIONS,
  MEDIA_SYNC_QUEUE,
  MEDIA_SYNC_SCHEDULER_ID,
} from './const/media-sync.const';

// * the schedule is kept in redis, so a restart doesn't start a second one.
// * upsert only updates it if the settings above have changed
@Injectable()
export class MediaSyncScheduler implements OnApplicationBootstrap {
  private readonly logger = new Logger(MediaSyncScheduler.name);

  public constructor(
    @InjectQueue(MEDIA_SYNC_QUEUE) private readonly queue: Queue,
  ) {
    // * without a listener bullmq prints the whole stack on every reconnect while redis is down
    this.queue.on('error', (error) =>
      this.logger.warn(`Media sync queue: ${describeError(error)}`),
    );
  }

  // * redis being down mustn't stop the app from starting. the schedule saved
  // * by an earlier start keeps working, a new one is set on the next start
  public async onApplicationBootstrap() {
    try {
      await this.queue.upsertJobScheduler(
        MEDIA_SYNC_SCHEDULER_ID,
        { every: MEDIA_SYNC_INTERVAL_MS },
        { name: 'sync-stale', opts: MEDIA_SYNC_JOB_OPTIONS },
      );
    } catch (e) {
      this.logger.error(
        `Could not schedule the TMDB sync: ${describeError(e as Error)}`,
      );
    }
  }
}
