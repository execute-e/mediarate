import { Typography } from "@/src/shared/components/typography";

interface RatingStatProps {
  label: string;
  rating: string | null;
  caption?: string;
}

export function RatingStat({ label, rating, caption }: RatingStatProps) {
  return (
    <div className="flex flex-col gap-1">
      <Typography variant={"muted"}>{label}</Typography>
      <span className="text-2xl font-semibold">
        {rating ? `★ ${rating}` : "—"}
      </span>
      {caption && <Typography variant={"muted"}>{caption}</Typography>}
    </div>
  );
}
