"use client";

import { useAdminLiveSync } from "@/src/entities/admin";
import { ROUTES } from "@/src/shared/const/routes";
import { AdminNav } from "@/src/widgets/admin-nav";
import { usePathname } from "next/navigation";

export function AdminShell({ children }: { children: React.ReactNode }) {
  useAdminLiveSync();
  // * the home page is the list of tabs itself, a sidebar would repeat it
  const isHome = usePathname() === ROUTES.admin();

  return (
    <div className="mt-5 mb-10 flex flex-col gap-6 md:flex-row md:items-start md:gap-8">
      {!isHome && (
        <aside className="shrink-0 md:sticky md:top-20 md:w-44">
          <AdminNav />
        </aside>
      )}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
