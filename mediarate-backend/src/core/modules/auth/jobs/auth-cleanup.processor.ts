import { describeError } from '@/shared/utils/describe-error';
import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { AUTH_CLEANUP_QUEUE } from '../const/tokens';
import { SignupCleanupService } from '../services/signup-cleanup.service';

@Processor(AUTH_CLEANUP_QUEUE)
export class AuthCleanupProcessor extends WorkerHost {
  private readonly logger = new Logger(AuthCleanupProcessor.name);

  public constructor(private readonly cleanup: SignupCleanupService) {
    super();
  }

  public process() {
    return this.cleanup.cleanUp();
  }

  // * without a listener bullmq prints the whole stack on every reconnect while redis is down
  @OnWorkerEvent('error')
  public onError(error: Error) {
    this.logger.warn(`Auth cleanup worker: ${describeError(error)}`);
  }

  @OnWorkerEvent('failed')
  public onFailed(job: Job | undefined, error: Error) {
    this.logger.error(`Auth cleanup job ${job?.id} failed: ${error.message}`);
  }
}
