import { AdminReports } from "@/src/widgets/admin-reports";
import { Metadata } from "next";
import { requireAdmin } from "../require-admin";

export async function generateMetadata(): Promise<Metadata> {
  await requireAdmin();
  return { title: "All reports" };
}

export default async function AdminReportsRoutePage() {
  await requireAdmin();

  return <AdminReports />;
}
