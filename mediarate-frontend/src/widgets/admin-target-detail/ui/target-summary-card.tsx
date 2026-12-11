import {
  formatDateTime,
  ReportCountsView,
  TARGET_TYPE_LABELS,
  TargetSummary,
} from "@/src/entities/admin";
import { MEDIA_TYPE_LABELS } from "@/src/entities/media";
import { Typography } from "@/src/shared/components/typography";
import { Card, CardContent } from "@/src/shared/components/ui/card";
import { ROUTES } from "@/src/shared/const/routes";
import Image from "next/image";
import Link from "next/link";

function getPublicHref(summary: TargetSummary) {
  switch (summary.targetType) {
    case "MEDIA":
      return ROUTES.media(summary.targetId);
    // * a review has no page of its own
    case "REVIEW":
      return summary.mediaId && ROUTES.media(summary.mediaId);
    case "LIST":
      return ROUTES.list(summary.targetId);
    case "USER":
      return summary.author && ROUTES.profile(summary.author.username);
  }
}

function getFacts(s: TargetSummary) {
  return [
    s.targetType === "REVIEW" && s.rating !== null && `Score ${s.rating}/10`,
    s.targetType === "USER" && s.rating !== null && `Rating ${s.rating}`,
    s.itemsCount !== null && `Titles: ${s.itemsCount}`,
    s.reviewsCount !== null && `Reviews: ${s.reviewsCount}`,
    s.listsCount !== null && `Lists: ${s.listsCount}`,
    s.followersCount !== null && `Followers: ${s.followersCount}`,
    `Created ${formatDateTime(s.createdAt)}`,
  ].filter(Boolean);
}

export function TargetSummaryCard({ summary }: { summary: TargetSummary }) {
  const { author } = summary;
  const publicHref = !summary.isHidden && getPublicHref(summary);
  const subtitle =
    summary.targetType === "MEDIA" && summary.mediaType
      ? MEDIA_TYPE_LABELS[summary.mediaType].singular
      : summary.subtitle;

  return (
    <Card>
      <CardContent className="flex flex-col gap-3">
        <div className="flex gap-3">
          {summary.imageUrl && (
            <div className="relative h-28 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
              <Image
                src={summary.imageUrl}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          )}
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-xs tracking-widest text-muted-foreground uppercase">
              {TARGET_TYPE_LABELS[summary.targetType]}
              {summary.isHidden && (
                <span className="ml-2 font-semibold text-destructive">
                  {summary.targetType === "USER" ? "Banned" : "Hidden"}
                </span>
              )}
            </p>
            <Typography variant={"h3"} className="break-words">
              {summary.title}
            </Typography>
            <p className="break-words text-muted-foreground">{subtitle}</p>
            {author && summary.targetType !== "USER" && (
              <p className="text-muted-foreground">
                {summary.targetType === "MEDIA" ? "Suggested by " : "By "}
                <Link
                  href={ROUTES.profile(author.username)}
                  className="font-medium text-foreground hover:underline"
                >
                  @{author.username}
                </Link>
              </p>
            )}
          </div>
        </div>

        {summary.description && (
          <p className="line-clamp-6 break-words whitespace-pre-line">
            {summary.description}
          </p>
        )}

        <p className="text-xs text-muted-foreground">
          {getFacts(summary).join(" · ")}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <ReportCountsView counts={summary.counts} />
          {publicHref && (
            <Link
              href={publicHref}
              className="text-sm font-medium underline underline-offset-4"
            >
              Open public page
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
