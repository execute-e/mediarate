"use client";

import {
  useSession,
  useSessionActions,
  verifyEmail,
} from "@/src/entities/session";
import { getBanInfo } from "@/src/shared/api/lib/ban";
import { BannedMessage } from "@/src/shared/components/banned-message";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { ROUTES } from "@/src/shared/const/routes";
import { useMutation } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { toast } from "sonner";

interface VerifyEmailStatusProps {
  token: string | undefined;
}

// * the page behind the link from the email: confirms it and logs in
export function VerifyEmailStatus({ token }: VerifyEmailStatusProps) {
  const session = useSession();
  const { setSession } = useSessionActions();
  const router = useRouter();
  const started = useRef(false);

  const { mutate, isError, error } = useMutation({
    mutationFn: verifyEmail,
    onSuccess: (user) => {
      setSession(user);
      toast.success("Email confirmed, welcome to Mediarate!");
      router.replace(ROUTES.home());
    },
  });

  useEffect(() => {
    // * a link works only once, and strict mode runs effects twice in dev
    if (!token || started.current) return;
    started.current = true;
    mutate(token);
  }, [token, mutate]);

  const ban = getBanInfo(error);

  if (ban) {
    return (
      <div className="flex flex-col gap-4">
        <BannedMessage reason={ban.reason} />
        <Button asChild>
          <Link href={ROUTES.auth()}>Log in to appeal</Link>
        </Button>
      </div>
    );
  }

  // * the link opened a second time, e.g. from the email again after confirming
  if ((!token || isError) && session) {
    return (
      <div className="flex flex-col gap-4">
        <Typography variant={"p"}>
          This link has already been used. You&apos;re logged in, so
          there&apos;s nothing else to do.
        </Typography>
        <Button asChild>
          <Link href={ROUTES.home()}>Go to the home page</Link>
        </Button>
      </div>
    );
  }

  if (!token || isError) {
    return (
      <div className="flex flex-col gap-4">
        <Typography variant={"p"}>
          This link is invalid or has expired. Links work once and for 24
          hours.
        </Typography>
        <Typography variant={"muted"}>
          Log in with your username and password, and we&apos;ll offer to send
          a new one.
        </Typography>
        <Button asChild>
          <Link href={ROUTES.auth()}>Go to log in</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Loader2 className="size-4 animate-spin" />
      <Typography variant={"p"}>Confirming your email...</Typography>
    </div>
  );
}
