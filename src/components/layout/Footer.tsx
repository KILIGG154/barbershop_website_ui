import Link from "next/link";
import { BRAND, NAV_LINKS } from "@/config/brand";
import { SERVICE_CATEGORIES } from "@/data/services";
import {
  ArrowUpRightIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  RazorBladeIcon,
} from "@/components/ui/Icons";

export function Footer() {
  return (
    <footer
      data-global-footer="true"
      className="border-t border-hairline bg-obsidian text-ink"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand Manifesto */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <Link href="/" className="inline-flex items-center gap-3 w-fit">
              <span className="flex h-10 w-10 items-center justify-center border border-ember/40 bg-surface text-ember">
                <RazorBladeIcon className="h-5 w-5" />
              </span>
              <span className="font-display text-2xl font-bold uppercase tracking-[0.06em]">
                {BRAND.wordmarkPrimary}{" "}
                <span className="text-ember">{BRAND.wordmarkConnector}</span>{" "}
                {BRAND.wordmarkSecondary}
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-muted max-w-sm">
              {BRAND.description}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              {BRAND.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="anim-btn inline-flex items-center gap-1.5 min-h-11 px-3.5 border border-hairline bg-surface font-mono text-xs uppercase tracking-[0.14em] text-muted hover:border-ember hover:text-ink"
                >
                  <span>{social.label}</span>
                  <ArrowUpRightIcon className="h-3.5 w-3.5 text-ember" />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Studio Directory */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-ember">
              01 // Directory
            </h3>
            <ul className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="anim-link-underline inline-flex items-center min-h-10 w-fit text-sm text-muted hover:text-ink"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/services#memberships"
                  className="anim-link-underline inline-flex items-center min-h-10 w-fit text-sm text-ember"
                >
                  Ember Club Pass
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Ritual Menu */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-ember">
              02 // Chair Menu
            </h3>
            <ul className="flex flex-col gap-1">
              {SERVICE_CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/services#${category.id}`}
                    className="anim-link-underline inline-flex items-center min-h-10 w-fit text-sm text-muted hover:text-ink"
                  >
                    {category.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Flagship Studio & Hours */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-ember">
              03 // Flagship Studio
            </h3>
            <div className="flex flex-col gap-3 text-sm text-muted">
              <div className="flex items-start gap-2.5">
                <MapPinIcon className="h-4 w-4 text-ember shrink-0 mt-1" />
                <div>
                  <p className="text-ink font-medium">{BRAND.address.street}</p>
                  <p>{BRAND.address.cityStateZip}</p>
                </div>
              </div>
              <a
                href={BRAND.phoneHref}
                className="anim-link-underline inline-flex items-center gap-2.5 min-h-10 w-fit text-ink"
              >
                <PhoneIcon className="h-4 w-4 text-ember shrink-0" />
                <span className="font-mono text-xs tracking-wider">
                  {BRAND.phone}
                </span>
              </a>
              <a
                href={BRAND.emailHref}
                className="anim-link-underline inline-flex items-center gap-2.5 min-h-10 w-fit text-muted hover:text-ink break-all"
              >
                <MailIcon className="h-4 w-4 text-ember shrink-0" />
                <span className="font-mono text-xs">{BRAND.email}</span>
              </a>
              <div className="border-t border-hairline pt-3 mt-1 font-mono text-xs space-y-1">
                <p className="flex justify-between">
                  <span>TUE – FRI</span>
                  <span className="text-ink">09:00 – 21:00</span>
                </p>
                <p className="flex justify-between">
                  <span>SAT</span>
                  <span className="text-ink">08:30 – 19:00</span>
                </p>
                <p className="flex justify-between">
                  <span>SUN – MON</span>
                  <span className="text-ink">10:00 – 19:00</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Architectural Colophon */}
        <div className="mt-16 pt-8 border-t border-hairline flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-xs text-muted">
          <p>
            © 2026 {BRAND.name} STUDIO LLC. ALL RIGHTS RESERVED.
          </p>
          <p className="uppercase tracking-[0.18em]">
            {BRAND.address.coordinates} — NEW YORK
          </p>
        </div>
      </div>
    </footer>
  );
}
