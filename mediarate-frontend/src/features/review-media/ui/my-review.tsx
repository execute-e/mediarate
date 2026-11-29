"use client";

import { useSession } from "@/src/entities/session";
import { ReviewCard } from "@/src/entities/review";
import { UserAvatar } from "@/src/entities/user";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { ROUTES } from "@/src/shared/const/routes";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import Link from "next/link";
import { useState } from "react";
import { useMyReview } from "../hooks/useMyReview";
import { DeleteReviewButton } from "./delete-review-button";
import { ReviewForm } from "./review-form";

interface MyReviewProps {
  mediaId: string;
}

export function MyReview({ mediaId }: MyReviewProps) {
  const session = useSession();
  const [isEditing, setIsEditing] = useState(false);
  const { review, isLoading, error } = useMyReview(mediaId, !!session);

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

  if (review && !isEditing) {
    return (
      <ReviewCard
        review={review}
        avatar={<UserAvatar userData={review.user} />}
        actions={
          <>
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
