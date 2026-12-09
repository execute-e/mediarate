// * "/discover/movie?page=2" is still the "Movies" section
export function isNavItemActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
