"use client";

import { SidebarTrigger } from "@/src/shared/components/ui/sidebar";
import { ModeToggle } from "@/src/shared/components/ui/toggle-theme";
import { Button } from "@/src/shared/components/ui/button";
import { UserDropdown } from "./user-dropdown";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Search, X } from "lucide-react";
import { ROUTES } from "@/src/shared/const/routes";
import { SessionUser, useSession } from "@/src/entities/session";
import { SearchByTitleInput } from "@/src/features/search-by-title";
import { HeaderNav } from "./header-nav";
import { NotificationBell } from "./notification-bell";

interface HeaderProps {
  user: SessionUser | null | undefined;
}

export function Header({ user }: HeaderProps) {
  const data = useSession(user);
  const pathname = usePathname();
  // * the page where the mobile search was opened: going to another page closes it
  const [searchOpenOn, setSearchOpenOn] = useState<string | null>(null);
  const isSearchOpen = searchOpenOn === pathname;

  return (
    <header className="fixed z-5 h-10 w-full border-b bg-background sm:h-12 md:h-14 pointer-fine:bg-background/75 pointer-fine:backdrop-blur-xl pointer-fine:backdrop-saturate-150">
      <div className="relative px-5 flex justify-between items-center gap-3 h-full">
        <div className="flex shrink-0 items-center gap-2 sm:gap-6">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <Link
              href={ROUTES.home()}
              className="group flex items-center gap-1.5 font-display text-base font-bold tracking-tight"
            >
              <span
                aria-hidden
                className="text-rating transition-transform duration-500 ease-(--ease-spring) group-hover:rotate-72 group-hover:scale-125"
              >
                ★
              </span>
              Mediarate
            </Link>
          </div>
          <HeaderNav />
        </div>
        <div className="flex min-w-0 items-center gap-2 h-full">
          <SearchByTitleInput className="hidden sm:block" />
          {/* * on phones the search doesn't fit next to the logo, it opens over the header */}
          <Button
            variant="outline"
            size="icon"
            aria-label="Search"
            className="sm:hidden"
            onClick={() => setSearchOpenOn(pathname)}
          >
            <Search />
          </Button>
          <ModeToggle />
          {data && <NotificationBell userId={data.id} />}
          {data ? (
            <UserDropdown user={data} />
          ) : (
            <Link
              href={ROUTES.auth()}
              className="shrink-0 whitespace-nowrap text-sm"
            >
              Log in
            </Link>
          )}
        </div>

        {isSearchOpen && (
          <div className="absolute inset-0 flex items-center gap-2 bg-background px-5 sm:hidden">
            <SearchByTitleInput className="flex-1" autoFocus />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close search"
              onClick={() => setSearchOpenOn(null)}
            >
              <X />
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
