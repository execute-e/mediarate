import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// * false on the server and during hydration, true right after it.
// * for values only the browser knows (time zone, screen): render a neutral
// * version first, so the html from the server matches, then switch
export function useIsHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
