"use client";

import { nestApi } from "@/src/shared/api/instances/nest-api";
import { ApiError } from "@/src/shared/api/lib/api-error";
import { BanInfo } from "@/src/shared/api/lib/ban";
import { BannedMessage } from "@/src/shared/components/banned-message";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { BACKEND_ROUTES } from "@/src/shared/const/backend-routes";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { AppealForm } from "./appeal-form";

interface BanNoticeProps extends BanInfo {
  // * a banned user has no session, the appeal is signed with these instead
  username: string;
  password: string;
  onBack: () => void;
}

export function BanNotice({
  reason,
  appealStatus,
  username,
  password,
  onBack,
}: BanNoticeProps) {
  const [isWriting, setIsWriting] = useState(false);
  const [status, setStatus] = useState(appealStatus);

  const { mutate, isPending } = useMutation({
    mutationFn: (text: string) =>
      nestApi.post(BACKEND_ROUTES.createBanAppeal(), {
        json: { username, password, text },
      }),
    onSuccess: () => setStatus("PENDING"),
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        setStatus("PENDING");
        return;
      }
      toast.error(capitalize(error.message));
    },
  });

  return (
    <div className="flex flex-col gap-4">
      <BannedMessage reason={reason} />

      {status === "PENDING" && (
        <Typography variant={"p"}>
          Your appeal has been sent and is waiting for a moderator. Try to log in
          later.
        </Typography>
      )}

      {status === "REJECTED" && (
        <Typography variant={"p"}>
          Your appeal was rejected. The block stays.
        </Typography>
      )}

      {!status &&
        (isWriting ? (
          <AppealForm onSubmit={mutate} isPending={isPending} />
        ) : (
          <Button onClick={() => setIsWriting(true)}>Appeal</Button>
        ))}

      <Button variant="outline" onClick={onBack}>
        Back to log in
      </Button>
    </div>
  );
}
