import { MediaExtras } from "@/src/entities/media";
import { Typography } from "@/src/shared/components/typography";
import { ExternalLink } from "lucide-react";

interface MediaFactsProps {
  releaseDate: string | null;
  // * Open Library and some AniList entries know only the year
  showFullDate: boolean;
  extras: MediaExtras;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  // * the date has no time, a local zone could shift it by a day
  timeZone: "UTC",
});

export function MediaFacts({
  releaseDate,
  showFullDate,
  extras,
}: MediaFactsProps) {
  const facts = [
    ...(releaseDate && showFullDate
      ? [
          {
            label: "Release date",
            value: dateFormat.format(new Date(releaseDate)),
          },
        ]
      : []),
    ...extras.facts,
  ];

  if (facts.length === 0 && extras.links.length === 0) return null;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
      <Typography variant={"h4"}>Details</Typography>
      <dl className="flex flex-col divide-y">
        {facts.map((fact) => (
          <div
            key={fact.label}
            className="flex justify-between gap-4 py-2.5 text-sm first:pt-0"
          >
            <dt className="shrink-0 text-muted-foreground">{fact.label}</dt>
            <dd className="text-right font-medium wrap-anywhere">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
      {extras.links.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {extras.links.map((link) => (
            <li key={link.label}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent"
              >
                {link.label}
                <ExternalLink className="size-3" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
