"use client";

import { useSession } from "@/src/entities/session";
import { Button } from "@/src/shared/components/ui/button";
import { ROUTES } from "@/src/shared/const/routes";
import { cn } from "cn";
import { Bookmark, Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  Reaction,
  ReactionTarget,
  useToggleReaction,
} from "../hooks/useToggleReaction";

interface ReactionButtonsProps {
  target: ReactionTarget;
  item: {
    id: string;
    likeCount: number;
    favoriteCount: number;
    likedByMe: boolean;
    favoritedByMe: boolean;
  };
  // * your own content shows the counts, but can't be liked
  ownerUsername: string;
}

export function ReactionButtons({
  target,
  item,
  ownerUsername,
}: ReactionButtonsProps) {
  const session = useSession();
  const router = useRouter();
  const { toggle, isPending } = useToggleReaction(target, item.id);
  const isOwn = session?.username === ownerUsername;

  const buttons = [
    {
      reaction: "like" as Reaction,
      Icon: Heart,
      label: "Like",
      count: item.likeCount,
      active: !!session && item.likedByMe,
      activeClass: "text-rose-500 [&_svg]:fill-current",
    },
    {
      reaction: "favorite" as Reaction,
      Icon: Bookmark,
      label: "Add to favorites",
      count: item.favoriteCount,
      active: !!session && item.favoritedByMe,
      activeClass: "text-primary [&_svg]:fill-current",
    },
  ];

  return (
    <div className="flex items-center gap-1">
      {buttons.map(
        ({ reaction, Icon, label, count, active, activeClass }) => (
          <Button
            key={reaction}
            variant="ghost"
            size="sm"
            aria-label={`${label} (${count})`}
            aria-pressed={active}
            title={isOwn ? undefined : label}
            disabled={isOwn}
            className={cn(
              "tabular-nums disabled:opacity-70",
              active ? activeClass : "text-muted-foreground",
            )}
            onClick={() => {
              if (!session) return router.push(ROUTES.auth());
              if (!isPending) toggle({ reaction, active: !active });
            }}
          >
            <Icon />
            {count}
          </Button>
        ),
      )}
    </div>
  );
}
