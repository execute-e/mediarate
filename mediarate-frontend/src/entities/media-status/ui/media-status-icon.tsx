import { cn } from "cn";
import {
  CircleCheck,
  CircleOff,
  CirclePause,
  CirclePlay,
  Clock,
  LucideIcon,
} from "lucide-react";
import { MediaStatusType } from "../model/types";

// * Record<MediaStatusType, ...> makes TS demand an entry for every new status
const STATUS_ICONS: Record<
  MediaStatusType,
  { icon: LucideIcon; className: string }
> = {
  PLANNED: { icon: Clock, className: "text-sky-500" },
  IN_PROGRESS: { icon: CirclePlay, className: "text-violet-500" },
  ON_HOLD: { icon: CirclePause, className: "text-amber-500" },
  DROPPED: { icon: CircleOff, className: "text-red-500" },
  COMPLETED: { icon: CircleCheck, className: "text-emerald-500" },
};

interface MediaStatusIconProps {
  status: MediaStatusType;
  className?: string;
}

export function MediaStatusIcon({ status, className }: MediaStatusIconProps) {
  const { icon: Icon, className: color } = STATUS_ICONS[status];
  return <Icon aria-hidden className={cn("size-4", color, className)} />;
}
