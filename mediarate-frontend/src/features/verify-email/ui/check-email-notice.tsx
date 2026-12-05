"use client";

import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { useResendVerification } from "../hooks/useResendVerification";
import { RESEND_COOLDOWN_SECONDS } from "../const/verify-email-const";

interface CheckEmailNoticeProps {
  username: string;
  // * known right after the signup. on login only the username is known
  email?: string;
  onBack: () => void;
}

export function CheckEmailNotice({
  username,
  email,
  onBack,
}: CheckEmailNoticeProps) {
  const justRegistered = email !== undefined;
  const { resend, isPending, secondsLeft } = useResendVerification(
    username,
    justRegistered ? RESEND_COOLDOWN_SECONDS : 0,
  );

  return (
    <div className="flex flex-col gap-4">
      {justRegistered ? (
        <Typography variant={"p"}>
          We sent a confirmation link to{" "}
          <span className="font-medium break-all">{email}</span>. Open it to
          finish creating your account. The link works for 24 hours.
        </Typography>
      ) : (
        <Typography variant={"p"}>
          Your email isn&apos;t confirmed yet. Open the link from the email we
          sent when you signed up, or get a new one.
        </Typography>
      )}

      <Typography variant={"muted"}>
        Can&apos;t find the email? Check the spam folder.
      </Typography>

      <div className="flex flex-col gap-2">
        <Button
          variant="outline"
          onClick={resend}
          disabled={isPending || secondsLeft > 0}
        >
          {secondsLeft > 0
            ? `Send the link again in ${secondsLeft}s`
            : "Send the link again"}
        </Button>
        <Button variant="ghost" onClick={onBack}>
          Back to log in
        </Button>
      </div>
    </div>
  );
}
