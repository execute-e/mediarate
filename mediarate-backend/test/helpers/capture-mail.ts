import { INestApplication } from '@nestjs/common';
import { MailService } from '@/core/modules/mail/mail.service';
import { Mail } from '@/core/modules/mail/types/mail.types';

// * emails are kept in memory instead of being sent
export function captureMail(app: INestApplication) {
  const send = jest
    .spyOn(app.get(MailService), 'send')
    .mockResolvedValue(undefined);

  const sent = () => send.mock.calls.map(([mail]: [Mail]) => mail);

  return {
    send,
    sent,
    // * the token from the link in the last email to this address
    lastToken(to: string) {
      const mail = sent()
        .filter((m) => m.to === to)
        .at(-1);
      const match = mail?.text.match(/token=([\w-]+)/);
      if (!match) throw new Error(`no email with a link was sent to ${to}`);

      return match[1];
    },
  };
}
