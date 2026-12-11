import { StatusScreen } from "@/src/shared/components/status-screen";
import { Button } from "@/src/shared/components/ui/button";
import { ROUTES } from "@/src/shared/const/routes";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

// * both unknown urls and notFound() calls end up here
export default function NotFound() {
  return (
    <StatusScreen
      code="404"
      title="Page not found"
      description="There is nothing at this address. The link may be broken, or the page was removed or made private."
    >
      <Button size="lg" asChild>
        <Link href={ROUTES.home()}>Go home</Link>
      </Button>
      <Button size="lg" variant="outline" asChild>
        <Link href={ROUTES.discover()}>Discover titles</Link>
      </Button>
    </StatusScreen>
  );
}
