declare global {
  interface Window {
    umami?: { track: (event: string, data?: Record<string, unknown>) => void };
  }
}

export type AnalyticsEvent = "signup" | "login" | "review_saved";

// * a no-op when the script isn't loaded (dev, blocked by an ad blocker)
export function trackEvent(event: AnalyticsEvent) {
  if (typeof window === "undefined") return;
  window.umami?.track(event);
}
