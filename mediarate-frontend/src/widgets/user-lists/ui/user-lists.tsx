"use client";

import {
  UserList,
  UserListApi,
  UserListGrid,
  UserListGridSkeleton,
  useMyLists,
} from "@/src/entities/user-list";
import { ReactionButtons } from "@/src/features/react-to-content";
import { CreateListButton } from "@/src/features/save-user-list";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { useInfiniteQuery } from "@tanstack/react-query";

interface UserListsProps {
  username: string;
  isOwner: boolean;
}

// * the owner sees every list of theirs, others only the public ones
export function UserLists({ username, isOwner }: UserListsProps) {
  return isOwner ? <OwnLists /> : <PublicLists username={username} />;
}

function OwnLists() {
  const { lists, isLoading, error } = useMyLists();

  return (
    <section className="flex flex-col items-start gap-4">
      <CreateListButton />
      <div className="w-full">
        {isLoading && <UserListGridSkeleton />}
        {error && <ErrorText message={error.message} />}
        {lists &&
          (lists.length > 0 ? (
            <UserListGrid
              lists={lists}
              showOwner={false}
              renderActions={renderReactions}
            />
          ) : (
            <Typography variant={"muted"}>No lists yet</Typography>
          ))}
      </div>
    </section>
  );
}

function PublicLists({ username }: { username: string }) {
  const {
    data,
    isLoading,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery(UserListApi.byUserInfiniteQueryOptions(username));
  const lists = data?.pages.flatMap((page) => page.items);

  return (
    <section className="flex flex-col gap-4">
      {isLoading && <UserListGridSkeleton />}
      {error && <ErrorText message={error.message} />}
      {lists &&
        (lists.length > 0 ? (
          <UserListGrid
              lists={lists}
              showOwner={false}
              renderActions={renderReactions}
            />
        ) : (
          <Typography variant={"muted"}>No lists yet</Typography>
        ))}
      {hasNextPage && (
        <Button
          variant="outline"
          className="self-center"
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
        >
          {isFetchingNextPage ? "Loading..." : "Show more"}
        </Button>
      )}
    </section>
  );
}

function renderReactions(list: UserList) {
  return (
    list.isPublic && (
      <ReactionButtons
        target="list"
        item={list}
        ownerUsername={list.user.username}
      />
    )
  );
}

function ErrorText({ message }: { message: string }) {
  return (
    <Typography variant={"p"} className="text-destructive">
      {capitalize(message)}
    </Typography>
  );
}
