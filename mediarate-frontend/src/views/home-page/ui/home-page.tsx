import {
  MEDIA_TYPE_LABELS,
  MEDIA_NAV,
  MEDIA_TYPES,
} from "@/src/entities/media";
import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { LatestReviews } from "@/src/widgets/latest-reviews";
import { MediaShelf } from "@/src/widgets/media-shelf";
import Link from "next/link";
import { HeroPosters } from "./hero-posters";

const MEDIA_TYPE_NAMES = MEDIA_TYPES.map(
  (t) => MEDIA_TYPE_LABELS[t].pluralLower,
);

// * "movies, TV shows, manga, light novels and books"
const MEDIA_TYPES_SENTENCE = new Intl.ListFormat("en-GB", {
  type: "conjunction",
}).format(MEDIA_TYPE_NAMES);

const HERO_BUTTON_CLASS = {
  primary: "bg-pop text-pop-foreground hover:bg-pop/90",
  secondary:
    "border-white/50 bg-transparent text-white hover:bg-white/15 hover:text-white dark:border-white/50 dark:bg-transparent dark:hover:bg-white/15",
};

export function HomePage() {
  return (
    <div className="mt-5 flex flex-col gap-14">
      <section className="relative flex items-center gap-8 overflow-hidden rounded-3xl bg-hero px-6 py-12 text-white sm:px-14 sm:py-20">
        {/* * flat shapes instead of gradients: a sun and a coral half-circle */}
        <span
          aria-hidden
          className="absolute -top-16 right-1/3 size-40 rounded-full bg-pop"
        />
        <span
          aria-hidden
          className="absolute -right-10 -bottom-14 size-52 rounded-full bg-coral"
        />
        {/* * film-strip perforations along the left edge */}
        <div
          aria-hidden
          className="absolute inset-y-0 left-0 hidden w-6 flex-col justify-around border-r border-dashed border-white/30 py-3 sm:flex"
        >
          {Array.from({ length: 9 }, (_, i) => (
            <span
              key={i}
              className="mx-auto h-3 w-2 rounded-xs bg-background"
            />
          ))}
        </div>

        <div className="relative flex max-w-2xl flex-1 flex-col gap-5">
          <span className="reveal w-fit rounded-full border border-white/40 px-3 py-1 text-xs font-medium tracking-wide uppercase">
            {MEDIA_TYPES.map((t) => MEDIA_TYPE_LABELS[t].plural).join(" · ")} ·
            Your taste
          </span>
          <Typography
            variant={"h1"}
            className="reveal [--i:1] text-balance sm:text-[clamp(2.75rem,1.5rem+3vw,4.25rem)]"
          >
            Rate what you{" "}
            <span className="marker isolate text-white">enjoy</span>
          </Typography>
          <Typography variant={"lead"} className="reveal text-white/80 [--i:2]">
            Discover {MEDIA_TYPES_SENTENCE}, rate them from 1 to 10 and see what
            other people think.
          </Typography>
          <div className="reveal mt-2 flex flex-wrap gap-3 [--i:3]">
            {MEDIA_NAV.map(({ type, href }, i) => (
              <Button
                key={type}
                size="lg"
                variant={i === 0 ? "default" : "outline"}
                className={
                  i === 0
                    ? HERO_BUTTON_CLASS.primary
                    : HERO_BUTTON_CLASS.secondary
                }
                asChild
              >
                <Link href={href}>
                  Browse {MEDIA_TYPE_LABELS[type].pluralLower}
                </Link>
              </Button>
            ))}
          </div>
        </div>

        <HeroPosters />
      </section>

      {MEDIA_TYPES.map((type) => (
        <MediaShelf key={type} type={type} />
      ))}
      <LatestReviews />
    </div>
  );
}
