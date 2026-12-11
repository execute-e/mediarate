"use client";

import { useSession } from "@/src/entities/session";
import { Button } from "@/src/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/shared/components/ui/dialog";
import { ReportTargetType } from "@/src/shared/const/moderation";
import { ROUTES } from "@/src/shared/const/routes";
import { cn } from "cn";
import { Flag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ReportForm } from "./report-form";

const TARGET_NAMES: Record<ReportTargetType, string> = {
  MEDIA: "title",
  REVIEW: "review",
  LIST: "list",
  USER: "profile",
};

interface ReportButtonProps {
  targetType: ReportTargetType;
  targetId: string;
  // * nobody reports their own content
  ownerUsername?: string;
  // * next to other buttons the icon alone is enough
  showLabel?: boolean;
  className?: string;
}

export function ReportButton({
  targetType,
  targetId,
  ownerUsername,
  showLabel = false,
  className,
}: ReportButtonProps) {
  const session = useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const name = TARGET_NAMES[targetType];

  if (session && session.username === ownerUsername) return null;

  return (
    <>
      <Button
        variant="ghost"
        size={showLabel ? "sm" : "icon-sm"}
        aria-label={`Report this ${name}`}
        title="Report"
        className={cn("text-muted-foreground", className)}
        onClick={() =>
          session ? setOpen(true) : router.push(ROUTES.auth())
        }
      >
        <Flag />
        {showLabel && "Report"}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Report this {name}</DialogTitle>
            <DialogDescription>
              Moderators will check it. A report that turns out to be unfounded
              lowers your rating.
            </DialogDescription>
          </DialogHeader>
          {/* * content unmounts on close, so the form resets by itself */}
          <ReportForm
            targetType={targetType}
            targetId={targetId}
            onDone={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
