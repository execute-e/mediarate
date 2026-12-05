"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { FieldGroup } from "@/src/shared/components/ui/field";
import { FormTextField } from "@/src/shared/components/form/form-text-field";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { ROUTES } from "@/src/shared/const/routes";
import { useRequestPasswordReset } from "../hooks/useRequestPasswordReset";
import {
  ForgotPasswordFormValues,
  forgotPasswordSchema,
} from "../model/forgot-password-schema";

export function ForgotPasswordForm() {
  const { mutate, isPending, isSuccess, error, reset } =
    useRequestPasswordReset();
  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  // * the backend answers the same for any email, so this can't say more
  if (isSuccess) {
    return (
      <div className="flex flex-col gap-4">
        <Typography variant={"p"}>
          If an account with{" "}
          <span className="font-medium break-all">
            {form.getValues("email")}
          </span>{" "}
          exists, we sent it a link to reset the password. The link works for
          1 hour.
        </Typography>
        <Typography variant={"muted"}>
          Can&apos;t find the email? Check the spam folder, or make sure this
          is the email you signed up with.
        </Typography>
        <div className="flex flex-col gap-2">
          <Button variant="outline" onClick={reset}>
            Try another email
          </Button>
          <Button variant="ghost" asChild>
            <Link href={ROUTES.auth()}>Back to log in</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(({ email }) => mutate(email))}>
      <FieldGroup>
        <Typography variant={"muted"}>
          Enter the email you signed up with, and we&apos;ll send you a link to
          set a new password.
        </Typography>
        <FormTextField
          control={form.control}
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="Your email..."
        />

        {error && (
          <Typography variant={"p"} className="text-destructive">
            {capitalize(error.message)}
          </Typography>
        )}

        <Button type="submit" disabled={isPending}>
          Send the link
        </Button>
        <Button variant="ghost" asChild>
          <Link href={ROUTES.auth()}>Back to log in</Link>
        </Button>
      </FieldGroup>
    </form>
  );
}
