import { describeError } from '@/shared/utils/describe-error';
import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { REPORT_CLEANUP_QUEUE } from '../const/moderation.const';
import { ReportCleanupService } from './report-cleanup.service';

@Processor(REPORT_CLEANUP_QUEUE)
export class ReportCleanupProcessor extends WorkerHost {
  private readonly logger = new Logger(ReportCleanupProcessor.name);

  public constructor(private readonly cleanup: ReportCleanupService) {
    super();
  }

  public process() {
    return this.cleanup.cleanUp();
  }

  // * without a listener bullmq prints the whole stack on every reconnect while redis is down
  @OnWorkerEvent('error')
  public onError(error: Error) {
    this.logger.warn(`Report cleanup worker: ${describeError(error)}`);
  }

  @OnWorkerEvent('failed')
  public onFailed(job: Job | undefined, error: Error) {
    this.logger.error(`Report cleanup job ${job?.id} failed: ${error.message}`);
  }
}
