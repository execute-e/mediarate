const DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "short",
  day: "numeric",
};

const localDateFormatter = new Intl.DateTimeFormat("en-US", DATE_OPTIONS);
const utcDateFormatter = new Intl.DateTimeFormat("en-US", {
  ...DATE_OPTIONS,
  timeZone: "UTC",
});

// * the server doesn't know the reader's time zone, so it renders utc
// * and the browser switches to local time (see useIsHydrated)
export function formatReviewDate(date: string, { utc = false } = {}) {
  return (utc ? utcDateFormatter : localDateFormatter).format(new Date(date));
}

export function isReviewEdited(review: { createdAt: string; updatedAt: string }) {
  return review.updatedAt !== review.createdAt;
}
