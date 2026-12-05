import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { MAIL_QUEUE } from './const/mail-queue.const';
import { MailSender } from './mail-sender';
import { Mail } from './types/mail.types';
import { describeError } from '@/shared/utils/describe-error';

@Processor(MAIL_QUEUE)
export class MailProcessor extends WorkerHost {
  private readonly logger = new Logger(MailProcessor.name);

  public constructor(private readonly sender: MailSender) {
    super();
  }

  public async process(job: Job<Mail>) {
    await this.sender.deliver(job.data);
  }

  // * without a listener bullmq prints the whole stack on every reconnect while redis is down
  @OnWorkerEvent('error')
  public onError(error: Error) {
    this.logger.warn(`Mail worker: ${describeError(error)}`);
  }

  // * runs after every failed try. no address in the log, the job id is enough to find it
  @OnWorkerEvent('failed')
  public onFailed(job: Job<Mail> | undefined, error: Error) {
    if (!job) return;

    const tries = `${job.attemptsMade}/${job.opts.attempts ?? 1}`;
    const willRetry =
      job.attemptsMade < (job.opts.attempts ?? 1) &&
      error.name !== 'UnrecoverableError';

    this.logger.error(
      `Email job ${job.id} "${job.data.subject}" failed (try ${tries}), ${
        willRetry ? 'will try again' : 'gave up'
      }: ${error.message}`,
    );
  }
}
