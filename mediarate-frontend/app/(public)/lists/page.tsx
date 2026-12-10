import { ROUTES } from "@/src/shared/const/routes";
import { SITE_NAME } from "@/src/shared/const/site";
import { ListsPage } from "@/src/views/lists-page";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "User lists",
  description: `Collections of movies, shows and books made by ${SITE_NAME} users.`,
  alternates: { canonical: ROUTES.lists() },
};

export default async function ListsRoutePage({
  searchParams,
}: PageProps<"/lists">) {
  const page = Number((await searchParams).page);

  return <ListsPage page={Number.isInteger(page) && page > 0 ? page : 1} />;
}
