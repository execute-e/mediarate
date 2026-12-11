"use client";

import { cn } from "cn";
import { ArrowDown, ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { ReportCounts, TargetSort } from "../model/types";

const FLASH_MS = 1500;

// * a number that turns red when it grows and green when it drops, for a moment
function LiveCount({ value }: { value: number }) {
  const [state, setState] = useState({
    value,
    direction: null as "up" | "down" | null,
    change: 0,
  });

  // * adjusted during render, so the new number never shows up uncoloured
  if (state.value !== value) {
    setState({
      value,
      direction: value > state.value ? "up" : "down",
      change: state.change + 1,
    });
  }

  useEffect(() => {
    if (!state.change) return;
    const timer = setTimeout(
      () => setState((current) => ({ ...current, direction: null })),
      FLASH_MS,
    );
    return () => clearTimeout(timer);
  }, [state.change]);

  const Arrow = state.direction === "up" ? ArrowUp : ArrowDown;

  return (
    <span
      className={cn(
        "relative inline-flex items-center justify-center text-lg font-semibold tabular-nums transition-colors duration-300 motion-reduce:transition-none",
        state.direction === "up" && "text-destructive",
        state.direction === "down" && "text-green-600 dark:text-green-400",
      )}
    >
      {value}
      {state.direction && (
        <Arrow
          aria-label={state.direction === "up" ? "went up" : "went down"}
          className="absolute left-full size-3.5 motion-safe:animate-in motion-safe:fade-in-0"
        />
      )}
    </span>
  );
}

const COLUMNS = [
  { key: "lastHour", label: "1h", sort: "hour" },
  { key: "lastDay", label: "24h", sort: "day" },
  { key: "total", label: "Total", sort: "total" },
] as const;

export function ReportCountsView({
  counts,
  sort,
  className,
}: {
  counts: ReportCounts;
  // * its column is highlighted
  sort?: TargetSort;
  className?: string;
}) {
  return (
    <dl className={cn("flex shrink-0 gap-1", className)}>
      {COLUMNS.map((column) => (
        <div
          key={column.key}
          className={cn(
            "flex w-16 flex-col-reverse items-center rounded-lg py-1",
            sort === column.sort && "bg-muted",
          )}
        >
          <dt className="text-xs text-muted-foreground">{column.label}</dt>
          <dd>
            <LiveCount value={counts[column.key]} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
