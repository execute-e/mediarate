"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select";
import { MEDIA_SORT_LABELS, MediaSort } from "../model/discover-params";

interface SortSelectProps {
  value: MediaSort;
  onChange: (value: MediaSort) => void;
}

export function SortSelect({ value, onChange }: SortSelectProps) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as MediaSort)}>
      <SelectTrigger className="w-44" aria-label="Sort by">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(MEDIA_SORT_LABELS).map(([sort, label]) => (
          <SelectItem key={sort} value={sort}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
