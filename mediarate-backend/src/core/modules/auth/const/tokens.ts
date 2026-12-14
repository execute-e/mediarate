import { JobsOptions } from 'bullmq';

export const ACCESS_TOKEN_EXPIRES_AT = 15 * 60 * 1000;
export const REFRESH_TOKEN_EXPIRES_AT = 30 * 24 * 60 * 60 * 1000;

// * a just-rotated refresh token still works for a few seconds, so parallel
// * requests (page + prefetches, several tabs) that all carry the old token
// * each get a new pair instead of a 401 that would log the user out
export const REFRESH_TOKEN_REUSE_GRACE_MS = 10 * 1000;

// * how long the link from the confirmation email works. an account whose
// * links have all expired is deleted, see SignupCleanupService
export const EMAIL_VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;

// * how long the link from the password reset email works
export const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;

// * a new email of each kind at most once a minute per account, so the forms can't flood a mailbox
export const EMAIL_RESEND_COOLDOWN_MS = 60 * 1000;

export const AUTH_CLEANUP_QUEUE = 'auth-cleanup';
export const AUTH_CLEANUP_SCHEDULER_ID = 'delete-stale-auth-data';
export const AUTH_CLEANUP_INTERVAL_MS = 60 * 60 * 1000;

export const AUTH_CLEANUP_JOB_OPTIONS: JobsOptions = {
  // * no retries: whatever is left is deleted by the next run
  attempts: 1,
  removeOnComplete: true,
  removeOnFail: { age: 7 * 24 * 60 * 60 },
};
