import { ReactNode } from "react";
import { Typography } from "../typography";

interface StatusScreenProps {
  // * the big word above the title, like "404"
  code: string;
  title: string;
  description: string;
  // * buttons and links under the text
  children: ReactNode;
}

// * a full page message: not found, something broke
export function StatusScreen({
  code,
  title,
  description,
  children,
}: StatusScreenProps) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 py-12 text-center">
      {/* isolate: keeps the marker line behind the text, not behind the page */}
      <p
        aria-hidden
        className="isolate font-display text-7xl leading-none font-bold tracking-tight text-primary sm:text-9xl"
      >
        <span className="marker">{code}</span>
      </p>
      <Typography variant="h1" className="mt-2">
        {title}
      </Typography>
      <Typography variant="muted" className="max-w-md">
        {description}
      </Typography>
      <div className="mt-2 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}
