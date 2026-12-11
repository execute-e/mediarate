import { ROUTES } from "@/src/shared/const/routes";
import Image from "next/image";
import Link from "next/link";
import tmdbLogo from "../assets/tmdb-logo.svg";

export function Footer() {
  return (
    <footer className="mt-16 w-full border-t bg-muted/60">
      <div className="mx-auto flex max-w-370 flex-col gap-2 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
          <Link href={ROUTES.home()} className="font-semibold text-foreground">
            Mediarate
          </Link>
          <Link
            href={ROUTES.docsRules()}
            className="underline underline-offset-4 hover:text-foreground"
          >
            Rules
          </Link>
        </div>
        {/* * TMDB's terms require crediting them when using their API,
            with one of their approved logos, less prominent than ours */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <a
            href="https://www.themoviedb.org"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0"
          >
            <Image
              src={tmdbLogo}
              alt="TMDB"
              className="h-3 w-auto"
              unoptimized
            />
          </a>
          <p>
            Movie and TV data from{" "}
            <a
              href="https://www.themoviedb.org"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-foreground"
            >
              TMDB
            </a>
            . This product uses the TMDB API but is not endorsed or certified by
            TMDB.
          </p>
          <p>
            Manga and light novel data from{" "}
            <a
              href="https://anilist.co"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-foreground"
            >
              AniList
            </a>
            .
          </p>
          <p>
            Book data from{" "}
            <a
              href="https://openlibrary.org"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-foreground"
            >
              Open Library
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
