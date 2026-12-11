"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { FieldGroup } from "@/src/shared/components/ui/field";
import { FormTextField } from "@/src/shared/components/form/form-text-field";
import { getBanInfo } from "@/src/shared/api/lib/ban";
import { BannedMessage } from "@/src/shared/components/banned-message";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { ROUTES } from "@/src/shared/const/routes";
import { useResetPassword } from "../hooks/useResetPassword";
import {
  ResetPasswordFormValues,
  resetPasswordSchema,
} from "../model/reset-password-schema";

interface ResetPasswordFormProps {
  token: string | undefined;
}

// * the page behind the link from the email: sets a new password and logs in
export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const { mutate, isPending, error } = useResetPassword();
  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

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

  if (!token) {
    return (
      <div className="flex flex-col gap-4">
        <Typography variant={"p"}>
          This link is incomplete. Open it from the email again, or ask for a
          new one.
        </Typography>
        <Button asChild>
          <Link href={ROUTES.forgotPassword()}>Get a new link</Link>
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={form.handleSubmit(({ password }) =>
        mutate({ token, password }),
      )}
    >
      <FieldGroup>
        <FormTextField
          control={form.control}
          name="password"
          label="New password"
          type="password"
          autoComplete="new-password"
          placeholder="Your new password..."
        />
        <FormTextField
          control={form.control}
          name="confirmPassword"
          label="Repeat the new password"
          type="password"
          autoComplete="new-password"
          placeholder="The same password again..."
        />

        {error && (
          <Typography variant={"p"} className="text-destructive">
            {capitalize(error.message)}
          </Typography>
        )}

        <Button type="submit" disabled={isPending}>
          Change password
        </Button>
        <Typography variant={"muted"}>
          The link works once and for 1 hour.{" "}
          <Link
            href={ROUTES.forgotPassword()}
            className="underline underline-offset-4 hover:text-foreground"
          >
            Get a new link
          </Link>
        </Typography>
      </FieldGroup>
    </form>
  );
}
