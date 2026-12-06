import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { describeError } from '@/shared/utils/describe-error';
import { Queue } from 'bullmq';
import { MAIL_QUEUE } from './const/mail-queue.const';
import { Mail } from './types/mail.types';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  public constructor(@InjectQueue(MAIL_QUEUE) private readonly queue: Queue) {
    // * without a listener bullmq prints the whole stack on every reconnect while redis is down
    this.queue.on('error', (error) =>
      this.logger.warn(`Mail queue: ${describeError(error)}`),
    );
  }

  // * the email goes out in the background and is retried if resend fails.
  // * throws only when it can't be queued, i.e. redis is down
  public async send(mail: Mail) {
    await this.queue.add('send', mail);
  }
}
