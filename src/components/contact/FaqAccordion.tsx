"use client";

import { useState } from "react";
import { FAQS } from "@/data/faqs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PlusIcon } from "@/components/ui/Icons";

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(FAQS[0].id);

  return (
    <section
      data-anim-group="faq-section"
      className="py-20 sm:py-28 bg-alabaster text-obsidian bg-architectural-grid-light border-t border-neutral-300"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          theme="light"
          align="center"
          eyebrow="03 // STUDIO ETIQUETTE & LOGISTICS"
          title="FREQUENTLY ASKED"
          titleAccent="QUESTIONS"
          description="Everything you need to know regarding walk-in windows, validated SoHo garage parking, and rescheduling etiquette."
          className="mb-12"
        />

        <div className="faq-list flex flex-col gap-3">
          {FAQS.map((item, idx) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const triggerId = `faq-trigger-${item.id}`;

            return (
              <div
                key={item.id}
                data-anim="enter"
                className={`faq-row border ${
                  isOpen
                    ? "border-ember bg-obsidian text-ink"
                    : "border-obsidian/20 bg-white text-obsidian hover:border-obsidian/50"
                }`}
              >
                <h3>
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between gap-4 p-5 sm:p-6 text-left min-h-14 cursor-pointer"
                  >
                    <span className="flex items-baseline gap-3.5">
                      <span className="font-mono text-xs text-ember font-semibold tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="font-display text-lg sm:text-xl font-bold uppercase tracking-wide">
                        {item.question}
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      className={`flex h-9 w-9 shrink-0 items-center justify-center border transition-transform duration-200 ${
                        isOpen
                          ? "rotate-45 border-ember bg-ember text-obsidian"
                          : "border-obsidian/20 text-obsidian"
                      }`}
                    >
                      <PlusIcon className="h-4 w-4" />
                    </span>
                  </button>
                </h3>

                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className="anim-error-msg"
                  >
                    <p className="px-5 sm:px-6 pb-6 pt-1 pl-12 sm:pl-14 text-sm sm:text-base leading-relaxed text-muted">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
