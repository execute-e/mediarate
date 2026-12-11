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
import { BannedLogin, useLogin } from "../hooks/useLogin";
import { LoginFormValues, loginSchema } from "../model/login-schema";

interface LoginFormProps {
  onUnverified: (username: string) => void;
  onBanned: (login: BannedLogin) => void;
}

export function LoginForm({ onUnverified, onBanned }: LoginFormProps) {
  const {
    mutate: login,
    isPending,
    error,
  } = useLogin({ onUnverified, onBanned });
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  return (
    <form onSubmit={form.handleSubmit((values) => login(values))}>
      <FieldGroup>
        <FormTextField
          control={form.control}
          name="username"
          label="Username"
          autoComplete="username"
          placeholder="Your username..."
        />
        <FormTextField
          control={form.control}
          name="password"
          label="Password"
          autoComplete="current-password"
          type="password"
          placeholder="Your password..."
        />
        <Link
          href={ROUTES.forgotPassword()}
          className="-mt-3 self-end text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Forgot password?
        </Link>

        {error && (
          <Typography variant={"p"} className="text-destructive">
            {capitalize(error.message)}
          </Typography>
        )}

        <Button type="submit" disabled={isPending}>
          Log in
        </Button>
      </FieldGroup>
    </form>
  );
}
