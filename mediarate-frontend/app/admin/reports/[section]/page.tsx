// * not from the index: it also exports client hooks, which a server page can't load
import {
  isAdminSection,
  SECTION_TITLES,
} from "@/src/entities/admin/const/admin-const";
import { AdminTargets } from "@/src/widgets/admin-targets";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../require-admin";

export async function generateMetadata({
  params,
}: PageProps<"/admin/reports/[section]">): Promise<Metadata> {
  await requireAdmin();
  const { section } = await params;
  if (!isAdminSection(section)) notFound();

  return { title: `Reported ${SECTION_TITLES[section].toLowerCase()}` };
}

export default async function AdminTargetsRoutePage({
  params,
}: PageProps<"/admin/reports/[section]">) {
  await requireAdmin();
  const { section } = await params;
  if (!isAdminSection(section)) notFound();

  // * key: nothing from the previous section may linger, like the search text
  return <AdminTargets key={section} section={section} />;
}
