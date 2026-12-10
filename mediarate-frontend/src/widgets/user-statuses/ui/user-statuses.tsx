"use client";

import {
  MEDIA_STATUSES,
  MEDIA_STATUS_LABELS,
  MediaStatusCard,
  MediaStatusIcon,
  MediaStatusType,
  useUserStatuses,
} from "@/src/entities/media-status";
import { MediaGridSkeleton } from "@/src/entities/media";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { useState } from "react";

interface UserStatusesProps {
  username: string;
}

export function UserStatuses({ username }: UserStatusesProps) {
  // * undefined = every list at once
  const [filter, setFilter] = useState<MediaStatusType | undefined>();
  const {
    statuses,
    total,
    isLoading,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useUserStatuses(username, filter);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <FilterButton active={!filter} onClick={() => setFilter(undefined)}>
          All
        </FilterButton>
        {MEDIA_STATUSES.map((status) => (
          <FilterButton
            key={status}
            active={filter === status}
            onClick={() => setFilter(status)}
          >
            <MediaStatusIcon status={status} />
            {MEDIA_STATUS_LABELS[status]}
          </FilterButton>
        ))}
        {total !== undefined && total > 0 && (
          <Typography variant={"muted"} className="ml-auto self-center">
            {total}
          </Typography>
        )}
      </div>

      {isLoading && <MediaGridSkeleton />}

      {error && (
        <Typography variant={"p"} className="text-destructive">
          {capitalize(error.message)}
        </Typography>
      )}

      {statuses &&
        (statuses.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {statuses.map((item) => (
              <MediaStatusCard key={item.id} item={item} showStatus={!filter} />
            ))}
          </div>
        ) : (
          <Typography variant={"muted"}>Nothing here yet</Typography>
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

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant={active ? "default" : "outline"}
      size="sm"
      aria-pressed={active}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
