"use client";

import { getSocket, useSocketEvent } from "@/src/shared/api/socket";
import { ACCOUNT_BANNED_CODE } from "@/src/shared/api/lib/ban";
import { endBannedSession } from "@/src/shared/api/lib/end-banned-session";
import { useAuthStore } from "@/src/shared/auth";
import { useEffect } from "react";

// * keeps the tab's websocket open while someone is logged in
export function Realtime() {
  const isLoggedIn = useAuthStore((state) => !!state.accessToken);

  useEffect(() => {
    if (!isLoggedIn) return;

    const socket = getSocket();
    const onError = (error: Error) => {
      if (error.message === ACCOUNT_BANNED_CODE) void endBannedSession();
    };

    socket.on("connect_error", onError);
    socket.connect();

    return () => {
      socket.off("connect_error", onError);
      socket.disconnect();
    };
  }, [isLoggedIn]);

  useSocketEvent("account:banned", () => void endBannedSession());

  return null;
}
