"use client";

import { ReviewApi, ReviewWithMediaCard } from "@/src/entities/review";
import { UserAvatar } from "@/src/entities/user";
import {
  UserListApi,
  UserListGrid,
  UserListGridSkeleton,
} from "@/src/entities/user-list";
import { ReactionButtons } from "@/src/features/react-to-content";
import { ReportButton } from "@/src/features/report";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { useInfiniteQuery } from "@tanstack/react-query";

// * only the owner can see what they saved
export function UserFavorites({ userId }: { userId: string }) {
  return (
    <div className="flex flex-col gap-10">
      <FavoriteReviews userId={userId} />
      <FavoriteLists userId={userId} />
    </div>
  );
}

function FavoriteReviews({ userId }: { userId: string }) {
  const query = useInfiniteQuery(
    ReviewApi.favoritesInfiniteQueryOptions(userId),
  );
  const reviews = query.data?.pages.flatMap((page) => page.items);

  return (
    <section className="flex max-w-3xl flex-col gap-4">
      <Typography variant={"h3"}>Reviews</Typography>
      {query.isLoading && <Skeleton className="h-28 w-full" />}
      {query.error && <ErrorText message={query.error.message} />}
      {reviews?.length === 0 && (
        <Typography variant={"muted"}>No favorite reviews yet</Typography>
      )}
      {reviews?.map((review) => (
        <ReviewWithMediaCard
          key={review.id}
          review={review}
          avatar={<UserAvatar userData={review.user} size="sm" />}
          actions={
            <>
              <ReactionButtons
                target="review"
                item={review}
                ownerUsername={review.user.username}
              />
              <ReportButton
                targetType="REVIEW"
                targetId={review.id}
                ownerUsername={review.user.username}
              />
            </>
          }
        />
      ))}
      {query.hasNextPage && (
        <ShowMore
          isLoading={query.isFetchingNextPage}
          onClick={() => query.fetchNextPage()}
        />
      )}
    </section>
  );
}

function FavoriteLists({ userId }: { userId: string }) {
  const query = useInfiniteQuery(
    UserListApi.favoritesInfiniteQueryOptions(userId),
  );
  const lists = query.data?.pages.flatMap((page) => page.items);

  return (
    <section className="flex flex-col gap-4">
      <Typography variant={"h3"}>Lists</Typography>
      {query.isLoading && <UserListGridSkeleton />}
      {query.error && <ErrorText message={query.error.message} />}
      {lists?.length === 0 && (
        <Typography variant={"muted"}>No favorite lists yet</Typography>
      )}
      {!!lists?.length && (
        <UserListGrid
          lists={lists}
          renderActions={(list) => (
            <ReactionButtons
              target="list"
              item={list}
              ownerUsername={list.user.username}
            />
          )}
        />
      )}
      {query.hasNextPage && (
        <ShowMore
          isLoading={query.isFetchingNextPage}
          onClick={() => query.fetchNextPage()}
        />
      )}
    </section>
  );
}

function ShowMore({
  isLoading,
  onClick,
}: {
  isLoading: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      variant="outline"
      className="self-center"
      disabled={isLoading}
      onClick={onClick}
    >
      {isLoading ? "Loading..." : "Show more"}
    </Button>
  );
}

function ErrorText({ message }: { message: string }) {
  return (
    <Typography variant={"p"} className="text-destructive">
      {capitalize(message)}
    </Typography>
  );
}
