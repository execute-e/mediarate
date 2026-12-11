import { JobsOptions } from 'bullmq';

// * rating points. an approved appeal gives back what the sanction took
export const REPORT_ACCEPTED_PENALTY = 50;
export const REPORT_ACCEPTED_REWARD = 15;
export const REPORT_REJECTED_PENALTY = 10;

export const REPORT_COMMENT_MAX_LENGTH = 1000;
export const APPEAL_TEXT_MIN_LENGTH = 10;
export const APPEAL_TEXT_MAX_LENGTH = 2000;

export const REPORT_TARGET_SORT = ['day', 'hour', 'total', 'newest'] as const;
export type ReportTargetSort = (typeof REPORT_TARGET_SORT)[number];

export const RESOLVED_REPORT_TTL_MS = 24 * 60 * 60 * 1000;

export const REPORT_CLEANUP_QUEUE = 'report-cleanup';
export const REPORT_CLEANUP_SCHEDULER_ID = 'delete-resolved-reports';
export const REPORT_CLEANUP_INTERVAL_MS = 60 * 60 * 1000;

export const REPORT_CLEANUP_JOB_OPTIONS: JobsOptions = {
  // * no retries: whatever is left is deleted by the next run
  attempts: 1,
  removeOnComplete: true,
  removeOnFail: { age: 7 * 24 * 60 * 60 },
};
