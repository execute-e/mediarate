import { AdminShell } from "@/src/views/admin-page";
import { Metadata } from "next";
import { requireAdmin } from "./require-admin";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();

  return <AdminShell>{children}</AdminShell>;
}
