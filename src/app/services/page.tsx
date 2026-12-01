import type { Metadata } from "next";
import { ServicesHeader } from "@/components/services/ServicesHeader";
import { ServiceMenuTabs } from "@/components/services/ServiceMenuTabs";
import { MembershipTiers } from "@/components/services/MembershipTiers";
import { ConversionBanner } from "@/components/home/ConversionBanner";

export const metadata: Metadata = {
  title: "Services & Grooming Club",
  description:
    "Explore precision haircuts, zero-guard skin fades, four-towel straight-razor shaves, VIP grooming rituals, and the Unlimited Ember Club membership.",
};

export default function ServicesPage() {
  return (
    <>
      <ServicesHeader />
      <ServiceMenuTabs />
      <MembershipTiers />
      <ConversionBanner />
    </>
  );
}
