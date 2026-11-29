import { Button } from "@/src/shared/components/ui/button";
import Link from "next/link";

interface PaginationProps {
  page: number;
  totalPages: number;
  getHref: (page: number) => string;
}

export function Pagination({ page, totalPages, getHref }: PaginationProps) {
  if (totalPages <= 1) return null;

  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-3"
    >
      {hasPrev ? (
        <Button variant={"outline"} size={"sm"} asChild>
          <Link href={getHref(page - 1)}>Previous</Link>
        </Button>
      ) : (
        <Button variant={"outline"} size={"sm"} disabled>
          Previous
        </Button>
      )}

      <span className="text-sm text-muted-foreground">
        {`Page ${page} of ${totalPages}`}
      </span>

      {hasNext ? (
        <Button variant={"outline"} size={"sm"} asChild>
          <Link href={getHref(page + 1)}>Next</Link>
        </Button>
      ) : (
        <Button variant={"outline"} size={"sm"} disabled>
          Next
        </Button>
      )}
    </nav>
  );
}
