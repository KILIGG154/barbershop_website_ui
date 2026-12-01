export interface LookbookSlide {
  id: string;
  index: string;
  styleName: string;
  category: string;
  image: string;
  barberName: string;
  barberSlug: string;
  specs: {
    sides: string;
    top: string;
    finish: string;
  };
  clientQuote: string;
  clientName: string;
  clientRole: string;
  rating: string;
}

export const LOOKBOOK_SLIDES: LookbookSlide[] = [
  {
    id: "textured-crop-drop-fade",
    index: "01",
    styleName: "Textured French Crop + Mid Drop Fade",
    category: "ARCHITECTURAL FADE",
    image: "/images/lookbook-1.jpg",
    barberName: "Devon Brooks",
    barberSlug: "devon-brooks",
    specs: {
      sides: "0.0mm Foil to #1.5 Drop",
      top: "Point-Cut 1.75” Fringe",
      finish: "Volcanic Matte Clay",
    },
    clientQuote:
      "Three weeks into the grow-out and the silhouette still looks like I stepped out of the chair yesterday. Nobody in Manhattan blends a drop fade with this level of restraint.",
    clientName: "Adrian K.",
    clientRole: "Architectural Partner, Tribeca",
    rating: "5.0 ★ VERIFIED",
  },
  {
    id: "executive-side-contour",
    index: "02",
    styleName: "Executive Scissor Contour & Natural Taper",
    category: "ALL-SHEAR TAILORING",
    image: "/images/lookbook-2.jpg",
    barberName: "Julian Reyes",
    barberSlug: "julian-reyes",
    specs: {
      sides: "Graduated Shear Taper",
      top: "3.5” Layered Direction",
      finish: "Sea-Salt Tonic + Light Paste",
    },
    clientQuote:
      "Julian actually mapped how my crown cowlick falls before picking up shears. Zero awkward styling in the morning—two minutes with matte paste and it locks right into place.",
    clientName: "Henrik Lindqvist",
    clientRole: "Managing Director, FinTech",
    rating: "5.0 ★ VERIFIED",
  },
  {
    id: "razor-fade-sculpted-beard",
    index: "03",
    styleName: "Zero-Guard Fade + Razor Beard Architecture",
    category: "FULL GROOMING RITUAL",
    image: "/images/lookbook-3.jpg",
    barberName: "Marcus Vance",
    barberSlug: "marcus-vance",
    specs: {
      sides: "Straight-Razor Skin Blend",
      top: "Tight Brushed Wave Crop",
      finish: "Cedarwood Oil + Boar Brush",
    },
    clientQuote:
      "The four-towel eucalyptus shave and beard line-up is pure meditation after a brutal trading week. Unhurried, dead-silent clippers, razor lines crisp enough to measure.",
    clientName: "Damon Sterling",
    clientRole: "Creative Producer, SoHo",
    rating: "5.0 ★ VERIFIED",
  },
];
