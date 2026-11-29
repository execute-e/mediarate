import { Typography } from "@/src/shared/components/typography";
import { Button } from "@/src/shared/components/ui/button";
import { ROUTES } from "@/src/shared/const/routes";
import { LatestReviews } from "@/src/widgets/latest-reviews";
import { MediaShelf } from "@/src/widgets/media-shelf";
import Link from "next/link";

export function HomePage() {
  return (
    <div className="mt-5 flex flex-col gap-12">
      <section className="relative overflow-hidden rounded-2xl border bg-card px-6 py-12 sm:px-12 sm:py-16">
        {/* decorative glow built from theme tokens, so it follows light/dark */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-linear-to-br from-primary/20 via-transparent to-rating/10"
        />
        <div className="relative flex max-w-2xl flex-col gap-4">
          <Typography variant={"h1"}>Rate what you watch</Typography>
          <Typography variant={"lead"}>
            Discover movies and TV shows, rate them from 1 to 10 and see what
            other people think.
          </Typography>
          <div className="mt-2 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link href={ROUTES.discoverByType("movie")}>Browse movies</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href={ROUTES.discoverByType("tv")}>Browse TV shows</Link>
            </Button>
          </div>
        </div>
      </section>

      <MediaShelf type="MOVIE" />
      <MediaShelf type="TV" />
      <LatestReviews />
    </div>
  );
}
