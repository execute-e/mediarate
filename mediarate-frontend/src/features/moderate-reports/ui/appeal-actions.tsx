"use client";

import { AdminAppeal, resolveAppeal } from "@/src/entities/admin";
import { useModerationAction } from "../hooks/useModerationAction";
import { ConfirmButton } from "./confirm-button";

export function AppealActions({ appeal }: { appeal: AdminAppeal }) {
  const { mutate, isPending } = useModerationAction(
    (action: "approve" | "reject") => resolveAppeal(appeal.id, action),
    { approve: "Appeal approved", reject: "Appeal rejected" },
  );

  if (appeal.status !== "PENDING") return null;

  const restored =
    appeal.sanction.targetType === "USER"
      ? "The user will be unbanned"
      : "The content will be visible again";

  return (
    <div className="flex justify-end gap-2">
      <ConfirmButton
        label="Reject"
        variant="destructive"
        title="Reject this appeal?"
        description="The decision stays in force and can't be appealed again."
        disabled={isPending}
        onConfirm={() => mutate("reject")}
      />
      <ConfirmButton
        label="Approve"
        title="Approve this appeal?"
        description={`${restored} and the rating penalty is returned.`}
        disabled={isPending}
        onConfirm={() => mutate("approve")}
      />
    </div>
  );
}
