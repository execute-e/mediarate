import { JobsOptions } from 'bullmq';

export const MEDIA_SYNC_QUEUE = 'media-sync';
export const MEDIA_SYNC_SCHEDULER_ID = 'sync-stale-media';

export const MEDIA_SYNC_INTERVAL_MS = 60 * 60 * 1000;

// * TMDB's terms allow keeping their data for up to 6 months, so it is fetched again after 5
export const MEDIA_SYNC_MAX_AGE_MS = 150 * 24 * 60 * 60 * 1000;

// * one TMDB request per media, one after another. 100 an hour is far below TMDB's rate limit
export const MEDIA_SYNC_BATCH_SIZE = 100;

export const MEDIA_SYNC_JOB_OPTIONS: JobsOptions = {
  // * no retries: whatever wasn't synced is picked up by the next hourly run
  attempts: 1,
  removeOnComplete: true,
  removeOnFail: { age: 7 * 24 * 60 * 60 },
};
