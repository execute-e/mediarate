"use client";

import { MediaGridSkeleton } from "@/src/entities/media";
import { useSession } from "@/src/entities/session";
import { UserAvatar } from "@/src/entities/user";
import { UserListApi, UserListItemCard } from "@/src/entities/user-list";
import { RemoveFromListButton } from "@/src/features/add-to-list";
import { ReactionButtons } from "@/src/features/react-to-content";
import { ReportButton } from "@/src/features/report";
import { ListOwnerActions } from "@/src/features/save-user-list";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { ROUTES } from "@/src/shared/const/routes";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Globe, Lock } from "lucide-react";
import Link from "next/link";

export function ListPage({ id }: { id: string }) {
  const session = useSession();
  const { data: list, error } = useQuery(UserListApi.byIdQueryOptions(id));
  const items = useInfiniteQuery(UserListApi.itemsInfiniteQueryOptions(id));

  if (!list) {
    return (
      <div className="mt-5">
        {error ? (
          <Typography variant={"p"} className="text-destructive">
            {capitalize(error.message)}
          </Typography>
        ) : (
          <MediaGridSkeleton />
        )}
      </div>
    );
  }

  const isOwner = session?.username === list.user.username;
  const media = items.data?.pages.flatMap((page) => page.items);
  const VisibilityIcon = list.isPublic ? Globe : Lock;

  return (
    <div className="mt-5 flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <Typography variant={"h2"} className="wrap-anywhere">
            {list.name}
          </Typography>
          {isOwner && <ListOwnerActions list={list} />}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <Link
            href={ROUTES.profile(list.user.username)}
            className="flex items-center gap-2 transition-colors hover:text-foreground"
          >
            <UserAvatar userData={list.user} size="sm" />
            {list.user.displayName}
          </Link>
          <span className="flex items-center gap-1">
            <VisibilityIcon className="size-3.5" />
            {list.isPublic ? "Public" : "Private"}
          </span>
          <span>
            {list.itemsCount} {list.itemsCount === 1 ? "title" : "titles"}
          </span>
        </div>

        {list.isPublic && (
          <div className="flex items-center gap-2">
            <ReactionButtons
              target="list"
              item={list}
              ownerUsername={list.user.username}
            />
            <ReportButton
              targetType="LIST"
              targetId={list.id}
              ownerUsername={list.user.username}
              showLabel
            />
          </div>
        )}

        {list.description && (
          <Typography
            variant={"p"}
            className="max-w-prose whitespace-pre-line wrap-anywhere"
          >
            {list.description}
          </Typography>
        )}
      </div>

      {items.isLoading && <MediaGridSkeleton />}

      {items.error && (
        <Typography variant={"p"} className="text-destructive">
          {capitalize(items.error.message)}
        </Typography>
      )}

      {media &&
        (media.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {media.map((item) => (
              <UserListItemCard
                key={item.id}
                item={item}
                action={
                  isOwner && (
                    <RemoveFromListButton
                      listId={list.id}
                      mediaId={item.media.id}
                      mediaTitle={item.media.title}
                    />
                  )
                }
              />
            ))}
          </div>
        ) : (
          <Typography variant={"muted"}>
            Nothing here yet.
            {isOwner && (
              <>
                {" Open any title in "}
                <Link
                  href={ROUTES.discover()}
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  Discover
                </Link>
                {" and press “Add to list”."}
              </>
            )}
          </Typography>
        ))}

      {items.hasNextPage && (
        <Button
          variant="outline"
          className="self-center"
          onClick={() => items.fetchNextPage()}
          disabled={items.isFetchingNextPage}
        >
          {items.isFetchingNextPage ? "Loading..." : "Show more"}
        </Button>
      )}
    </div>
  );
}
