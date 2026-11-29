import { REVIEW_RATING_MAX, REVIEW_RATING_MIN } from "@/src/entities/review";
import { cn } from "cn";

const RATINGS = Array.from(
  { length: REVIEW_RATING_MAX - REVIEW_RATING_MIN + 1 },
  (_, i) => REVIEW_RATING_MIN + i,
);

interface RatingPickerProps {
  value: number | undefined;
  onChange: (value: number) => void;
  invalid?: boolean;
  id?: string;
}

export function RatingPicker({ value, onChange, invalid, id }: RatingPickerProps) {
  return (
    <div
      id={id}
      role="radiogroup"
      aria-label="Rating"
      aria-invalid={invalid}
      className="flex flex-wrap gap-1"
    >
      {RATINGS.map((rating) => {
        const isSelected = rating === value;
        // * highlight everything up to the chosen value, like a star bar
        const isFilled = value !== undefined && rating <= value;

        return (
          <button
            key={rating}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(rating)}
            className={cn(
              "size-9 rounded-md border text-sm font-medium transition-colors",
              "hover:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              isFilled && "border-primary bg-primary/15",
              isSelected && "bg-primary text-primary-foreground",
              invalid && "border-destructive",
            )}
          >
            {rating}
          </button>
        );
      })}
    </div>
  );
}
