"use client";

import { LoginForm } from "@/src/features/login";
import { RegisterForm } from "@/src/features/register";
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

export function AuthWidget() {
  const [tab, setTab] = useState<AuthTab>("login");

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <Typography variant={"h2"}>{TITLES[tab]}</Typography>
      </CardHeader>
      <CardContent>
        <Tabs
          value={tab}
          onValueChange={(value) => isAuthTab(value) && setTab(value)}
        >
          <TabsList className="self-center">
            <TabsTrigger value="login">Log In</TabsTrigger>
            <TabsTrigger value="register">Register</TabsTrigger>
          </TabsList>
          <TabsContent value="login">
            <LoginForm />
          </TabsContent>
          <TabsContent value="register">
            <RegisterForm />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
