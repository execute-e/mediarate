"use client";

import { endBannedSession } from "@/src/shared/api/lib/end-banned-session";
import { useEffect } from "react";

// * the server found out about the ban, but only the browser can drop the cookies
export function EndBannedSessionOnLoad() {
  useEffect(() => {
    void endBannedSession();
  }, []);

  return null;
}
