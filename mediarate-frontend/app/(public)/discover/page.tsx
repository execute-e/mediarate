import { DEFAULT_MEDIA_TYPE_SLUG } from "@/src/entities/media";
import { ROUTES } from "@/src/shared/const/routes";
import { redirect } from "next/navigation";

export default function DiscoverPage() {
  redirect(ROUTES.discoverByType(DEFAULT_MEDIA_TYPE_SLUG));
}
