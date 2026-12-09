"use client";

import { MEDIA_NAV } from "@/src/entities/media";
import { isNavItemActive } from "@/src/shared/const/navigation";
import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function HeaderNav() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-4 sm:flex">
      {MEDIA_NAV.map(({ label, href }) => {
        const isActive = isNavItemActive(pathname, href);

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "link-underline relative py-1 text-sm text-muted-foreground transition-colors hover:text-foreground",
              isActive && "font-medium text-foreground",
            )}
          >
            {label}
            {/* * the active page is marked by a dot that pops in */}
            <span
              aria-hidden
              className={cn(
                "absolute -bottom-1 left-1/2 size-1 -translate-x-1/2 scale-0 rounded-full bg-primary transition-transform duration-300 ease-(--ease-spring)",
                isActive && "scale-100",
              )}
            />
          </Link>
        );
      })}
    </nav>
  );
}
