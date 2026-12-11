"use client";

import { AdminReport, resolveReport } from "@/src/entities/admin";
import { Button } from "@/src/shared/components/ui/button";
import { useModerationAction } from "../hooks/useModerationAction";
import { ConfirmButton } from "./confirm-button";

// * what accepting does depends on what was reported
const ACCEPT_EFFECTS: Record<AdminReport["targetType"], string> = {
  MEDIA:
    "The title will be hidden from the whole site. Whoever suggested it loses 50 rating.",
  REVIEW: "The review will be hidden and its author loses 50 rating.",
  LIST: "The list will be hidden and its author loses 50 rating.",
  USER: "The user will be banned and logged out everywhere, and loses 50 rating.",
};

export function ReportActions({ report }: { report: AdminReport }) {
  const { mutate, isPending } = useModerationAction(
    (action: "accept" | "reject") => resolveReport(report.id, action),
    { accept: "Report accepted", reject: "Report rejected" },
  );

  if (report.status !== "PENDING") return null;

  return (
    <div className="flex justify-end gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={() => mutate("reject")}
      >
        Reject
      </Button>
      <ConfirmButton
        label="Accept"
        variant="destructive"
        title="Accept this report?"
        description={`${ACCEPT_EFFECTS[report.targetType]} All pending reports about it are accepted too.`}
        disabled={isPending}
        onConfirm={() => mutate("accept")}
      />
    </div>
  );
}
