"use client";

import { useSession } from "@/src/entities/session";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/src/shared/components/ui/alert-dialog";
import { Button } from "@/src/shared/components/ui/button";
import { useDeleteAnyReview } from "../hooks/useDeleteAnyReview";

interface AdminDeleteReviewButtonProps {
  mediaId: string;
  reviewId: string;
  authorUsername: string;
}

// * shown only to admins, everyone else gets nothing
export function AdminDeleteReviewButton({
  mediaId,
  reviewId,
  authorUsername,
}: AdminDeleteReviewButtonProps) {
  const session = useSession();
  const { mutate, isPending } = useDeleteAnyReview(mediaId, reviewId);

  if (session?.role !== "ADMIN") return null;

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm" disabled={isPending}>
          Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this review?</AlertDialogTitle>
          <AlertDialogDescription>
            {`The review by @${authorUsername} and its rating will be removed for everyone. This can't be undone.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => mutate()}>
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
