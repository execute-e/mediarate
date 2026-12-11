import { ROUTES } from "../../const/routes";
import { Button } from "../ui/button";
import { StatusScreen } from "./status-screen";

// * shared by app/error.tsx, app/global-error.tsx and the ErrorBoundary
export function ErrorScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <StatusScreen
      code="Oops"
      title="Something went wrong"
      description="We couldn't load this page. Try again, and if it keeps happening, come back a bit later."
    >
      <Button size="lg" onClick={onRetry}>
        Try again
      </Button>
      {/* a plain link: a full reload gets rid of whatever state broke the page */}
      <Button size="lg" variant="outline" asChild>
        <a href={ROUTES.home()}>Go home</a>
      </Button>
    </StatusScreen>
  );
}
