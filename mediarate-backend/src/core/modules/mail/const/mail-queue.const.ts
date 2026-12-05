import { JobsOptions } from 'bullmq';

export const MAIL_QUEUE = 'mail';

export const MAIL_JOB_OPTIONS: JobsOptions = {
  // * resend may be down for a while: 5 tries over about 5 minutes (20s, 40s, 80s, 160s)
  attempts: 5,
  backoff: { type: 'exponential', delay: 20 * 1000 },
  removeOnComplete: true,
  // * an email that never went out stays for a look, with the reason
  removeOnFail: { age: 7 * 24 * 60 * 60 },
};
