"use client";

import {
  UserListApi,
  UserListGrid,
  UserListGridSkeleton,
} from "@/src/entities/user-list";
import { ReactionButtons } from "@/src/features/react-to-content";
import { CreateListButton } from "@/src/features/save-user-list";
import { Pagination } from "@/src/shared/components/pagination";
import { Typography } from "@/src/shared/components/typography";
import { ROUTES } from "@/src/shared/const/routes";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import Link from "next/link";

const getPageHref = (page: number) =>
  page > 1 ? `${ROUTES.lists()}?page=${page}` : ROUTES.lists();

export function ListsPage({ page }: { page: number }) {
  const { data, isLoading, isPlaceholderData, error } = useQuery(
    UserListApi.publicQueryOptions(page),
  );

  // * e.g. an old link to a page that is gone now
  const isPageOutOfRange = !!data && data.total > 0 && data.items.length === 0;

  return (
    <div className="mt-5 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Typography variant={"h2"}>User lists</Typography>
        <CreateListButton />
      </div>

      {isLoading && <UserListGridSkeleton />}

      {error && (
        <Typography variant={"p"} className="text-destructive">
          {capitalize(error.message)}
        </Typography>
      )}

      {data &&
        (data.items.length > 0 ? (
          <UserListGrid
            lists={data.items}
            renderActions={(list) =>
              list.isPublic && (
                <ReactionButtons
                  target="list"
                  item={list}
                  ownerUsername={list.user.username}
                />
              )
            }
            className={cn(
              "transition-opacity",
              isPlaceholderData && "opacity-50 delay-150",
            )}
          />
        ) : isPageOutOfRange ? (
          <Typography variant={"p"} className="text-muted-foreground">
            {"This page doesn't exist. "}
            <Link
              href={getPageHref(1)}
              className="font-medium text-foreground underline underline-offset-4"
            >
              Go to the first page
            </Link>
          </Typography>
        ) : (
          <Typography variant={"p"} className="text-muted-foreground">
            No public lists yet
          </Typography>
        ))}

      {data && !isPageOutOfRange && (
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          getHref={getPageHref}
        />
      )}
    </div>
  );
}
