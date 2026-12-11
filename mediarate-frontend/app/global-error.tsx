"use client";

import { ErrorScreen } from "@/src/shared/components/status-screen";
import { useEffect } from "react";
import "./globals.css";

// * the root layout itself failed, so this replaces the whole document
export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col justify-center">
        <title>Something went wrong</title>
        <ErrorScreen onRetry={retry} />
      </body>
    </html>
  );
}
