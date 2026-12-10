"use client";

import { Button } from "@/src/shared/components/ui/button";
import { X } from "lucide-react";
import { useToggleListItem } from "../hooks/useToggleListItem";

interface RemoveFromListButtonProps {
  listId: string;
  mediaId: string;
  mediaTitle: string;
}

export function RemoveFromListButton({
  listId,
  mediaId,
  mediaTitle,
}: RemoveFromListButtonProps) {
  const { mutate, isPending } = useToggleListItem();

  return (
    <Button
      variant="secondary"
      size="icon-sm"
      aria-label={`Remove ${mediaTitle} from the list`}
      className="rounded-full shadow-sm"
      disabled={isPending}
      onClick={() => mutate({ listId, mediaId, add: false })}
    >
      <X />
    </Button>
  );
}
