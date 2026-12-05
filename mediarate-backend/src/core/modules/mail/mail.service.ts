import {
  HttpRequestError,
  jsonFetchWrapper,
} from '@/shared/lib/json-fetch-wrapper';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Mail } from './types/mail.types';

const RESEND_API_URL = 'https://api.resend.com/emails';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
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

  public async send(mail: Mail) {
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
      if (e instanceof HttpRequestError) {
        this.logger.error(`Resend request failed: ${e.message}`, e.body);
      }
      throw e;
    }
  }
}
