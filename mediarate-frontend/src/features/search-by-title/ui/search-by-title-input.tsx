"use client";

import { Input } from "@/src/shared/components/ui/input";
import { Typography } from "@/src/shared/components/typography";
import { ROUTES } from "@/src/shared/const/routes";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { cn } from "cn";
import Link from "next/link";
import { useState } from "react";
import { useSearchByTitle } from "../hooks/useSearchByTitle";
import { SearchResultItem } from "./search-result-item";

interface SearchByTitleInputProps {
  className?: string;
  autoFocus?: boolean;
}

export function SearchByTitleInput({
  className,
  autoFocus,
}: SearchByTitleInputProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const { data, isLoading, isPlaceholderData, error, isQueryValid } =
    useSearchByTitle(query);

  return (
    <div
      className={cn("relative w-full sm:w-48 lg:w-64", className)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setIsOpen(false);
      }}
    >
      <Input
        type="search"
        autoFocus={autoFocus}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={(e) => e.key === "Escape" && setIsOpen(false)}
        placeholder="Search by title..."
      />

      {isOpen && isQueryValid && (
        <div
          onMouseDown={(e) => e.preventDefault()}
          className="absolute top-full right-0 z-50 mt-1 flex max-h-96 w-full min-w-64 flex-col overflow-y-auto rounded-lg border bg-popover text-popover-foreground shadow-md"
        >
          {isLoading && (
            <Typography variant={"p"} className="p-3 text-muted-foreground">
              Searching...
            </Typography>
          )}

          {error && (
            <Typography variant={"p"} className="p-3 text-destructive">
              {capitalize(error.message)}
            </Typography>
          )}

          {data && (
            <div
              className={cn(
                "flex flex-col transition-opacity",
                isPlaceholderData && "opacity-50 delay-150",
              )}
            >
              {data.length > 0 ? (
                data.map((media) => (
                  <SearchResultItem
                    key={media.id}
                    media={media}
                    onSelect={() => setIsOpen(false)}
                  />
                ))
              ) : (
                <Typography variant={"p"} className="p-3 text-muted-foreground">
                  Nothing found
                </Typography>
              )}
            </div>
          )}

          {(data || error) && (
            <div className="border-t p-3 text-sm">
              <Typography variant={"p"} className="text-muted-foreground">
                {"Didn't find the media?"}
              </Typography>
              <Link
                href={ROUTES.discover()}
                onClick={() => setIsOpen(false)}
                className="font-medium underline underline-offset-4"
              >
                Go to discover
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
