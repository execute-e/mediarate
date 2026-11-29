import { cn } from "cn";

interface RatingValueProps {
  value: string | number;
  className?: string;
}

// * the star takes the --rating color, the number keeps the surrounding text color
export function RatingValue({ value, className }: RatingValueProps) {
  return (
    <span className={cn("inline-flex items-baseline gap-0.5", className)}>
      <span aria-hidden className="text-rating">
        ★
      </span>
      {value}
    </span>
  );
}
