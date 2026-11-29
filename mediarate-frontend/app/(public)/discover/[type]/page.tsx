import {
  isMediaTypeSlug,
  MEDIA_TYPE_LABELS,
  MEDIA_TYPE_SLUGS,
} from "@/src/entities/media";
import { DiscoverPage } from "@/src/views/discover-page";
import { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata({
  params,
}: PageProps<"/discover/[type]">): Promise<Metadata> {
  const { type } = await params;
  if (!isMediaTypeSlug(type)) return {};

  return { title: `Discover ${MEDIA_TYPE_LABELS[MEDIA_TYPE_SLUGS[type]].plural.toLowerCase()}` };
}

export default async function DiscoverTypeRoutePage({
  params,
}: PageProps<"/discover/[type]">) {
  const { type } = await params;
  if (!isMediaTypeSlug(type)) notFound();

  return <DiscoverPage type={type} />;
}
