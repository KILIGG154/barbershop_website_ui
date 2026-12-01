import { Suspense } from "react";
import type { Metadata } from "next";
import { BRAND } from "@/config/brand";
import {
  BookingForm,
  BookingFormSkeleton,
} from "@/components/contact/BookingForm";
import { LocationHoursCard } from "@/components/contact/LocationHoursCard";
import { FaqAccordion } from "@/components/contact/FaqAccordion";

export const metadata: Metadata = {
  title: "Book Appointment & Contact",
  description: `Reserve your chair at ${BRAND.name} SoHo (${BRAND.address.street}), inspect studio hours, or send a concierge inquiry.`,
};

export default function ContactPage() {
  return (
    <>
      {/* Editorial Header (Calm & conversion-focused: zero watermark, zero skew) */}
      <section
        data-anim-group="contact-header"
        data-razor-line="dark"
        className="border-b border-hairline bg-obsidian bg-architectural-grid pt-14 pb-12 sm:pt-20 sm:pb-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div data-anim="enter" className="inline-flex items-center gap-3 mb-5">
              <span
                className="h-[2px] w-6 bg-ember inline-block"
                aria-hidden="true"
              />
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-ember">
                SOHO CONCIERGE {"//"} {BRAND.address.street}
              </span>
            </div>
            <h1
              data-split-razor="true"
              className="font-display font-bold uppercase tracking-[-0.025em] leading-[0.92] text-[clamp(2.85rem,7vw,6rem)] text-ink mb-5"
            >
              <span className="razor-h1-real">
                CLAIM YOUR{" "}
                <span className="text-ember">CHAIR &amp; TIME</span>
              </span>
            </h1>
            <p
              data-split-lines="true"
              className="text-base sm:text-lg text-muted leading-relaxed max-w-2xl"
            >
              Select your ritual, master barber, and preferred window below for an instant confirmation pass—or reach our front desk directly by phone or email.
            </p>
          </div>
        </div>
      </section>

      {/* Main Booking + Location Grid */}
      <section className="py-16 sm:py-24 bg-obsidian">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7">
              <Suspense fallback={<BookingFormSkeleton />}>
                <BookingForm />
              </Suspense>
            </div>

            <div className="lg:col-span-5">
              <LocationHoursCard />
            </div>
          </div>
        </div>
      </section>

      {/* Quick FAQ Accordion */}
      <FaqAccordion />
    </>
  );
}
