const formatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

// * moderators care about the time too. only used on data fetched in the
// * browser, so the server's time zone never shows up
export function formatDateTime(date: string) {
  return formatter.format(new Date(date));
}
