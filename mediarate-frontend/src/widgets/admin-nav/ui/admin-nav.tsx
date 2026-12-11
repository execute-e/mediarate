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
import Link from "next/link";
import { usePathname } from "next/navigation";

const GROUPS = [
  [{ label: "All reports", href: ROUTES.admin() }],
  (Object.keys(ADMIN_SECTIONS) as AdminSection[]).map((section) => ({
    label: SECTION_TITLES[section],
    href: ROUTES.adminSection(section),
  })),
  [{ label: "Appeals", href: ROUTES.adminAppeals() }],
];

// * a column on wide screens, a wrapping row on phones
export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Moderation" className="flex flex-col gap-2">
      {GROUPS.map((group, i) => (
        <div key={group[0].href} className="flex flex-col gap-2">
          {i > 0 && <Separator />}
          <ul className="flex flex-wrap gap-1 md:flex-col">
            {group.map(({ label, href }) => {
              // * every admin page starts with /admin, so that one must match exactly
              const isActive =
                href === ROUTES.admin()
                  ? pathname === href
                  : isNavItemActive(pathname, href);

              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "block rounded-lg px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted",
                      isActive &&
                        "bg-primary text-primary-foreground hover:bg-primary",
                    )}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
