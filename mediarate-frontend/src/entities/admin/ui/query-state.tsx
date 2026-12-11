import { Typography } from "@/src/shared/components/typography";
import { Skeleton } from "@/src/shared/components/ui/skeleton";
import { capitalize } from "@/src/shared/lib/utils/string-utils";
import Link from "next/link";

export function AdminListSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-24 rounded-xl" />
      ))}
    </div>
  );
}

export function AdminError({ error }: { error: Error }) {
  return (
    <Typography variant={"p"} role="alert" className="text-destructive">
      {capitalize(error.message)}
    </Typography>
  );
}

// * resolving the last items of a page leaves it empty while others still exist
export function AdminEmpty({
  message,
  page,
  firstPageHref,
}: {
  message: string;
  page: number;
  firstPageHref: string;
}) {
  return (
    <Typography variant={"p"} className="text-muted-foreground">
      {page > 1 ? "Nothing on this page. " : message}
      {page > 1 && (
        <Link
          href={firstPageHref}
          className="font-medium text-foreground underline underline-offset-4"
        >
          Go to the first page
        </Link>
      )}
    </Typography>
  );
}
