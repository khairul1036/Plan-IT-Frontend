export type NavItem = { label: string; href: string };

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Get your itinerary", href: "/get-your-itinerary" },
  { label: "Attractions", href: "/attractions" },
  { label: "Cities", href: "/cities" },
  { label: "Become a Partner", href: "/become-a-partner" },
  { label: "About", href: "/about" },
];

export const FOOTER_LINKS: NavItem[] = NAV_ITEMS.slice(0, 4);

export function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
}
