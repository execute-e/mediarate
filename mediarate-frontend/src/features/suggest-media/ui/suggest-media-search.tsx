"use client";

import { MEDIA_TYPE_SOURCES, MediaType } from "@/src/entities/media";
import { Typography } from "@/src/shared/components/typography";
import { Input } from "@/src/shared/components/ui/input";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import { cn } from "cn";
import { useState } from "react";
import { useSearchMissingMedia } from "../hooks/useSearchMissingMedia";
import { useSuggestMedia } from "../hooks/useSuggestMedia";
import { ExternalMediaItem } from "./external-media-item";

interface SuggestMediaSearchProps {
  type: MediaType;
  initialQuery?: string;
}

export function SuggestMediaSearch({
  type,
  initialQuery = "",
}: SuggestMediaSearchProps) {
  const [query, setQuery] = useState(initialQuery);
  const { data, isLoading, isPlaceholderData, error } = useSearchMissingMedia(
    type,
    query,
  );
  const { mutate, isPending, variables } = useSuggestMedia();

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={`Search on ${MEDIA_TYPE_SOURCES[type]}...`}
        autoFocus
      />

      <div className="max-h-80 overflow-y-auto">
        {isLoading && (
          <Typography variant={"muted"} className="px-3 py-2">
            Searching...
          </Typography>
        )}

        {error && (
          <Typography variant={"p"} className="px-3 py-2 text-destructive">
            {capitalize(error.message)}
          </Typography>
        )}

        {data && (
          <div
            className={cn(
              "transition-opacity",
              isPlaceholderData && "opacity-50 delay-150",
            )}
          >
            {data.length > 0 ? (
              data.map((media) => (
                <ExternalMediaItem
                  key={media.externalId}
                  media={media}
                  isAdding={
                    isPending && variables?.externalId === media.externalId
                  }
                  disabled={isPending}
                  onSelect={() =>
                    mutate({
                      externalId: media.externalId,
                      platform: media.platform,
                      type: media.type,
                    })
                  }
                />
              ))
            ) : (
              <Typography variant={"muted"} className="px-3 py-2">
                Nothing found on {MEDIA_TYPE_SOURCES[type]}
              </Typography>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
