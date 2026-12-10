import { MediaStatusType } from "../model/types";

export const MEDIA_STATUSES_PAGE_SIZE = 20;

// * Record<MediaStatusType, ...> makes TS demand an entry for every new status
export const MEDIA_STATUS_LABELS: Record<MediaStatusType, string> = {
  PLANNED: "Planned",
  IN_PROGRESS: "In progress",
  ON_HOLD: "On hold",
  DROPPED: "Dropped",
  COMPLETED: "Completed",
};

// * display order: roughly the way a media moves through a user's life
export const MEDIA_STATUSES: MediaStatusType[] = [
  "PLANNED",
  "IN_PROGRESS",
  "ON_HOLD",
  "DROPPED",
  "COMPLETED",
];
