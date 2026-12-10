"use client";

import { useSession } from "@/src/entities/session";
import {
  MEDIA_STATUSES,
  MEDIA_STATUS_LABELS,
  MediaStatusIcon,
  MediaStatusType,
} from "@/src/entities/media-status";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select";
import { cn } from "cn";
import { useChangeMyStatus } from "../hooks/useChangeMyStatus";
import { useMyStatus } from "../hooks/useMyStatus";

const NO_STATUS = "none";

interface MediaStatusSelectProps {
  mediaId: string;
  className?: string;
}

export function MediaStatusSelect({ mediaId, className }: MediaStatusSelectProps) {
  const session = useSession();
  const { status, isLoading } = useMyStatus(mediaId, !!session);
  const { mutate, isPending } = useChangeMyStatus(mediaId);

  // * guests have nothing to track, the review block below already asks them to log in
  if (!session) return null;

  return (
    <Select
      // * "" shows the placeholder while no status is set
      value={status?.status ?? ""}
      onValueChange={(value) =>
        mutate(value === NO_STATUS ? null : (value as MediaStatusType))
      }
      disabled={isLoading || isPending}
    >
      <SelectTrigger className={cn("w-44", className)} aria-label="Your status">
        <SelectValue placeholder="Change status" />
      </SelectTrigger>
      <SelectContent>
        {MEDIA_STATUSES.map((value) => (
          <SelectItem key={value} value={value}>
            <MediaStatusIcon status={value} />
            {MEDIA_STATUS_LABELS[value]}
          </SelectItem>
        ))}
        {status && (
          <>
            <SelectSeparator />
            <SelectItem value={NO_STATUS}>Remove status</SelectItem>
          </>
        )}
      </SelectContent>
    </Select>
  );
}
