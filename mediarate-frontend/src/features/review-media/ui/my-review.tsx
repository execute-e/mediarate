"use client";

import { useSession } from "@/src/entities/session";
import { Review, ReviewCard } from "@/src/entities/review";
import { UserAvatar } from "@/src/entities/user";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { ROUTES } from "@/src/shared/const/routes";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import Link from "next/link";
import { ReactNode, useState } from "react";
import { useMyReview } from "../hooks/useMyReview";
import { DeleteReviewButton } from "./delete-review-button";
import { ReviewForm } from "./review-form";

interface MyReviewProps {
  mediaId: string;
  // * a slot, because features can't import each other
  reactions?: (review: Review) => ReactNode;
}

export function MyReview({ mediaId, reactions }: MyReviewProps) {
  const session = useSession();
  const [isEditing, setIsEditing] = useState(false);
  const { review, isBlocked, isLoading, error } = useMyReview(
    mediaId,
    !!session,
  );

  if (!session) {
    return (
      <Typography variant={"muted"}>
        <Link href={ROUTES.auth()} className="text-foreground underline">
          Log in
        </Link>{" "}
        to rate and review
      </Typography>
    );
  }

  if (isLoading) return <Skeleton className="h-32 w-full" />;

  if (error) {
    return (
      <Typography variant={"p"} className="text-destructive">
        {capitalize(error.message)}
      </Typography>
    );
  }

  if (isBlocked) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm">
        Moderators blocked your review of this title, so it can&apos;t be edited
        or written again. You can appeal from your notifications. See the{" "}
        <Link href={ROUTES.docsRules()} className="underline">
          rules
        </Link>
        .
      </div>
    );
  }

  if (review && !isEditing) {
    return (
      <ReviewCard
        review={review}
        avatar={<UserAvatar userData={review.user} />}
        actions={
          <>
            {reactions?.(review)}
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
              Edit
            </Button>
            <DeleteReviewButton mediaId={mediaId} />
          </>
        }
      />
    );
  }

  return (
    <ReviewForm
      mediaId={mediaId}
      review={review}
      onSaved={() => setIsEditing(false)}
      onCancel={review ? () => setIsEditing(false) : undefined}
    />
  );
}
