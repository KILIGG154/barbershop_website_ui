/**
 * Centralized Brand Configuration
 * Swap `name`, `shortName`, or studio details here to white-label the entire app
 * (e.g. from "BLADE & EMBER" to "APEX CUTS") in seconds.
 */
export const BRAND = {
  name: "BA ĐÌNH",
  wordmarkPrimary: "BA",
  wordmarkConnector: "&",
  wordmarkSecondary: "ĐÌNH",
  monogram: "B&E",
  established: "2012",
  tagline: "Precision Architecture for Modern Grooming",
  heroHeadlineTop: "ARCHITECTURAL",
  heroHeadlineAccent: "PRECISION.",
  heroHeadlineBottom: "EVERY PASS.",
  description:
    "An editorial grooming studio where Japanese cobalt-steel craft, botanical hot-towel rituals, and unhurried 45-minute appointments define the modern standard.",
  phone: "+1 (212) 555-0194",
  phoneHref: "tel:+12125550194",
  email: "concierge@bladeandember.studio",
  emailHref: "mailto:concierge@bladeandember.studio",
  address: {
    street: "418 Mercer Street, Suite 2B",
    district: "SoHo Historic Cast-Iron District",
    cityStateZip: "New York, NY 10013",
    full: "418 Mercer Street, Suite 2B, SoHo, New York, NY 10013",
    coordinates: "40.7248° N, 73.9973° W",
    mapsUrl: "https://maps.google.com/?q=418+Mercer+Street+New+York+NY+10013",
  },
  hours: [
    { day: "Monday", hours: "10:00 AM – 07:00 PM", isOpen: true },
    { day: "Tuesday", hours: "09:00 AM – 08:00 PM", isOpen: true },
    { day: "Wednesday", hours: "09:00 AM – 08:00 PM", isOpen: true },
    { day: "Thursday", hours: "09:00 AM – 09:00 PM", isOpen: true },
    { day: "Friday", hours: "09:00 AM – 09:00 PM", isOpen: true },
    { day: "Saturday", hours: "08:30 AM – 07:00 PM", isOpen: true },
    { day: "Sunday", hours: "10:00 AM – 05:00 PM", isOpen: true },
  ],
  stats: [
    {
      index: "01",
      value: "14+",
      label: "Years of Craft",
      detail: "Founded in 2012 with an uncompromising single-chair standard.",
    },
    {
      index: "02",
      value: "06",
      label: "Master Barbers",
      detail: "Each holding 8+ years of editorial & traditional razor mastery.",
    },
    {
      index: "03",
      value: "4.98",
      label: "Verified Rating",
      detail: "Across 2,400+ verified client reviews and repeat memberships.",
    },
    {
      index: "04",
      value: "45m",
      label: "Minimum Chair Block",
      detail: "Never rushed. Consultation, precision cut, wash, and hot-towel finish.",
    },
  ],
  socials: [
    { label: "Instagram", handle: "@bladeandember", href: "https://instagram.com" },
    { label: "X / Twitter", handle: "@bladeembernyc", href: "https://x.com" },
    { label: "YouTube", handle: "Blade & Ember Journal", href: "https://youtube.com" },
  ],
} as const;

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Our Story", href: "/about" },
  { label: "Prices", href: "/services#memberships" },
  { label: "Find Us", href: "/contact#location" },
] as const;
