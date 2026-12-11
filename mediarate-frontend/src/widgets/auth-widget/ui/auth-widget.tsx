"use client";

import { BanNotice } from "@/src/features/appeal";
import { BannedLogin, LoginForm } from "@/src/features/login";
import { RegisteredUser, RegisterForm } from "@/src/features/register";
import { CheckEmailNotice } from "@/src/features/verify-email";
import { Typography } from "@/src/shared/components/typography";
import { Card, CardContent, CardHeader } from "@/src/shared/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/ui/tabs";
import { useState } from "react";

const TITLES = {
  login: "Log in to your account",
  register: "Create your account",
} as const;

type AuthTab = keyof typeof TITLES;

function isAuthTab(value: string): value is AuthTab {
  return value in TITLES;
}

// * an account that waits for the link from the email:
// * right after the signup (email known) or after a login attempt (only username)
type Unconfirmed = Pick<RegisteredUser, "username"> & { email?: string };

interface AuthWidgetProps {
  // * got here because the account was blocked while logged in
  wasBlocked?: boolean;
}

export function AuthWidget({ wasBlocked = false }: AuthWidgetProps) {
  const [tab, setTab] = useState<AuthTab>("login");
  const [unconfirmed, setUnconfirmed] = useState<Unconfirmed | null>(null);

  const [banned, setBanned] = useState<BannedLogin | null>(null);

  if (banned) {
    return (
      <Card className="w-full max-w-md">
        <CardContent>
          <BanNotice {...banned} onBack={() => setBanned(null)} />
        </CardContent>
      </Card>
    );
  }

  if (unconfirmed) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <Typography variant={"h2"}>Check your email</Typography>
        </CardHeader>
        <CardContent>
          <CheckEmailNotice
            username={unconfirmed.username}
            email={unconfirmed.email}
            onBack={() => {
              setUnconfirmed(null);
              setTab("login");
            }}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <Typography variant={"h2"}>{TITLES[tab]}</Typography>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {wasBlocked && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm"
          >
            Your account has been blocked. Log in to see the reason or to
            appeal.
          </div>
        )}
        <Tabs
          value={tab}
          onValueChange={(value) => isAuthTab(value) && setTab(value)}
        >
          <TabsList className="self-center">
            <TabsTrigger value="login">Log In</TabsTrigger>
            <TabsTrigger value="register">Register</TabsTrigger>
          </TabsList>
          <TabsContent value="login">
            <LoginForm
              onUnverified={(username) => setUnconfirmed({ username })}
              onBanned={setBanned}
            />
          </TabsContent>
          <TabsContent value="register">
            <RegisterForm onRegistered={setUnconfirmed} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
