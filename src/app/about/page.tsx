import type { Metadata } from "next";
import { BrandStorySplit } from "@/components/about/BrandStorySplit";
import { MasterBarbersGrid } from "@/components/about/MasterBarbersGrid";
import { StandardsPillars } from "@/components/about/StandardsPillars";
import { ConversionBanner } from "@/components/home/ConversionBanner";

export const metadata: Metadata = {
  title: "About Us & Master Barbers",
  description:
    "Discover Blade & Ember's SoHo grooming heritage, Japanese cobalt-steel craft, master barber roster, and surgical-grade hygiene standards.",
};

export default function AboutPage() {
  return (
    <>
      <BrandStorySplit />
      <MasterBarbersGrid />
      <StandardsPillars />
      <ConversionBanner />
    </>
  );
}
