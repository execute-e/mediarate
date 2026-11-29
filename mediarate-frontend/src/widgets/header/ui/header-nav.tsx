"use client";

import { isNavItemActive, MAIN_NAV } from "@/src/shared/const/navigation";
import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function HeaderNav() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-4 sm:flex">
      {MAIN_NAV.map(({ label, href }) => {
        const isActive = isNavItemActive(pathname, href);

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "text-sm text-muted-foreground transition-colors hover:text-foreground",
              isActive && "font-medium text-foreground",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
