import {
  HttpRequestError,
  jsonFetchWrapper,
} from '@/shared/lib/json-fetch-wrapper';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UnrecoverableError } from 'bullmq';
import { Mail } from './types/mail.types';

const RESEND_API_URL = 'https://api.resend.com/emails';

// * a rejected email (wrong address, wrong key) fails the same way on every try.
// * 429 is "too many requests": that one passes after a pause
function isFinal(e: HttpRequestError) {
  return (
    e.status !== undefined &&
    e.status >= 400 &&
    e.status < 500 &&
    e.status !== 429
  );
}

// * talks to resend. only the mail queue uses it: the rest of the app calls MailService
@Injectable()
export class MailSender {
  private readonly logger = new Logger(MailSender.name);
  private readonly apiKey: string | undefined;
  private readonly from: string;

  public constructor(config: ConfigService) {
    this.apiKey = config.get<string>('RESEND_API_KEY') || undefined;
    this.from =
      config.get<string>('MAIL_FROM') ?? 'Mediarate <no-reply@localhost>';

    // * without a key nobody could finish signing up, so fail at startup, not silently
    if (!this.apiKey && process.env.NODE_ENV === 'production') {
      throw new Error('RESEND_API_KEY is required in production');
    }
  }

  public async deliver(mail: Mail) {
    // * dev and tests send nothing: the email goes to the log, links can be opened from there
    if (!this.apiKey) {
      this.logger.log(`email to ${mail.to}: ${mail.subject}\n${mail.text}`);
      return;
    }

    try {
      await jsonFetchWrapper(RESEND_API_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${this.apiKey}` },
        json: { from: this.from, ...mail },
      });
    } catch (e) {
      if (!(e instanceof HttpRequestError)) throw e;

      this.logger.error(`Resend request failed: ${e.message}`, e.body);
      // * tells the queue not to try again
      if (isFinal(e)) throw new UnrecoverableError(e.message);
      throw e;
    }
  }
}
