export const navigation = [
  { label: "Home", href: "/home", icon: "home" },
  { label: "Property search", short: "Search", href: "/property-search-and-pay-tax", icon: "search" },
  { label: "GIS map", short: "Map", href: "/gis-map-view", icon: "map" },
  { label: "DLC rates", short: "Rates", href: "/dlc-rates", icon: "rupee" },
];

export const isActiveRoute = (pathname, href) =>
  pathname === href ||
  (href === "/home" && pathname === "/") ||
  (href === "/property-search-and-pay-tax" && pathname.startsWith("/property/"));
