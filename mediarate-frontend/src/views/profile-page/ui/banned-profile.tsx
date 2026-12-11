import { Typography } from "@/src/shared/components/typography";

// * nothing of a blocked account is shown, only that it was blocked
export function BannedProfile({ username }: { username: string }) {
  return (
    <div className="mt-5 flex flex-col gap-12 sm:gap-15">
      <div className="relative aspect-3/1 max-h-70 w-full rounded-sm border border-border bg-muted bg-[repeating-linear-gradient(-45deg,transparent_0_18px,color-mix(in_oklab,var(--foreground)_6%,transparent)_18px_36px)]">
        <DeadFace className="absolute -bottom-10 left-4 size-20 rounded-full ring-4 ring-background sm:left-5 sm:size-35" />
      </div>
      <div className="ml-4 flex flex-col gap-2 sm:ml-10">
        <Typography variant={"h2"} className="wrap-anywhere">
          This account has been blocked
        </Typography>
        <Typography variant={"muted"} className="wrap-anywhere">
          @{username}
        </Typography>
      </div>
    </div>
  );
}

function DeadFace({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden className={className}>
      <circle cx="50" cy="50" r="50" className="fill-muted-foreground" />
      <g
        fill="none"
        strokeWidth="6"
        strokeLinecap="round"
        className="stroke-background"
      >
        <path d="M27 32l14 14M41 32L27 46M59 32l14 14M73 32L59 46" />
        <path d="M34 73q16-12 32 0" />
      </g>
    </svg>
  );
}
