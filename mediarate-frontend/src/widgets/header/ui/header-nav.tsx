"use client";

import { MEDIA_NAV } from "@/src/entities/media";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/shared/components/ui/dropdown-menu";
import { isNavItemActive } from "@/src/shared/const/navigation";
import { ROUTES } from "@/src/shared/const/routes";
import { cn } from "cn";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEM_CLASS_NAME =
  "link-underline relative py-1 text-sm text-muted-foreground transition-colors hover:text-foreground";

export function HeaderNav() {
  const pathname = usePathname();
  const isDiscoverActive = isNavItemActive(pathname, ROUTES.discover());
  const isListsActive = isNavItemActive(pathname, ROUTES.lists());

  return (
    <nav className="hidden items-center gap-4 sm:flex">
      <DropdownMenu>
        <DropdownMenuTrigger
          className={cn(
            NAV_ITEM_CLASS_NAME,
            "group flex items-center gap-1 outline-none focus-visible:text-foreground data-open:text-foreground",
            isDiscoverActive && "font-medium text-foreground",
          )}
        >
          Discover
          <ChevronDown className="size-3.5 transition-transform duration-200 group-data-open:rotate-180" />
          <ActiveDot active={isDiscoverActive} />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-40" sideOffset={8}>
          {MEDIA_NAV.map(({ label, href }) => {
            const isActive = isNavItemActive(pathname, href);

            return (
              <DropdownMenuItem key={href} asChild>
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(isActive && "bg-muted font-medium")}
                >
                  {label}
                </Link>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>

      <Link
        href={ROUTES.lists()}
        aria-current={isListsActive ? "page" : undefined}
        className={cn(
          NAV_ITEM_CLASS_NAME,
          "whitespace-nowrap",
          isListsActive && "font-medium text-foreground",
        )}
      >
        User lists
        <ActiveDot active={isListsActive} />
      </Link>
    </nav>
  );
}

// * the active section is marked by a dot that pops in
function ActiveDot({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute -bottom-1 left-1/2 size-1 -translate-x-1/2 scale-0 rounded-full bg-primary transition-transform duration-300 ease-(--ease-spring)",
        active && "scale-100",
      )}
    />
  );
}
