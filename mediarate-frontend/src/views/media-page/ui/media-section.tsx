import { Typography } from "@/src/shared/components/typography";
import { ReactNode } from "react";

interface MediaSectionProps {
  title: string;
  children: ReactNode;
}

export function MediaSection({ title, children }: MediaSectionProps) {
  return (
    <section className="flex min-w-0 flex-col gap-4">
      <Typography variant={"h3"} className="flex items-center gap-3">
        <span aria-hidden className="h-5 w-1 rounded-full bg-primary" />
        {title}
      </Typography>
      {children}
    </section>
  );
}
