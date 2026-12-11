import { AdminHome } from "@/src/views/admin-page";
import { Metadata } from "next";
import { requireAdmin } from "./require-admin";

export async function generateMetadata(): Promise<Metadata> {
  await requireAdmin();
  return { title: "Admin" };
}

export default async function AdminRoutePage() {
  await requireAdmin();

  return <AdminHome />;
}
