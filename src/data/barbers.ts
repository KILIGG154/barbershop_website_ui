export interface MasterBarber {
  id: string;
  slug: string;
  name: string;
  firstName: string;
  role: string;
  experience: string;
  chairNumber: string;
  portrait: string;
  bio: string;
  specialties: string[];
  signatureTool: string;
}

export const MASTER_BARBERS: MasterBarber[] = [
  {
    id: "marcus-vance",
    slug: "marcus-vance",
    name: "Marcus Vance",
    firstName: "Marcus",
    role: "Founder & Creative Director",
    experience: "14 YRS EXP",
    chairNumber: "CHAIR 01",
    portrait: "/images/barber-marcus.jpg",
    bio: "Trained in London editorial houses and traditional New York tonsores, Marcus founded Blade & Ember to unite architectural hair cutting with slow-craft razor ritual.",
    specialties: ["Zero-Guard Fades", "Cranial Architecture", "Straight-Razor Shaves"],
    signatureTool: "Mizutani Acro Z-Dual Cobalt 6.0”",
  },
  {
    id: "julian-reyes",
    slug: "julian-reyes",
    name: "Julian Reyes",
    firstName: "Julian",
    role: "Principal Shear Specialist",
    experience: "11 YRS EXP",
    chairNumber: "CHAIR 02",
    portrait: "/images/barber-julian.jpg",
    bio: "Renowned for effortless grow-outs and natural matte movement, Julian specializes in all-scissor tailoring, executive contours, and medium-length editorial silhouettes.",
    specialties: ["Long-Form Shear Work", "Executive Contours", "Texture Calibration"],
    signatureTool: "Hikari Dry-Cut Damascus 6.5”",
  },
  {
    id: "devon-brooks",
    slug: "devon-brooks",
    name: "Devon Brooks",
    firstName: "Devon",
    role: "Master Fade & Beard Architect",
    experience: "09 YRS EXP",
    chairNumber: "CHAIR 03",
    portrait: "/images/barber-devon.jpg",
    bio: "Precision-obsessed down to the millimeter. Devon brings surgical symmetry to compressed drop fades, coil/wave transitions, and sculpted jawline beard geometry.",
    specialties: ["Drop & Burst Fades", "Razor Beard Geometry", "Temple Line-Ups"],
    signatureTool: "Feather Artist Club SS Straight Razor",
  },
  {
    id: "mateo-silva",
    slug: "mateo-silva",
    name: "Mateo Silva",
    firstName: "Mateo",
    role: "Senior Ritual & Shave Artisan",
    experience: "08 YRS EXP",
    chairNumber: "CHAIR 04",
    portrait: "/images/barber-mateo.jpg",
    bio: "Custodian of our four-towel botanical shave protocol. Mateo pairs classic European taper craftsmanship with restorative hot-and-cold facial therapy.",
    specialties: ["Hot-Towel Shaves", "French Crops", "Classic Tapers"],
    signatureTool: "Japanese Kamisori Asymmetric Blade",
  },
];

export const HYGIENE_PILLARS = [
  {
    code: "PILLAR 01",
    title: "Surgical-Grade Sterilization",
    description:
      "Every shear, comb, and razor handle undergoes ultrasonic enzymatic cleansing and hospital-grade autoclave or UV-C sterilization between single client appointments—with a fresh Japanese platinum blade unsealed tableside.",
    metrics: "100% Single-Use Blades",
  },
  {
    code: "PILLAR 02",
    title: "Four-Towel Botanical Steam",
    description:
      "Our custom copper towel cabinets infuse organic heavyweight Turkish cotton at 160°F with cold-pressed eucalyptus, sandalwood, and bergamot—softening coarse grain before steel ever touches skin.",
    metrics: "160°F Infused Cotton",
  },
  {
    code: "PILLAR 03",
    title: "Small-Batch Matte Formulations",
    description:
      "Zero synthetic silicones, zero heavy grease. We formulate and curate bentonite clays, volcanic sea-salt sprays, and cold-pressed cedar beard oils engineered for effortless restyling and scalp longevity.",
    metrics: "0% Parabens / Silicones",
  },
] as const;
