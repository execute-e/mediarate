import { BanInfo } from "../../api/lib/ban";
import { getRuleHref, REPORT_REASON_LABELS } from "../../const/moderation";
import { Typography } from "../typography";
import Link from "next/link";

export function BannedMessage({ reason }: Pick<BanInfo, "reason">) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-1 rounded-lg border border-destructive/30 bg-destructive/10 p-3"
    >
      <Typography variant={"p"} className="font-medium text-destructive">
        Your account has been blocked
      </Typography>
      {reason && (
        <Typography variant={"p"} className="text-sm">
          Reason:{" "}
          <Link
            href={getRuleHref(reason)}
            target="_blank"
            className="underline underline-offset-4"
          >
            {REPORT_REASON_LABELS[reason]}
          </Link>
        </Typography>
      )}
    </div>
  );
}
