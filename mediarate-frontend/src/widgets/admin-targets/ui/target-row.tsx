import {
  ReportCountsView,
  ReportedTarget,
  ReportTargetType,
  TARGET_TYPE_TO_SECTION,
  TargetSort,
  formatDateTime,
} from "@/src/entities/admin";
import { MEDIA_TYPE_LABELS } from "@/src/entities/media";
import { Card, CardContent } from "@/src/shared/components/ui/card";
import { ROUTES } from "@/src/shared/const/routes";
import Image from "next/image";
import Link from "next/link";

interface TargetRowProps {
  type: ReportTargetType;
  target: ReportedTarget;
  sort: TargetSort;
}

export function TargetRow({ type, target, sort }: TargetRowProps) {
  // * for media the backend sends the raw type as the subtitle
  const subtitle =
    type === "MEDIA"
      ? (MEDIA_TYPE_LABELS[target.subtitle as keyof typeof MEDIA_TYPE_LABELS]
          ?.singular ?? target.subtitle)
      : target.subtitle;
  // * a profile's subtitle already is the @username
  const author = type !== "USER" && target.author ? `@${target.author}` : null;

  return (
    <Link
      href={ROUTES.adminTarget(TARGET_TYPE_TO_SECTION[type], target.targetId)}
      className="block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Card size="sm" className="transition-colors hover:bg-muted/50">
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="relative h-16 w-11 shrink-0 overflow-hidden rounded-md bg-muted">
              {target.imageUrl && (
                <Image
                  src={target.imageUrl}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium">{target.title}</p>
              <p className="truncate text-muted-foreground">
                {[subtitle, author].filter(Boolean).join(" · ")}
              </p>
              <p className="text-xs text-muted-foreground">
                Last report {formatDateTime(target.latestReportAt)}
              </p>
            </div>
          </div>
          <ReportCountsView
            counts={target.counts}
            sort={sort}
            className="self-end sm:self-auto"
          />
        </CardContent>
      </Card>
    </Link>
  );
}
