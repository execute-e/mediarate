import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { describeError } from '@/shared/utils/describe-error';
import { MEDIA_SYNC_QUEUE } from './const/media-sync.const';
import { MediaSyncService } from './services/media-sync.service';

@Processor(MEDIA_SYNC_QUEUE)
export class MediaSyncProcessor extends WorkerHost {
  private readonly logger = new Logger(MediaSyncProcessor.name);

  public constructor(private readonly mediaSyncService: MediaSyncService) {
    super();
  }

  public process() {
    return this.mediaSyncService.syncStale();
  }

  // * without a listener bullmq prints the whole stack on every reconnect while redis is down
  @OnWorkerEvent('error')
  public onError(error: Error) {
    this.logger.warn(`Media sync worker: ${describeError(error)}`);
  }

  // * failures of single media are counted by the service, this is the whole run failing
  @OnWorkerEvent('failed')
  public onFailed(job: Job | undefined, error: Error) {
    this.logger.error(`Media sync job ${job?.id} failed: ${error.message}`);
  }
}
