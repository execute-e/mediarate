import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { cn } from "cn";
import { ReactNode } from "react";
import { UserList } from "../model/types";
import { UserListCard } from "./user-list-card";

const GRID_CLASS_NAME = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";

interface UserListGridProps {
  lists: UserList[];
  showOwner?: boolean;
  renderActions?: (list: UserList) => ReactNode;
  className?: string;
}

export function UserListGrid({
  lists,
  showOwner,
  renderActions,
  className,
}: UserListGridProps) {
  return (
    <div className={cn(GRID_CLASS_NAME, className)}>
      {lists.map((list) => (
        <UserListCard
          key={list.id}
          list={list}
          showOwner={showOwner}
          actions={renderActions?.(list)}
        />
      ))}
    </div>
  );
}

export function UserListGridSkeleton() {
  return (
    <div className={GRID_CLASS_NAME}>
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton key={i} className="h-56 w-full rounded-xl" />
      ))}
    </div>
  );
}
