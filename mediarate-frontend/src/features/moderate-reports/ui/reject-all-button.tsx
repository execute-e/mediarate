"use client";

import { rejectAllReports, ReportTargetType } from "@/src/entities/admin";
import { useModerationAction } from "../hooks/useModerationAction";
import { ConfirmButton } from "./confirm-button";

export function RejectAllButton({
  type,
  id,
}: {
  type: ReportTargetType;
  id: string;
}) {
  const { mutate, isPending } = useModerationAction(
    () => rejectAllReports(type, id),
    { rejectAll: "All reports rejected" },
  );

  return (
    <ConfirmButton
      label="Reject all"
      variant="destructive"
      title="Reject all pending reports?"
      description="Everyone who reported this loses 10 rating. This can't be undone."
      disabled={isPending}
      onConfirm={() => mutate("rejectAll")}
    />
  );
}
