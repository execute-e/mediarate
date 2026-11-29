const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

export function formatReviewDate(date: string) {
  return dateFormatter.format(new Date(date));
}

export function isReviewEdited(review: { createdAt: string; updatedAt: string }) {
  return review.updatedAt !== review.createdAt;
}
