export type ServiceCategoryId =
  | "haircuts"
  | "beard-shave"
  | "vip-packages"
  | "add-ons";

export interface ServiceItem {
  id: string;
  category: ServiceCategoryId;
  name: string;
  duration: string;
  price: number;
  featured?: boolean;
  tag?: string;
  image?: string;
  description: string;
}

export interface ServiceCategory {
  id: ServiceCategoryId;
  label: string;
  shortLabel: string;
  code: string;
  summary: string;
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: "haircuts",
    label: "Haircuts & Fades",
    shortLabel: "Haircuts",
    code: "01",
    summary: "Tailored shear work, seamless zero-guard fades, and cranial contour mapping.",
  },
  {
    id: "beard-shave",
    label: "Beard & Hot Towel Shaves",
    shortLabel: "Beard & Shave",
    code: "02",
    summary: "Straight-razor cheek geometry, multi-towel eucalyptus steam, and cold-stone recovery.",
  },
  {
    id: "vip-packages",
    label: "VIP Grooming Packages",
    shortLabel: "VIP Packages",
    code: "03",
    summary: "Full-spectrum restorative rituals pairing architectural cuts with facial and razor therapy.",
  },
  {
    id: "add-ons",
    label: "Precision Add-Ons",
    shortLabel: "Add-Ons",
    code: "04",
    summary: "Targeted finishing treatments engineered to pair with any primary chair appointment.",
  },
];

export const SERVICES: ServiceItem[] = [
  // 01: Haircuts & Fades
  {
    id: "architectural-cut",
    category: "haircuts",
    name: "The Architectural Cut",
    duration: "45 MIN",
    price: 68,
    featured: true,
    tag: "SIGNATURE CUT",
    image: "/images/service-cut.jpg",
    description:
      "Bespoke consultation, Japanese cobalt-steel shear sculpting or taper, invigorating charcoal scalp wash, hot neck towel, and matte clay finish.",
  },
  {
    id: "zero-guard-skin-fade",
    category: "haircuts",
    name: "Zero-Guard Razor Skin Fade",
    duration: "50 MIN",
    price: 75,
    tag: "HIGH PRECISION",
    description:
      " Foil-and-blade seamless gradient blended into textured crop or classic contour, finished with straight-razor hairline detailing and cooling tonic.",
  },
  {
    id: "scissor-length-tailoring",
    category: "haircuts",
    name: "Long-Form Scissor Tailoring",
    duration: "60 MIN",
    price: 85,
    description:
      "All-shear weight removal and movement architecture for medium-to-long silhouettes. Includes botanical conditioning steam and blow-dry styling.",
  },
  {
    id: "buzz-lineup-ritual",
    category: "haircuts",
    name: "Uniform Buzz & Razor Line-Up",
    duration: "30 MIN",
    price: 48,
    description:
      "Single-guard cranial pass paired with crisp straight-razor temple and nape geometry, hot towel compress, and matte scalp moisturizer.",
  },

  // 02: Beard & Hot Towel Shaves
  {
    id: "hot-towel-straight-shave",
    category: "beard-shave",
    name: "Ember Four-Towel Straight Shave",
    duration: "45 MIN",
    price: 65,
    featured: true,
    tag: "HERITAGE RITUAL",
    image: "/images/service-shave.jpg",
    description:
      "Pre-shave sandalwood oil, four sequential eucalyptus steam towels, two-pass with-and-across-grain straight-razor shave, alum block, and chilled towel seal.",
  },
  {
    id: "executive-beard-sculpt",
    category: "beard-shave",
    name: "Executive Beard Sculpt & Razor Line",
    duration: "35 MIN",
    price: 52,
    featured: true,
    tag: "CLIENT FAVORITE",
    image: "/images/service-beard.jpg",
    description:
      "Freehand shear shaping graduated to jawline bone structure, hot-lather straight-razor cheek and neck definition, and cold-pressed cedarwood balm.",
  },
  {
    id: "head-shave-steam",
    category: "beard-shave",
    name: "Botanical Steam Head Shave",
    duration: "45 MIN",
    price: 65,
    description:
      "Full straight-razor cranial shave under triple aromatic steam compresses, followed by soothing volcanic mineral lotion and zero-shine finish.",
  },

  // 03: VIP Grooming Packages
  {
    id: "the-blade-and-ember-full",
    category: "vip-packages",
    name: "The Blade & Ember Full Ritual",
    duration: "90 MIN",
    price: 135,
    tag: "FLAGSHIP PACKAGE",
    description:
      "Our definitive chair experience: Architectural Cut or Razor Fade, Executive Beard Sculpt or Four-Towel Straight Shave, black-clay detox mask, and top-shelf pour.",
  },
  {
    id: "executive-reset-90",
    category: "vip-packages",
    name: "The SoHo Executive Reset",
    duration: "75 MIN",
    price: 118,
    description:
      "Precision haircut paired with ultrasonic pore cleanse, hot-and-cold contrast towel therapy, brow/ear detailing, and revitalizing shoulder percussion.",
  },
  {
    id: "groom-private-session",
    category: "vip-packages",
    name: "Black-Tie & Groom Preparation",
    duration: "105 MIN",
    price: 165,
    description:
      "Camera-ready tailoring designed 24–48 hours prior to milestone events: full cut, razor shave/beard architecture, under-eye cryo recovery, and take-home travel pomade.",
  },

  // 04: Add-Ons
  {
    id: "charcoal-detox-mask",
    category: "add-ons",
    name: "Volcanic Charcoal Peel & Steam",
    duration: "15 MIN",
    price: 25,
    description:
      "Draws out urban impurities and congestion with activated Binchotan charcoal and warm rosemary-infused towel extraction.",
  },
  {
    id: "grey-blending-camo",
    category: "add-ons",
    name: "Subtle Ten-Minute Grey Camouflage",
    duration: "20 MIN",
    price: 38,
    description:
      "Ammonia-free demi-permanent tone calibration that softens silver strands naturally with zero harsh regrowth line.",
  },
  {
    id: "wax-detail-trio",
    category: "add-ons",
    name: "Precision Brow, Nose & Ear Detailing",
    duration: "15 MIN",
    price: 22,
    description:
      "Clean, irritation-free hard-wax and shear refinement for sharp framing around the eyes and ears.",
  },
];

export const SIGNATURE_SERVICES = SERVICES.filter((service) => service.featured);

export interface MembershipTier {
  id: string;
  name: string;
  badge: string;
  price: number;
  cadence: string;
  summary: string;
  highlighted: boolean;
  perks: string[];
  ctaLabel: string;
}

export const MEMBERSHIP_TIERS: MembershipTier[] = [
  {
    id: "standard-cadence",
    name: "The Cadence Pass",
    badge: "BI-WEEKLY PRECISION",
    price: 120,
    cadence: "/ month",
    summary:
      "Engineered for clients who keep their taper, neckline, and silhouette sharp on a disciplined two-week schedule.",
    highlighted: false,
    perks: [
      "2 Architectural Cuts or Zero-Guard Skin Fades per month",
      "Complimentary between-cut straight-razor neck & temple cleanups",
      "10% member privilege on all small-batch styling formulations",
      "48-hour priority booking window across all chairs",
    ],
    ctaLabel: "Apply for Cadence Pass",
  },
  {
    id: "unlimited-ember-club",
    name: "The Unlimited Ember Club",
    badge: "MOST POPULAR // LIMITED TO 40 MEMBERS",
    price: 195,
    cadence: "/ month",
    summary:
      "Unrestricted grooming access for executives, founders, and creatives who demand camera-ready sharpness every single week.",
    highlighted: true,
    perks: [
      "Unlimited Haircuts, Skin Fades & Executive Beard Sculpts",
      "1 Complimentary Four-Towel Straight Shave or Charcoal Detox monthly",
      "Guaranteed Friday & Saturday prime-slot chair reservation",
      "Complimentary espresso, cold brew, or Japanese single-malt pour every visit",
      "15% privilege on retail + 2 annual guest ritual passes",
    ],
    ctaLabel: "Join Unlimited Club",
  },
];
