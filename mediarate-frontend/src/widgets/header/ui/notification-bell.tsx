"use client";

import {
  getNotificationText,
  Notification,
  NotificationApi,
  readAllNotifications,
  readNotification,
} from "@/src/entities/notification";
import { SESSION_QUERY_KEY } from "@/src/entities/session";
import { AppealDialog } from "@/src/features/appeal";
import { useSocketEvent } from "@/src/shared/api/socket";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { getRuleHref } from "@/src/shared/const/moderation";
import { useIsHydrated } from "@/src/shared/lib/hooks/use-is-hydrated";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { cn } from "cn";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Popover } from "radix-ui";
import { useState } from "react";
import { toast } from "sonner";

const APPEAL_STATUS_LABELS = {
  PENDING: "Appeal sent",
  APPROVED: "Appeal approved",
  REJECTED: "Appeal rejected",
};

export function NotificationBell({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [appealing, setAppealing] = useState<Notification | null>(null);
  const { data: unread } = useQuery(
    NotificationApi.unreadCountQueryOptions(userId),
  );
  const count = unread?.count ?? 0;

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: [NotificationApi.baseKey] });

  // * catches up on whatever arrived while the connection was down
  useSocketEvent("connect", refresh);
  useSocketEvent<Notification>("notification:new", (notification) => {
    toast.info(getNotificationText(notification));
    void refresh();
    // * a decision changes what is visible and the user's rating
    void queryClient.invalidateQueries({ queryKey: SESSION_QUERY_KEY });
    void queryClient.invalidateQueries({ queryKey: ["review"] });
    void queryClient.invalidateQueries({ queryKey: ["user-list"] });
    // * pages like the profile get their data from the server
    router.refresh();
  });

  return (
    <>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="relative"
            aria-label={
              count ? `Notifications, ${count} unread` : "Notifications"
            }
          >
            <Bell />
            {count > 0 && (
              <span
                aria-hidden
                className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-white"
              >
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="end"
            sideOffset={8}
            collisionPadding={12}
            className="z-50 flex max-h-[min(30rem,var(--radix-popover-content-available-height))] w-[min(22rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0"
          >
            <NotificationList
              userId={userId}
              hasUnread={count > 0}
              onChanged={refresh}
              onNavigate={() => setOpen(false)}
              onAppeal={(notification) => {
                setOpen(false);
                setAppealing(notification);
              }}
            />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      <AppealDialog
        sanctionId={appealing?.data.sanctionId ?? null}
        title={appealing ? getNotificationText(appealing) : ""}
        onClose={() => setAppealing(null)}
        onSent={refresh}
      />
    </>
  );
}

interface NotificationListProps {
  userId: string;
  hasUnread: boolean;
  onChanged: () => Promise<void>;
  onNavigate: () => void;
  onAppeal: (notification: Notification) => void;
}

function NotificationList({
  userId,
  hasUnread,
  onChanged,
  onNavigate,
  onAppeal,
}: NotificationListProps) {
  const {
    data,
    isLoading,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery(NotificationApi.listInfiniteQueryOptions(userId));
  const notifications = data?.pages.flatMap((page) => page.items);
  const isHydrated = useIsHydrated();

  const { mutate: read } = useMutation({
    mutationFn: readNotification,
    onSuccess: onChanged,
  });
  const { mutate: readAll, isPending } = useMutation({
    mutationFn: readAllNotifications,
    onSuccess: onChanged,
    onError: (e) => toast.error(capitalize(e.message)),
  });

  return (
    <>
      <div className="flex items-center justify-between gap-2 border-b px-3 py-2">
        <span className="text-sm font-medium">Notifications</span>
        {hasUnread && (
          <Button
            variant="ghost"
            size="xs"
            disabled={isPending}
            onClick={() => readAll()}
          >
            Mark all as read
          </Button>
        )}
      </div>

      <div className="min-h-0 overflow-y-auto">
        {isLoading && <p className="p-3 text-sm">Loading...</p>}
        {error && (
          <p className="p-3 text-sm text-destructive">
            {capitalize(error.message)}
          </p>
        )}
        {notifications?.length === 0 && (
          <Typography variant={"muted"} className="p-3">
            No notifications yet
          </Typography>
        )}

        <ul className="divide-y">
          {notifications?.map((notification) => {
            const { id, type, data, appealStatus, readAt } = notification;
            const canAppeal =
              type === "CONTENT_BLOCKED" && data.canAppeal && !appealStatus;
            const markRead = () => !readAt && read(id);

            return (
              <li
                key={id}
                className={cn(
                  "flex flex-col gap-2 p-3 text-sm",
                  !readAt && "bg-primary/5",
                )}
              >
                <button
                  type="button"
                  className="flex items-start gap-2 text-left wrap-anywhere"
                  onClick={markRead}
                >
                  {!readAt && (
                    <span
                      aria-label="Unread"
                      className="mt-1.5 size-2 shrink-0 rounded-full bg-primary"
                    />
                  )}
                  <span>{getNotificationText(notification)}</span>
                </button>
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <time dateTime={notification.createdAt}>
                    {new Date(notification.createdAt).toLocaleDateString(
                      "en-US",
                      {
                        month: "short",
                        day: "numeric",
                        timeZone: isHydrated ? undefined : "UTC",
                      },
                    )}
                  </time>
                  {type === "CONTENT_BLOCKED" && (
                    <Link
                      href={getRuleHref(data.reason)}
                      onClick={() => {
                        markRead();
                        onNavigate();
                      }}
                      className="underline underline-offset-4 hover:text-foreground"
                    >
                      Rules
                    </Link>
                  )}
                  {appealStatus && type === "CONTENT_BLOCKED" && (
                    <span>{APPEAL_STATUS_LABELS[appealStatus]}</span>
                  )}
                  {canAppeal && (
                    <Button
                      variant="outline"
                      size="xs"
                      className="ml-auto text-foreground"
                      onClick={() => {
                        markRead();
                        onAppeal(notification);
                      }}
                    >
                      Appeal
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        {hasNextPage && (
          <Button
            variant="ghost"
            className="w-full"
            disabled={isFetchingNextPage}
            onClick={() => fetchNextPage()}
          >
            {isFetchingNextPage ? "Loading..." : "Show more"}
          </Button>
        )}
      </div>
    </>
  );
}
