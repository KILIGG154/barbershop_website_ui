"use client";

import { useSyncExternalStore } from "react";
import { BRAND } from "@/config/brand";
import {
  ArrowUpRightIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from "@/components/ui/Icons";

const emptySubscribe = () => () => {};
const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

function getClientWeekdayName(): string {
  return WEEKDAYS[new Date().getDay()] ?? "";
}

export function LocationHoursCard() {
  const todayName = useSyncExternalStore(
    emptySubscribe,
    getClientWeekdayName,
    () => ""
  );

  return (
    <aside
      id="location"
      data-anim-group="location-card"
      aria-label="Studio Location and Opening Hours"
      className="flex flex-col gap-6 scroll-mt-24"
    >
      {/* Flagship Address & Direct Contact Card (150ms right-column cascade offset) */}
      <div
        data-anim="enter"
        data-anim-delay="150"
        data-crosshairs="true"
        className="anim-card border border-hairline bg-surface p-6 sm:p-8 flex flex-col gap-6 hover:border-ember"
      >
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-ember block mb-2">
            02 // FLAGSHIP COORDINATES
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-ink">
            SOHO STUDIO &amp; HOURS
          </h2>
        </div>

        <div
          data-razor-line="dark"
          className="space-y-4 text-sm border-y border-hairline py-5"
        >
          <div className="flex items-start gap-3">
            <MapPinIcon className="h-5 w-5 text-ember shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-ink">{BRAND.address.street}</p>
              <p className="text-muted">{BRAND.address.district}</p>
              <p className="text-muted">{BRAND.address.cityStateZip}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <PhoneIcon className="h-5 w-5 text-ember shrink-0" />
            <a
              href={BRAND.phoneHref}
              className="anim-link-underline inline-flex items-center min-h-10 font-mono text-sm text-ink"
            >
              {BRAND.phone}
            </a>
          </div>

          <div className="flex items-center gap-3">
            <MailIcon className="h-5 w-5 text-ember shrink-0" />
            <a
              href={BRAND.emailHref}
              className="anim-link-underline inline-flex items-center min-h-10 font-mono text-xs sm:text-sm text-muted hover:text-ink break-all"
            >
              {BRAND.email}
            </a>
          </div>
        </div>

        {/* Opening Hours Table with Drawn Schedule Header Rule & 2-Pulse Today Dot */}
        <div>
          <div data-razor-line="dark" className="mb-3">
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-ember">
              WEEKLY CHAIR SCHEDULE
            </h3>
          </div>
          <table className="w-full text-left border-collapse font-mono text-xs">
            <tbody className="divide-y divide-hairline">
              {BRAND.hours.map((entry) => {
                const isPeak =
                  entry.day === "Thursday" || entry.day === "Friday";
                const isToday = todayName === entry.day;

                return (
                  <tr key={entry.day}>
                    <th
                      scope="row"
                      className={`py-2.5 font-normal uppercase tracking-wider ${
                        isToday ? "text-ink font-semibold" : "text-muted"
                      }`}
                    >
                      {isToday && (
                        <span aria-hidden="true" className="today-pulse-dot" />
                      )}
                      {entry.day}
                      {isPeak && (
                        <span className="ml-2 text-[10px] text-ember">
                          LATE
                        </span>
                      )}
                    </th>
                    <td
                      className={`py-2.5 text-right tabular-nums ${
                        isToday ? "text-ember font-semibold" : "text-ink"
                      }`}
                    >
                      {entry.hours}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Styled Dark-Mode Architectural Map Embed Placeholder */}
      <div
        data-anim="enter"
        data-anim-delay="240"
        className="anim-card border border-hairline bg-surface p-3 hover:border-ember"
      >
        <div className="relative aspect-[16/11] w-full overflow-hidden bg-obsidian border border-hairline">
          {/* Architectural SoHo Vector Street Grid */}
          <svg
            viewBox="0 0 480 330"
            className="h-full w-full"
            role="img"
            aria-label="Dark mode architectural street map showing Blade & Ember at 418 Mercer Street between Grand and Howard in SoHo, Manhattan"
          >
            <rect width="480" height="330" fill="#0A0A0A" />
            {/* Minor Grid Blocks */}
            <g stroke="#1A1A1A" strokeWidth="1">
              <line x1="0" y1="55" x2="480" y2="55" />
              <line x1="0" y1="110" x2="480" y2="110" />
              <line x1="0" y1="220" x2="480" y2="220" />
              <line x1="0" y1="275" x2="480" y2="275" />
              <line x1="90" y1="0" x2="90" y2="330" />
              <line x1="390" y1="0" x2="390" y2="330" />
            </g>
            {/* Cast-Iron Building Footprints */}
            <g fill="#121212" stroke="#222222" strokeWidth="1">
              <rect x="115" y="70" width="105" height="75" />
              <rect x="255" y="70" width="110" height="75" />
              <rect x="115" y="180" width="105" height="75" />
              <rect x="255" y="180" width="110" height="75" />
            </g>
            {/* Primary SoHo Arteries (Broadway, Mercer St, Crosby St, Grand St, Howard St) */}
            <g stroke="#2E2E2E" strokeWidth="8">
              <line x1="238" y1="0" x2="238" y2="330" />
              <line x1="102" y1="0" x2="102" y2="330" />
              <line x1="378" y1="0" x2="378" y2="330" />
              <line x1="0" y1="162" x2="480" y2="162" />
            </g>
            {/* Highlighted Mercer Street Corridor */}
            <line
              x1="238"
              y1="0"
              x2="238"
              y2="330"
              stroke="#FF5500"
              strokeOpacity="0.35"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            {/* Street Labels */}
            <g
              fill="#737373"
              fontFamily="monospace"
              fontSize="9"
              letterSpacing="2"
            >
              <text x="16" y="154">GRAND ST</text>
              <text x="395" y="154">HOWARD ST</text>
              <text x="248" y="42" fill="#D4D4D4">
                MERCER ST
              </text>
              <text x="112" y="312">BROADWAY</text>
            </g>
            {/* Studio Location Beacon */}
            <circle
              cx="238"
              cy="162"
              r="26"
              fill="#FF5500"
              fillOpacity="0.14"
              stroke="#FF5500"
              strokeOpacity="0.5"
              strokeWidth="1"
            />
            <circle cx="238" cy="162" r="7" fill="#FF5500" />
            <circle cx="238" cy="162" r="2.5" fill="#0A0A0A" />
          </svg>

          {/* Bottom Map Bar */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 bg-obsidian/92 border border-hairline px-3.5 py-2.5 backdrop-blur-xs">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ember">
                {BRAND.address.coordinates}
              </p>
              <p className="font-mono text-xs text-ink">418 Mercer St, SoHo</p>
            </div>
            <a
              href={BRAND.address.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="anim-btn anim-btn-primary inline-flex items-center gap-1.5 min-h-10 px-3 border border-ember bg-ember text-obsidian font-mono text-[11px] font-bold uppercase tracking-[0.14em] hover:bg-ember-hover"
            >
              <span className="relative z-10">Directions</span>
              <ArrowUpRightIcon className="anim-btn-arrow relative z-10 h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}
