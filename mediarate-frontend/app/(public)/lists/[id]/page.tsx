import { getList, UserListApi } from "@/src/entities/user-list";
import { ApiError } from "@/src/shared/api/lib/api-error";
import { ROUTES } from "@/src/shared/const/routes";
import { SITE_NAME, toMetaDescription } from "@/src/shared/const/site";
import { ListPage } from "@/src/views/list-page";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

// * generateMetadata and the page share one request to the backend
const loadList = cache(getList);

export async function generateMetadata({
  params,
}: PageProps<"/lists/[id]">): Promise<Metadata> {
  const { id } = await params;
  const list = await loadList(id).catch(() => null);
  if (!list) return {};

  return {
    title: list.name,
    description: list.description
      ? toMetaDescription(list.description)
      : `A list by ${list.user.displayName} on ${SITE_NAME}.`,
    alternates: { canonical: ROUTES.list(list.id) },
    // * a private list is only rendered for its owner, nothing to index
    robots: list.isPublic ? undefined : { index: false },
  };
}

export default async function ListRoutePage({
  params,
}: PageProps<"/lists/[id]">) {
  const { id } = await params;
  const queryClient = new QueryClient();

  try {
    queryClient.setQueryData(
      UserListApi.byIdQueryOptions(id).queryKey,
      await loadList(id),
    );
  } catch (e) {
    // * missing, or private and not yours
    if (e instanceof ApiError && e.status === 404) notFound();
    // * any other error: the browser retries and shows it if it fails again
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ListPage id={id} />
    </HydrationBoundary>
  );
}
