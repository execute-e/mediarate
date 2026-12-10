"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

interface MediaTrailerProps {
  youtubeId: string;
  title: string;
  previewUrl: string | null;
}

// * YouTube is loaded only after a click: no third-party scripts or cookies
// * for everyone who just opens the page
export function MediaTrailer({
  youtubeId,
  title,
  previewUrl,
}: MediaTrailerProps) {
  const [isPlaying, setPlaying] = useState(false);

  return (
    <div className="relative aspect-video w-full max-w-3xl overflow-hidden rounded-2xl bg-hero">
      {isPlaying ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?autoplay=1`}
          title={`${title} trailer`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label="Play trailer"
          className="group absolute inset-0 flex items-center justify-center outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
        >
          {previewUrl && (
            <Image
              src={previewUrl}
              alt=""
              fill
              sizes="(min-width: 768px) 768px, 100vw"
              className="object-cover opacity-70 transition-[opacity,scale] duration-500 ease-(--ease-out-expo) group-hover:scale-105 group-hover:opacity-90"
            />
          )}
          <span className="relative flex size-16 items-center justify-center rounded-full bg-pop text-pop-foreground shadow-xl transition-transform duration-300 ease-(--ease-spring) group-hover:scale-110">
            <Play className="size-7 translate-x-0.5 fill-current" />
          </span>
        </button>
      )}
    </div>
  );
}
