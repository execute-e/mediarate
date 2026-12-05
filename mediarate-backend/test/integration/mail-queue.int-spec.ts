import { NestExpressApplication } from '@nestjs/platform-express';
import { getQueueToken } from '@nestjs/bullmq';
import { Queue, UnrecoverableError } from 'bullmq';
import { createTestApp } from '@test/helpers/create-test-app';
import { MailService } from '@/core/modules/mail/mail.service';
import { MailSender } from '@/core/modules/mail/mail-sender';
import { MAIL_QUEUE } from '@/core/modules/mail/const/mail-queue.const';

const MAIL = {
  to: 'alice@test.com',
  subject: 'Hello',
  html: '<p>Hi</p>',
  text: 'Hi',
};

// * the worker runs in the background, so wait for what it does
async function waitFor(
  check: () => boolean | Promise<boolean>,
  timeoutMs = 5000,
) {
  const start = Date.now();
  while (!(await check())) {
    if (Date.now() - start > timeoutMs) throw new Error('timed out');
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

describe('mail queue', () => {
  let app: NestExpressApplication;
  let queue: Queue;
  let deliver: jest.SpyInstance;

  beforeAll(async () => {
    app = await createTestApp();
    queue = app.get<Queue>(getQueueToken(MAIL_QUEUE));
  });

  beforeEach(async () => {
    await queue.obliterate({ force: true });
    deliver = jest.spyOn(app.get(MailSender), 'deliver');
  });

  afterEach(() => deliver.mockRestore());

  afterAll(async () => {
    await app.close();
  });

  it('delivers an email in the background', async () => {
    deliver.mockResolvedValue(undefined);

    await app.get(MailService).send(MAIL);

    await waitFor(() => deliver.mock.calls.length === 1);
    expect(deliver).toHaveBeenCalledWith(MAIL);
  });

  it('tries again after a failure', async () => {
    deliver
      .mockRejectedValueOnce(new Error('resend is down'))
      .mockResolvedValue(undefined);

    // * the default pause between tries is 20s, too long for a test
    await queue.add('send', MAIL, { backoff: { type: 'fixed', delay: 10 } });

    await waitFor(() => deliver.mock.calls.length === 2);
  });

  it("doesn't try again after a final failure", async () => {
    deliver.mockRejectedValue(new UnrecoverableError('bad address'));

    const job = await queue.add('send', MAIL, {
      backoff: { type: 'fixed', delay: 10 },
    });

    await waitFor(async () => (await job.getState()) === 'failed');
    expect(deliver).toHaveBeenCalledTimes(1);
  });
});
