"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/src/shared/components/ui/sidebar";
import { MEDIA_NAV, MediaType } from "@/src/entities/media";
import { isNavItemActive } from "@/src/shared/const/navigation";
import { ROUTES } from "@/src/shared/const/routes";
import {
  BookOpen,
  Book,
  BookText,
  Clapperboard,
  ListVideo,
  Tv,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// * Record<MediaType, ...>: TS demands an icon for every new media type
const NAV_ICONS: Record<MediaType, LucideIcon> = {
  MOVIE: Clapperboard,
  TV: Tv,
  MANGA: BookOpen,
  LIGHT_NOVEL: BookText,
  BOOK: Book,
};

export function AppSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar>
      <SidebarContent className="gap-0">
        <div className="flex items-center justify-between px-4 pt-4 pb-6">
          <Link
            href={ROUTES.home()}
            onClick={() => setOpenMobile(false)}
            className="group flex items-center gap-2 font-display text-lg font-bold tracking-tight"
          >
            <span className="grid size-8 place-items-center rounded-lg bg-pop text-base text-pop-foreground transition-transform duration-500 ease-(--ease-spring) group-hover:rotate-[72deg]">
              ★
            </span>
            Mediarate
          </Link>
          <SidebarTrigger className="static" />
        </div>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs tracking-widest text-sidebar-foreground/60 uppercase">
            Discover
          </SidebarGroupLabel>
          <SidebarMenu className="gap-1">
            {MEDIA_NAV.map(({ type, label, href }, i) => {
              const Icon = NAV_ICONS[type];
              return (
                <SidebarMenuItem
                  key={href}
                  className="reveal"
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <SidebarMenuButton
                    asChild
                    isActive={isNavItemActive(pathname, href)}
                    className="h-10 gap-3 rounded-lg text-base transition-all duration-300 hover:translate-x-1 data-active:bg-pop data-active:font-semibold data-active:text-pop-foreground [&_svg]:size-5"
                  >
                    {/* on mobile the sidebar is a sheet, close it after navigation */}
                    <Link href={href} onClick={() => setOpenMobile(false)}>
                      <Icon />
                      {label}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs tracking-widest text-sidebar-foreground/60 uppercase">
            Community
          </SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem
              className="reveal"
              style={{ "--i": MEDIA_NAV.length } as React.CSSProperties}
            >
              <SidebarMenuButton
                asChild
                isActive={isNavItemActive(pathname, ROUTES.lists())}
                className="h-10 gap-3 rounded-lg text-base transition-all duration-300 hover:translate-x-1 data-active:bg-pop data-active:font-semibold data-active:text-pop-foreground [&_svg]:size-5"
              >
                <Link
                  href={ROUTES.lists()}
                  onClick={() => setOpenMobile(false)}
                >
                  <ListVideo />
                  User lists
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="px-4 pb-5 text-sm text-sidebar-foreground/60">
        Rate anything from 1 to 10.
      </SidebarFooter>
    </Sidebar>
  );
}
