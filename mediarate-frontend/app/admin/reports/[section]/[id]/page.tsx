// * not from the index: it also exports client hooks, which a server page can't load
import { isAdminSection } from "@/src/entities/admin/const/admin-const";
import { AdminTargetDetail } from "@/src/widgets/admin-target-detail";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../../require-admin";

export async function generateMetadata(): Promise<Metadata> {
  await requireAdmin();
  return { title: "Reports" };
}

export default async function AdminTargetRoutePage({
  params,
}: PageProps<"/admin/reports/[section]/[id]">) {
  await requireAdmin();
  const { section, id } = await params;
  if (!isAdminSection(section)) notFound();

  return <AdminTargetDetail key={id} section={section} id={id} />;
}
