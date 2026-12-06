import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { MAIL_JOB_OPTIONS, MAIL_QUEUE } from './const/mail-queue.const';
import { MailProcessor } from './mail.processor';
import { MailSender } from './mail-sender';
import { MailService } from './mail.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: MAIL_QUEUE,
      defaultJobOptions: MAIL_JOB_OPTIONS,
    }),
  ],
  providers: [MailService, MailSender, MailProcessor],
  exports: [MailService],
})
export class MailModule {}
