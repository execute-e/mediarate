"use client";

import {
  ADMIN_SECTIONS,
  AdminSection,
  SECTION_TITLES,
} from "@/src/entities/admin";
import { Separator } from "@/src/shared/components/ui/separator";
import { isNavItemActive } from "@/src/shared/const/navigation";
import { ROUTES } from "@/src/shared/const/routes";
import { cn } from "cn";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const REPORT_SECTIONS = (Object.keys(ADMIN_SECTIONS) as AdminSection[]).map(
  (section) => ({
    label: SECTION_TITLES[section],
    href: ROUTES.adminSection(section),
  }),
);

function NavLink({
  href,
  isActive,
  children,
}: {
  href: string;
  isActive: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "block rounded-lg px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted",
        isActive && "bg-primary text-primary-foreground hover:bg-primary",
      )}
    >
      {children}
    </Link>
  );
}

// * a column on wide screens, a wrapping row on phones
export function AdminNav() {
  const pathname = usePathname();
  const isInReports = isNavItemActive(pathname, ROUTES.adminReports());

  return (
    <nav aria-label="Moderation" className="flex flex-col gap-2">
      <Link
        href={ROUTES.admin()}
        className="flex w-fit items-center gap-1.5 px-3 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Admin
      </Link>

      <Separator />

      <ul className="flex flex-wrap gap-1 md:flex-col">
        <li>
          <NavLink
            href={ROUTES.adminReports()}
            isActive={pathname === ROUTES.adminReports()}
          >
            Reports
          </NavLink>
        </li>
        <li>
          <NavLink
            href={ROUTES.adminAppeals()}
            isActive={isNavItemActive(pathname, ROUTES.adminAppeals())}
          >
            Appeals
          </NavLink>
        </li>
      </ul>

      {isInReports && (
        <>
          <Separator />
          <ul className="flex flex-wrap gap-1 md:flex-col">
            {REPORT_SECTIONS.map(({ label, href }) => (
              <li key={href}>
                <NavLink href={href} isActive={isNavItemActive(pathname, href)}>
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </>
      )}
    </nav>
  );
}
