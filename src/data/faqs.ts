export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    id: "walk-ins",
    question: "Do you accept walk-ins or are appointments required?",
    answer:
      "Appointments are strongly recommended to guarantee an unhurried 45-to-90-minute block with your preferred master barber. We reserve two dedicated walk-in slots daily at 11:00 AM and 3:30 PM on a first-arrival basis—call our front desk before heading over to confirm real-time chair availability.",
  },
  {
    id: "cancellation-policy",
    question: "What is your rescheduling and cancellation policy?",
    answer:
      "Because each reservation blocks dedicated chair time with a senior barber, we ask for at least 24 hours' notice to reschedule or cancel at zero charge. Modifications made within 24 hours incur a 50% chair-hold fee; Unlimited Ember Club members receive one complimentary same-day flex reschedule per quarter.",
  },
  {
    id: "parking-transit",
    question: "Where can I park near the Mercer Street flagship?",
    answer:
      "Validated indoor garage parking is available half a block north at the Mercer-Howard Icon Garage (bring your ticket for a 40% studio validation stamp). By subway, we are a 3-minute walk from Canal St (N, Q, R, W, 6) and Spring St (C, E).",
  },
  {
    id: "consultation-first-visit",
    question: "I'm unsure which cut suits my face shape—is consultation included?",
    answer:
      "Every appointment opens with a dedicated 10-minute diagnostic consultation analyzing cranial bone structure, hair density, growth direction, and daily styling routine before a single guard or shear touches your hair.",
  },
  {
    id: "hospitality-beverages",
    question: "What studio amenities are included with my chair booking?",
    answer:
      "Every guest receives complimentary Italian double-shot espresso, Kyoto-style cold brew, sparkling mineral water, or a neat pour of Japanese whisky or Kentucky bourbon (21+), alongside warm aromatic neck towels on arrival.",
  },
];
