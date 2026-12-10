"use client";

import {
  formatRating,
  isUnoptimizedImage,
  useRandomTopMedia,
} from "@/src/entities/media";
import { ROUTES } from "@/src/shared/const/routes";
import { cn } from "cn";
import Image from "next/image";
import Link from "next/link";
import { type CSSProperties } from "react";

// * how each poster of the fan sits: rotation and shift from the center
const FAN = [
  { rotate: "-9deg", x: "-62%", y: "14px", z: 1 },
  { rotate: "0deg", x: "0%", y: "-10px", z: 3 },
  { rotate: "9deg", x: "62%", y: "14px", z: 2 },
];

// * three random posters from the top 100 of all media, fanned out; real data,
// * so every poster is a link
export function HeroPosters() {
  const { data: items } = useRandomTopMedia();

  if (!items || items.length < FAN.length) return null;

  return (
    <div
      aria-label="Top rated media"
      className="relative hidden h-full min-h-80 flex-1 lg:block"
    >
      {items.map((media, i) => {
        const rating = formatRating(media.averageRating);

        return (
          // * the wrapper only positions; the entrance animation lives on the
          // * inner element, because an animation's `transform` would otherwise
          // * override the position and stack all posters in one spot
          <div
            key={media.id}
            className="absolute top-1/2 left-1/2 w-36 transition-[scale] duration-500 ease-(--ease-out-expo) hover:z-10 hover:scale-105 xl:w-40"
            style={
              {
                zIndex: FAN[i].z,
                transform: `translate(calc(-50% + ${FAN[i].x}), calc(-50% + ${FAN[i].y})) rotate(${FAN[i].rotate})`,
              } as CSSProperties
            }
          >
            <Link
              href={ROUTES.media(media.id)}
              className="reveal relative block aspect-2/3 overflow-hidden rounded-xl bg-white shadow-2xl shadow-black/40 ring-4 ring-white outline-none focus-visible:ring-pop"
              style={{ "--i": i + 3 } as CSSProperties}
            >
              {media.imageUrl && (
                <Image
                  src={media.imageUrl}
                  unoptimized={isUnoptimizedImage(media.imageUrl)}
                  alt={media.title}
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              )}
              {rating && (
                // * the right poster's left corner is covered by the middle one
                <span
                  className={cn(
                    "absolute bottom-2 rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-zinc-900 shadow",
                    i === FAN.length - 1 ? "right-2" : "left-2",
                  )}
                >
                  <span aria-hidden className="text-amber-600">
                    ★
                  </span>{" "}
                  {rating}
                </span>
              )}
            </Link>
          </div>
        );
      })}
    </div>
  );
}
