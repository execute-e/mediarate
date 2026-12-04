import {
  isMediaTypeSlug,
  MEDIA_TYPE_LABELS,
  MEDIA_TYPE_SLUGS,
} from "@/src/entities/media";
import { ROUTES } from "@/src/shared/const/routes";
import { SITE_NAME } from "@/src/shared/const/site";
import { DiscoverPage } from "@/src/views/discover-page";
import { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata({
  params,
}: PageProps<"/discover/[type]">): Promise<Metadata> {
  const { type } = await params;
  if (!isMediaTypeSlug(type)) return {};

  const label = MEDIA_TYPE_LABELS[MEDIA_TYPE_SLUGS[type]].plural;

  return {
    title: label,
    description: `${label} with ratings and reviews on ${SITE_NAME}.`,
    alternates: { canonical: ROUTES.discoverByType(type) },
  };
}

export default async function DiscoverTypeRoutePage({
  params,
}: PageProps<"/discover/[type]">) {
  const { type } = await params;
  if (!isMediaTypeSlug(type)) notFound();

  return <DiscoverPage type={type} />;
}
