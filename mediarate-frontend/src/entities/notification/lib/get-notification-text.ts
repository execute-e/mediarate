import { REPORT_REASON_LABELS } from "@/src/shared/const/moderation";
import { Notification } from "../api/notification-api";

export function getNotificationText({ type, data }: Notification) {
  const { targetType, targetTitle, reason, ratingDelta } = data;
  const subject = {
    MEDIA: `the title "${targetTitle}" you suggested`,
    REVIEW: `your review "${targetTitle}"`,
    LIST: `your list "${targetTitle}"`,
    USER: "your account",
  }[targetType];
  const rating = ratingDelta
    ? ` Rating ${ratingDelta > 0 ? "+" : ""}${ratingDelta}.`
    : "";
  // * for the person who reported it, so not "your"
  const reported = {
    MEDIA: `the title "${targetTitle}"`,
    REVIEW: `the review "${targetTitle}"`,
    LIST: `the list "${targetTitle}"`,
    USER: `the profile @${targetTitle}`,
  }[targetType];

  switch (type) {
    case "CONTENT_BLOCKED":
      return `Moderators blocked ${subject}. Reason: ${REPORT_REASON_LABELS[reason].toLowerCase()}.${rating}`;
    case "APPEAL_APPROVED":
      return `Your appeal was approved, ${subject} is restored.${rating}`;
    case "APPEAL_REJECTED":
      return `Your appeal about ${subject} was rejected.`;
    case "REPORT_ACCEPTED":
      return `Your report about ${reported} was accepted.${rating}`;
    case "REPORT_REJECTED":
      return `Your report about ${reported} was rejected.${rating}`;
  }
}
