"use client";

import { ErrorScreen } from "@/src/shared/components/status-screen";
import { useEffect } from "react";

// * an error while rendering a page, the header and the sidebar stay in place
export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <ErrorScreen onRetry={retry} />;
}
