import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Mail } from './types/mail.types';

const RESEND_API_URL = 'https://api.resend.com/emails';
const SEND_TIMEOUT_MS = 10 * 1000;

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

    const res = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: this.from, ...mail }),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });

    if (!res.ok) {
      throw new Error(`Resend responded ${res.status}: ${await res.text()}`);
    }
  }
}
