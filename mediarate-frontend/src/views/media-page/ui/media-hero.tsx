import {
  formatRating,
  getReleaseYear,
  isUnoptimizedImage,
  Media,
  MEDIA_TYPE_LABELS,
  MEDIA_TYPE_SOURCES,
  MediaExtras,
} from "@/src/entities/media";
import { AddToListButton } from "@/src/features/add-to-list";
import { MediaStatusSelect } from "@/src/features/set-media-status";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { Star } from "lucide-react";
import Image from "next/image";

export const REVIEW_SECTION_ID = "your-review";

// * the facts that say how big the thing is, shown next to the year
const SIZE_FACTS: Record<string, (value: string) => string> = {
  Runtime: (v) => v,
  Seasons: (v) => `${v} ${v === "1" ? "season" : "seasons"}`,
  Volumes: (v) => `${v} ${v === "1" ? "volume" : "volumes"}`,
  Pages: (v) => `${v} pages`,
};

// * the hero is violet in both themes, so its controls don't follow the theme
const LIGHT_CONTROL_CLASS =
  "h-9 border-transparent bg-white text-zinc-900 hover:bg-white/90 hover:text-zinc-900 data-placeholder:text-zinc-700 aria-expanded:bg-white aria-expanded:text-zinc-900 dark:border-transparent dark:bg-white dark:hover:bg-white/90 [&_svg]:!text-zinc-600";

interface MediaHeroProps {
  media: Media;
  extras?: MediaExtras;
}

export function MediaHero({ media, extras }: MediaHeroProps) {
  const rating = formatRating(media.averageRating);
  const externalRating = formatRating(media.externalRating);
  const meta = [
    getReleaseYear(media.releaseDate),
    ...(extras?.facts ?? []).map((f) => SIZE_FACTS[f.label]?.(f.value)),
  ].filter(Boolean);

  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-hero px-5 py-8 text-white sm:px-12 sm:py-12">
      {/* * the backdrop is tinted by the violet underneath: a flat duotone, no gradient */}
      {extras?.backdropUrl && (
        <Image
          src={extras.backdropUrl}
          alt=""
          fill
          // * it is dimmed to 30%, so phones don't need a sharp (and heavy) one
          sizes="(min-width: 1480px) 1400px, (min-width: 768px) 100vw, 50vw"
          loading="eager"
          // * blending and fading a large image is costly for a phone's gpu
          className="-z-10 object-cover opacity-30 duration-700 pointer-fine:animate-in pointer-fine:mix-blend-luminosity pointer-fine:fade-in"
        />
      )}
      <span
        aria-hidden
        className="absolute -top-20 right-16 -z-10 size-36 rounded-full bg-pop"
      />
      <span
        aria-hidden
        className="absolute -right-14 -bottom-20 -z-10 size-52 rounded-full bg-coral"
      />
      {/* * film-strip perforations, as on the home page */}
      <div
        aria-hidden
        className="absolute inset-y-0 left-0 hidden w-6 flex-col justify-around border-r border-dashed border-white/30 py-3 sm:flex"
      >
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className="mx-auto h-3 w-2 rounded-xs bg-background" />
        ))}
      </div>

      <div className="flex flex-col items-center gap-8 md:flex-row md:items-center md:gap-12 md:pl-4">
        <div className="reveal w-44 shrink-0 sm:w-60 lg:w-64">
          <div className="relative aspect-2/3 -rotate-3 overflow-hidden rounded-xl bg-muted shadow-2xl shadow-black/40 ring-4 ring-white transition-[rotate] duration-500 ease-(--ease-out-expo) hover:rotate-0">
            {/* * behind the cover: visible while it loads, fails or is missing */}
            <span
              aria-hidden
              className="absolute inset-0 flex items-center justify-center p-4 text-center font-display text-lg text-muted-foreground"
            >
              {media.title}
            </span>
            {media.imageUrl && (
              <Image
                src={media.imageUrl}
                unoptimized={isUnoptimizedImage(media.imageUrl)}
                alt={media.title}
                fill
                sizes="(min-width: 1024px) 256px, 240px"
                loading="eager"
                className="object-cover text-transparent"
              />
            )}
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col items-center gap-5 text-center md:items-start md:text-left">
          <div className="reveal flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-white/85 [--i:1] md:justify-start">
            <span className="rounded-full bg-pop px-3 py-1 text-xs font-semibold tracking-wide text-pop-foreground uppercase">
              {MEDIA_TYPE_LABELS[media.type].singular}
            </span>
            {meta.map((item, i) => (
              <span key={i} className="font-medium">
                {item}
              </span>
            ))}
          </div>

          <div className="reveal flex flex-col gap-2 [--i:2]">
            <Typography
              variant={"h1"}
              className="text-balance wrap-anywhere sm:text-[clamp(2.25rem,1.25rem+2.5vw,3.75rem)]"
            >
              {media.title}
            </Typography>
            {extras?.originalTitle && (
              <p className="text-white/70">{extras.originalTitle}</p>
            )}
            {extras?.tagline && (
              <p className="max-w-xl text-lg text-white/85 italic">
                {extras.tagline}
              </p>
            )}
          </div>

          {!!extras?.genres.length && (
            <ul
              aria-label="Genres"
              className="flex flex-wrap justify-center gap-2 md:justify-start"
            >
              {extras.genres.map((genre) => (
                <li
                  key={genre}
                  className="rounded-full border border-white/40 px-3 py-1 text-xs font-medium"
                >
                  {genre}
                </li>
              ))}
            </ul>
          )}

          <div className="reveal flex flex-wrap justify-center gap-3 [--i:3] md:justify-start">
            <Score
              label="Mediarate"
              value={rating}
              caption={
                media.ratingCount > 0
                  ? `${media.ratingCount} ${media.ratingCount === 1 ? "rating" : "ratings"}`
                  : "No ratings yet"
              }
              highlighted
            />
            <Score
              label={MEDIA_TYPE_SOURCES[media.type]}
              value={externalRating}
              caption="out of 10"
            />
          </div>

          <div className="reveal flex flex-wrap items-center justify-center gap-3 [--i:4] md:justify-start">
            <Button
              size="lg"
              className="h-9 bg-pop text-pop-foreground hover:bg-pop/90"
              asChild
            >
              <a href={`#${REVIEW_SECTION_ID}`}>
                <Star />
                Rate it
              </a>
            </Button>
            <MediaStatusSelect
              mediaId={media.id}
              className={LIGHT_CONTROL_CLASS}
            />
            <AddToListButton
              mediaId={media.id}
              className={LIGHT_CONTROL_CLASS}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

interface ScoreProps {
  label: string;
  value: string | null;
  caption: string;
  highlighted?: boolean;
}

function Score({ label, value, caption, highlighted = false }: ScoreProps) {
  return (
    <div
      className={
        highlighted
          ? "flex min-w-32 flex-col rounded-2xl bg-white px-4 py-3 text-zinc-900 shadow-lg shadow-black/20"
          : "flex min-w-32 flex-col rounded-2xl border border-white/40 px-4 py-3"
      }
    >
      <span className="text-xs font-medium tracking-wide uppercase opacity-70">
        {label}
      </span>
      <span className="font-display text-3xl font-bold">
        <span
          aria-hidden
          className={highlighted ? "text-amber-500" : "text-pop"}
        >
          ★
        </span>{" "}
        {value ?? "—"}
      </span>
      <span className="text-xs opacity-70">{caption}</span>
    </div>
  );
}
