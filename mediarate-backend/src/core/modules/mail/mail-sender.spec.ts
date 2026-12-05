import { ConfigService } from '@nestjs/config';
import { UnrecoverableError } from 'bullmq';
import { HttpRequestError } from '@/shared/lib/json-fetch-wrapper';
import { MailSender } from './mail-sender';

const MAIL = {
  to: 'alice@test.com',
  subject: 'Hello',
  html: '<p>Hi</p>',
  text: 'Hi',
};

function sender(env: Record<string, string> = { RESEND_API_KEY: 're_test' }) {
  return new MailSender(new ConfigService(env));
}

function resendAnswers(status: number) {
  return jest
    .spyOn(global, 'fetch')
    .mockResolvedValue(new Response('{"message":"nope"}', { status }));
}

describe('MailSender', () => {
  afterEach(() => jest.restoreAllMocks());

  it('sends the email to resend with the sender address', async () => {
    const fetch = resendAnswers(200);

    await sender({ RESEND_API_KEY: 're_test', MAIL_FROM: 'M <a@b.c>' }).deliver(
      MAIL,
    );

    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('https://api.resend.com/emails');
    expect(new Headers(init?.headers).get('Authorization')).toBe(
      'Bearer re_test',
    );
    expect(JSON.parse(init?.body as string)).toEqual({
      from: 'M <a@b.c>',
      ...MAIL,
    });
  });

  it('only logs the email without a key', async () => {
    const fetch = jest.spyOn(global, 'fetch');

    await sender({}).deliver(MAIL);

    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([400, 401, 422])(
    "doesn't let the queue retry an email resend rejected with %i",
    async (status) => {
      resendAnswers(status);

      await expect(sender().deliver(MAIL)).rejects.toBeInstanceOf(
        UnrecoverableError,
      );
    },
  );

  it.each([429, 500, 503])(
    'lets the queue retry after resend answered %i',
    async (status) => {
      resendAnswers(status);

      await expect(sender().deliver(MAIL)).rejects.toBeInstanceOf(
        HttpRequestError,
      );
    },
  );
});
