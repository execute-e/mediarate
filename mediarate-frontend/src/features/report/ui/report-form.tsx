"use client";

import { nestApi } from "@/src/shared/api/instances/nest-api";
import { ApiError } from "@/src/shared/api/lib/api-error";
import { Button } from "@/src/shared/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select";
import { Textarea } from "@/src/shared/components/ui/textarea";
import { BACKEND_ROUTES } from "@/src/shared/const/backend-routes";
import {
  getRuleHref,
  REPORT_COMMENT_MAX_LENGTH,
  REPORT_REASON_LABELS,
  ReportReason,
  ReportTargetType,
} from "@/src/shared/const/moderation";
import { ROUTES } from "@/src/shared/const/routes";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

interface ReportFormProps {
  targetType: ReportTargetType;
  targetId: string;
  onDone: () => void;
}

export function ReportForm({ targetType, targetId, onDone }: ReportFormProps) {
  const [reason, setReason] = useState<ReportReason>();
  const [comment, setComment] = useState("");

  const { mutate, isPending } = useMutation({
    mutationFn: (reason: ReportReason) =>
      nestApi.post(BACKEND_ROUTES.createReport(), {
        json: {
          targetType,
          targetId,
          reason,
          comment: comment.trim() || undefined,
        },
      }),
    onSuccess: () => {
      toast.success("Thanks, your report was sent");
      onDone();
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        toast.info("You have already reported this");
        onDone();
        return;
      }
      toast.error(capitalize(error.message));
    },
  });

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (reason) mutate(reason);
      }}
    >
      <Select
        value={reason ?? ""}
        onValueChange={(value) => setReason(value as ReportReason)}
      >
        <SelectTrigger aria-label="Reason" className="w-full">
          <SelectValue placeholder="Choose a reason" />
        </SelectTrigger>
        <SelectContent position="popper">
          {Object.entries(REPORT_REASON_LABELS).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Link
        href={reason ? getRuleHref(reason) : ROUTES.docsRules()}
        target="_blank"
        className="w-fit text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        {reason
          ? `What counts as "${REPORT_REASON_LABELS[reason]}"?`
          : "Read the rules"}
      </Link>

      <Textarea
        aria-label="Comment"
        placeholder="Anything the moderators should know (optional)"
        maxLength={REPORT_COMMENT_MAX_LENGTH}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        className="max-h-48 wrap-anywhere"
      />

      <Button type="submit" disabled={!reason || isPending}>
        Send report
      </Button>
    </form>
  );
}
