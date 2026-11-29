import { MediaPage } from "@/src/views/media-page";

export default async function MediaRoutePage({
  params,
}: PageProps<"/media/[id]">) {
  const { id } = await params;
  return <MediaPage id={id} />;
}
