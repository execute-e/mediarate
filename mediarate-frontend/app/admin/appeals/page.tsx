import { AdminAppeals } from "@/src/widgets/admin-appeals";
import { Metadata } from "next";
import { requireAdmin } from "../require-admin";

export async function generateMetadata(): Promise<Metadata> {
  await requireAdmin();
  return { title: "Appeals" };
}

export default async function AdminAppealsRoutePage() {
  await requireAdmin();

  return <AdminAppeals />;
}
