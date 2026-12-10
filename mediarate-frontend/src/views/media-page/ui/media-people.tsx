import { MediaPerson } from "@/src/entities/media";
import Image from "next/image";

export function MediaPeople({ people }: { people: MediaPerson[] }) {
  return (
    <ul className="-mx-1 flex snap-x gap-4 overflow-x-auto overflow-y-hidden px-1 pb-3">
      {people.map((person, i) => (
        <li
          key={`${person.name}-${i}`}
          className="flex w-28 shrink-0 snap-start flex-col gap-2"
        >
          <div className="relative aspect-2/3 overflow-hidden rounded-xl border bg-muted">
            {/* * initial: stays visible when there is no photo */}
            <span
              aria-hidden
              className="absolute inset-0 flex items-center justify-center font-display text-3xl font-bold text-muted-foreground"
            >
              {person.name.charAt(0)}
            </span>
            {person.imageUrl && (
              <Image
                src={person.imageUrl}
                alt=""
                fill
                sizes="112px"
                className="object-cover"
              />
            )}
          </div>
          <div className="flex flex-col">
            <span className="line-clamp-2 text-sm font-medium">
              {person.name}
            </span>
            {person.role && (
              <span className="line-clamp-2 text-xs text-muted-foreground">
                {person.role}
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
