import { io, Socket } from "socket.io-client";
import { useEffect, useRef } from "react";
import { useAuthStore } from "../../auth";
import { NEST_PUBLIC_API_URL } from "../config";
import { refreshAccessToken } from "../instances/nest-api";

let socket: Socket | null = null;

// * one connection per tab, shared by everything that listens
export function getSocket() {
  if (socket) return socket;

  // * the API URL is relative in production (/api/v1/), so it needs a base
  const { origin } = new URL(NEST_PUBLIC_API_URL, window.location.origin);

  const instance = io(origin, {
    path: "/api/v1/socket.io",
    autoConnect: false,
    // * a function, so every reconnect sends the current token
    auth: (cb) => cb({ token: useAuthStore.getState().accessToken }),
  });

  // * socket.io doesn't retry by itself after the server refuses the handshake,
  // * which is what an expired access token looks like
  let refreshed = false;
  instance.on("connect", () => {
    refreshed = false;
  });
  instance.on("connect_error", async (error) => {
    if (error.message !== "UNAUTHORIZED" || refreshed) return;
    refreshed = true;
    if (await refreshAccessToken()) instance.connect();
  });

  socket = instance;
  return socket;
}

export function useSocketEvent<T>(event: string, handler: (payload: T) => void) {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    const instance = getSocket();
    const listener = (payload: T) => handlerRef.current(payload);
    instance.on(event, listener);
    return () => {
      instance.off(event, listener);
    };
  }, [event]);
}
