"use client";

import { RatingValue } from "@/src/shared/components/rating-value";

import { Button } from "@/src/shared/components/ui/button";
import {
  Field,
  FieldError,
  FieldLabel,
} from "@/src/shared/components/ui/field";
import { Input } from "@/src/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/src/shared/components/ui/sheet";
import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import {
  countExtraFilters,
  ExtraFilters,
  MEDIA_YEAR_MAX,
  MEDIA_YEAR_MIN,
  MIN_RATING_OPTIONS,
} from "../model/discover-params";

const ANY_RATING = "any";

interface Draft {
  yearFrom: string;
  yearTo: string;
  minRating: string;
}

const EMPTY_FILTERS: ExtraFilters = {
  yearFrom: undefined,
  yearTo: undefined,
  minRating: undefined,
};

function toDraft({ yearFrom, yearTo, minRating }: ExtraFilters): Draft {
  return {
    yearFrom: yearFrom?.toString() ?? "",
    yearTo: yearTo?.toString() ?? "",
    minRating: minRating?.toString() ?? ANY_RATING,
  };
}

function parseYear(value: string) {
  const year = Number(value);
  if (!value || !Number.isInteger(year)) return undefined;
  if (year < MEDIA_YEAR_MIN || year > MEDIA_YEAR_MAX) return undefined;
  return year;
}

function isYearInputValid(value: string) {
  return value === "" || parseYear(value) !== undefined;
}

function fromDraft(draft: Draft): ExtraFilters {
  let yearFrom = parseYear(draft.yearFrom);
  let yearTo = parseYear(draft.yearTo);

  if (yearFrom !== undefined && yearTo !== undefined && yearFrom > yearTo) {
    [yearFrom, yearTo] = [yearTo, yearFrom];
  }

  return {
    yearFrom,
    yearTo,
    minRating:
      draft.minRating === ANY_RATING ? undefined : Number(draft.minRating),
  };
}

interface FiltersSheetProps {
  value: ExtraFilters;
  onApply: (filters: ExtraFilters) => void;
}

export function FiltersSheet({ value, onApply }: FiltersSheetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState(() => toDraft(value));

  const activeCount = countExtraFilters(value);
  const isYearValid =
    isYearInputValid(draft.yearFrom) && isYearInputValid(draft.yearTo);

  const handleOpenChange = (open: boolean) => {
    if (open) setDraft(toDraft(value));
    setIsOpen(open);
  };

  const apply = (filters: ExtraFilters) => {
    onApply(filters);
    setIsOpen(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button variant="outline">
          <SlidersHorizontal />
          Filters
          {activeCount > 0 && (
            <span className="bg-primary text-primary-foreground rounded-full px-1.5 text-xs">
              {activeCount}
            </span>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent>
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Narrow down the list</SheetDescription>
        </SheetHeader>

        <form
          id="media-filters"
          className="flex flex-col gap-6 px-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (isYearValid) apply(fromDraft(draft));
          }}
        >
          <Field data-invalid={!isYearValid}>
            <FieldLabel>Release year</FieldLabel>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                inputMode="numeric"
                min={MEDIA_YEAR_MIN}
                max={MEDIA_YEAR_MAX}
                placeholder="From"
                aria-label="Release year from"
                value={draft.yearFrom}
                aria-invalid={!isYearInputValid(draft.yearFrom)}
                onChange={(e) =>
                  setDraft({ ...draft, yearFrom: e.target.value })
                }
              />
              <span className="text-muted-foreground">—</span>
              <Input
                type="number"
                inputMode="numeric"
                min={MEDIA_YEAR_MIN}
                max={MEDIA_YEAR_MAX}
                placeholder="To"
                aria-label="Release year to"
                value={draft.yearTo}
                aria-invalid={!isYearInputValid(draft.yearTo)}
                onChange={(e) => setDraft({ ...draft, yearTo: e.target.value })}
              />
            </div>
            {!isYearValid && (
              <FieldError>
                {`Year must be between ${MEDIA_YEAR_MIN} and ${MEDIA_YEAR_MAX}`}
              </FieldError>
            )}
          </Field>

          <Field>
            <FieldLabel>Minimum rating</FieldLabel>
            <Select
              value={draft.minRating}
              onValueChange={(minRating) => setDraft({ ...draft, minRating })}
            >
              <SelectTrigger className="w-full" aria-label="Minimum rating">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY_RATING}>Any</SelectItem>
                {MIN_RATING_OPTIONS.map((rating) => (
                  <SelectItem key={rating} value={rating.toString()}>
                    <RatingValue value={`${rating}+`} />
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </form>

        <SheetFooter>
          <Button type="submit" form="media-filters" disabled={!isYearValid}>
            Apply
          </Button>
          <Button variant="outline" onClick={() => apply(EMPTY_FILTERS)}>
            Reset
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
