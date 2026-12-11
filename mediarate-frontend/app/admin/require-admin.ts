import { getSession } from "@/src/entities/session";
import { ApiError } from "@/src/shared/api/lib/api-error";
import { notFound } from "next/navigation";
import { cache } from "react";

// * everyone else gets a 404, so the panel doesn't show that it exists.
// * called by every page: a layout isn't rendered again on client navigation
export const requireAdmin = cache(async () => {
  const user = await getSession().catch((e) => {
    if (e instanceof ApiError && e.status === 401) return null;
    throw e;
  });

  if (user?.role !== "ADMIN") notFound();
});
