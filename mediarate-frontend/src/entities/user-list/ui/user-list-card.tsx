import { isUnoptimizedImage } from "@/src/entities/media";
import { UserAvatar } from "@/src/entities/user";
import { ROUTES } from "@/src/shared/const/routes";
import { Lock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ReactNode } from "react";
import { UserList } from "../model/types";

const PREVIEW_SLOTS = 4;

interface UserListCardProps {
  list: UserList;
  // * on a profile every list has the same owner, no need to repeat it
  showOwner?: boolean;
  // * likes and such, outside the link: buttons can't be nested in it
  actions?: ReactNode;
}

export function UserListCard({
  list,
  showOwner = true,
  actions,
}: UserListCardProps) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-[transform,box-shadow] duration-500 ease-(--ease-out-expo) hover:-translate-y-1 hover:shadow-xl hover:shadow-foreground/10 has-[>a:focus-visible]:ring-3 has-[>a:focus-visible]:ring-ring/50">
      <Link
        href={ROUTES.list(list.id)}
        className="flex flex-1 flex-col outline-none"
      >
        <div className="grid grid-cols-4 gap-px bg-border">
          {Array.from({ length: PREVIEW_SLOTS }, (_, i) => {
            const src = list.previewImages[i];

            return (
              <div key={i} className="relative aspect-2/3 bg-muted">
                {src && (
                  <Image
                    src={src}
                    unoptimized={isUnoptimizedImage(src)}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 8vw, (min-width: 640px) 12vw, 25vw"
                    className="object-cover"
                  />
                )}
              </div>
            );
          })}
        </div>
        <div className="flex flex-1 flex-col gap-1 p-3">
          <div className="flex items-center gap-1.5">
            {!list.isPublic && (
              <Lock
                aria-label="Private"
                className="size-3.5 shrink-0 text-muted-foreground"
              />
            )}
            <span className="link-underline w-fit truncate font-medium">
              {list.name}
            </span>
          </div>
          {list.description && (
            <span className="line-clamp-2 text-sm text-muted-foreground">
              {list.description}
            </span>
          )}
          <div className="mt-auto flex items-center gap-2 pt-2 text-xs text-muted-foreground">
            {showOwner && (
              <>
                <UserAvatar userData={list.user} size="sm" />
                <span className="truncate">{list.user.displayName}</span>
                <span aria-hidden>·</span>
              </>
            )}
            <span className="shrink-0">
              {list.itemsCount} {list.itemsCount === 1 ? "title" : "titles"}
            </span>
          </div>
        </div>
      </Link>
      {actions && <div className="border-t px-2 py-1">{actions}</div>}
    </div>
  );
}
