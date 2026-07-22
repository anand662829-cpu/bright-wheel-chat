import { SITE_NAME, SITE_URL } from "@/lib/site";

export function pageTitle(...parts: string[]) {
  return [...parts.filter(Boolean), SITE_NAME].join(" | ");
}

export function canonical(path: string) {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function productTitleTemplate(name: string, city?: string, brand?: string) {
  const brandPart = brand ? `${brand} ` : "";
  const cityPart = city ? ` in ${city}` : "";
  return `${brandPart}${name} Manufacturer${cityPart} — Buy Online at Best Price`;
}

export function productDescription(name: string, city?: string, brand?: string) {
  const b = brand ? `${brand} branded ` : "";
  const c = city ? ` in ${city}` : "";
  return `Buy ${b}${name}${c} from verified Indian manufacturers and suppliers on ${SITE_NAME}. Compare prices, view specifications, request quotes and connect via WhatsApp or phone instantly.`;
}

export function directoryTitle(role: string, categoryName: string, cityName?: string) {
  const cap = role[0].toUpperCase() + role.slice(1);
  return cityName
    ? `${categoryName} ${cap} in ${cityName} — Verified ${cap} Directory`
    : `${categoryName} ${cap} in India — Top Verified ${cap}`;
}

export function directoryDescription(role: string, categoryName: string, cityName?: string, count?: number) {
  const c = cityName ? ` in ${cityName}` : " across India";
  const n = count ? `${count}+ ` : "";
  return `Find ${n}verified ${categoryName.toLowerCase()} ${role}${c} on ${SITE_NAME}. Compare products, prices, response time and connect instantly via WhatsApp or phone.`;
}

export function cityHubTitle(cityName: string) {
  return `Manufacturers & Suppliers in ${cityName} — Verified Business Directory`;
}

export function brandTitle(brand: string, category?: string) {
  return category
    ? `${brand} ${category} — Authorized Dealers & Suppliers`
    : `${brand} — Products, Suppliers & Dealer Directory`;
}
