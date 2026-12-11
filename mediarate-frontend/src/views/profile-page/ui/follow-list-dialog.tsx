"use client";

import { FollowApi, FollowKind, UserAvatar } from "@/src/entities/user";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/shared/components/ui/dialog";
import { ROUTES } from "@/src/shared/const/routes";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { useInfiniteQuery } from "@tanstack/react-query";
import Link from "next/link";

const TITLES: Record<FollowKind, string> = {
  followers: "Followers",
  following: "Following",
};

interface FollowListDialogProps {
  username: string;
  // * null closes the dialog
  kind: FollowKind | null;
  onClose: () => void;
}

export function FollowListDialog({
  username,
  kind,
  onClose,
}: FollowListDialogProps) {
  return (
    <Dialog open={!!kind} onOpenChange={(open) => !open && onClose()}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{kind && TITLES[kind]}</DialogTitle>
        </DialogHeader>
        {kind && (
          <FollowList username={username} kind={kind} onNavigate={onClose} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function FollowList({
  username,
  kind,
  onNavigate,
}: {
  username: string;
  kind: FollowKind;
  onNavigate: () => void;
}) {
  const {
    data,
    isLoading,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery(FollowApi.listInfiniteQueryOptions(username, kind));
  const users = data?.pages.flatMap((page) => page.items);

  return (
    <div className="flex max-h-[60dvh] flex-col gap-1 overflow-y-auto">
      {isLoading && <Typography variant={"muted"}>Loading...</Typography>}
      {error && (
        <Typography variant={"p"} className="text-destructive">
          {capitalize(error.message)}
        </Typography>
      )}
      {users?.length === 0 && (
        <Typography variant={"muted"}>Nobody yet</Typography>
      )}
      {users?.map((user) => (
        <Link
          key={user.username}
          href={ROUTES.profile(user.username)}
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-md p-2 hover:bg-muted"
        >
          <UserAvatar userData={user} />
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-medium">{user.displayName}</span>
            <span className="truncate text-xs text-muted-foreground">
              @{user.username}
            </span>
          </span>
        </Link>
      ))}
      {hasNextPage && (
        <Button
          variant="outline"
          className="self-center"
          disabled={isFetchingNextPage}
          onClick={() => fetchNextPage()}
        >
          {isFetchingNextPage ? "Loading..." : "Show more"}
        </Button>
      )}
    </div>
  );
}
