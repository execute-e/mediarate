"use client";

import { Input } from "@/src/shared/components/ui/input";
import {
  SEARCH_DEBOUNCE_MS,
  SEARCH_QUERY_MIN_LENGTH,
} from "@/src/shared/const/search-const";
import { useDebouncedCallback } from "@/src/shared/hooks/use-debounced-callback";
import { useState } from "react";

interface MediaSearchInputProps {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}

export function MediaSearchInput({ value, onChange }: MediaSearchInputProps) {
  const [input, setInput] = useState(value ?? "");
  const [prevValue, setPrevValue] = useState(value);
  const [lastSent, setLastSent] = useState(value);

  if (value !== prevValue) {
    setPrevValue(value);
    if (value !== lastSent) setInput(value ?? "");
  }

  const sendDebounced = useDebouncedCallback((raw: string) => {
    const trimmed = raw.trim();
    if (trimmed.length > 0 && trimmed.length < SEARCH_QUERY_MIN_LENGTH) return;

    const next = trimmed || undefined;
    setLastSent(next);
    onChange(next);
  }, SEARCH_DEBOUNCE_MS);

  return (
    <Input
      type="search"
      value={input}
      onChange={(e) => {
        setInput(e.target.value);
        sendDebounced(e.target.value);
      }}
      placeholder="Search by title..."
      className="w-full sm:w-64"
    />
  );
}
