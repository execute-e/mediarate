import { ROUTES } from "./routes";

export const MAIN_NAV = [
  { label: "Movies", href: ROUTES.discoverByType("movie") },
  { label: "TV shows", href: ROUTES.discoverByType("tv") },
] as const;

// * "/discover/movie?page=2" is still the "Movies" section
export function isNavItemActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
