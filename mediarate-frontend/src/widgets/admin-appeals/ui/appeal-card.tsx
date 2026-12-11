import {
  AdminAppeal,
  APPEAL_STATUS_LABELS,
  formatDateTime,
  REPORT_REASON_LABELS,
  TARGET_TYPE_LABELS,
  TARGET_TYPE_TO_SECTION,
} from "@/src/entities/admin";
import { UserAvatar } from "@/src/entities/user";
import { AppealActions } from "@/src/features/moderate-reports";
import { Card, CardContent } from "@/src/shared/components/ui/card";
import { ROUTES } from "@/src/shared/const/routes";
import Link from "next/link";

export function AppealCard({ appeal }: { appeal: AdminAppeal }) {
  const { user, sanction } = appeal;

  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Link
            href={ROUTES.profile(user.username)}
            className="flex min-w-0 items-center gap-1.5 font-medium hover:underline"
          >
            <UserAvatar userData={user} size="sm" />
            <span className="truncate">@{user.username}</span>
          </Link>
          <time
            dateTime={appeal.createdAt}
            className="text-xs text-muted-foreground"
          >
            {formatDateTime(appeal.createdAt)}
          </time>
          {appeal.status !== "PENDING" && (
            <span className="ml-auto text-xs font-semibold text-muted-foreground">
              {APPEAL_STATUS_LABELS[appeal.status]}
            </span>
          )}
        </div>

        <p className="break-words text-muted-foreground">
          {TARGET_TYPE_LABELS[sanction.targetType]}{" "}
          <Link
            href={ROUTES.adminTarget(
              TARGET_TYPE_TO_SECTION[sanction.targetType],
              sanction.targetId,
            )}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            {sanction.targetTitle}
          </Link>{" "}
          {sanction.targetType === "USER" ? "banned" : "blocked"} for{" "}
          {REPORT_REASON_LABELS[sanction.reason].toLowerCase()} on{" "}
          {formatDateTime(sanction.createdAt)}, penalty {sanction.ratingPenalty}
        </p>

        <p className="break-words whitespace-pre-line">{appeal.text}</p>

        <AppealActions appeal={appeal} />
      </CardContent>
    </Card>
  );
}
