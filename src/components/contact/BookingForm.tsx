"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useSearchParams } from "next/navigation";
import { BRAND } from "@/config/brand";
import { MEMBERSHIP_TIERS, SERVICES } from "@/data/services";
import { MASTER_BARBERS } from "@/data/barbers";

const emptySubscribe = () => () => {};
function getClientIsoToday(): string {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

const TIME_SLOTS = [
  "09:30 AM",
  "11:00 AM",
  "12:30 PM",
  "02:00 PM",
  "03:30 PM",
  "05:00 PM",
  "06:30 PM",
  "08:00 PM",
] as const;

interface FormValues {
  fullName: string;
  email: string;
  phone: string;
  serviceId: string;
  barberSlug: string;
  date: string;
  timeSlot: string;
  notes: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

interface ConfirmedBooking extends FormValues {
  referenceCode: string;
  serviceLabel: string;
  barberLabel: string;
}

const BOOKABLE_OPTIONS = [
  ...SERVICES.map((s) => ({
    id: s.id,
    label: `${s.name} — $${s.price} (${s.duration})`,
  })),
  ...MEMBERSHIP_TIERS.map((m) => ({
    id: m.id,
    label: `${m.name} — $${m.price}/mo (Membership)`,
  })),
];

function validateField(name: keyof FormValues, value: string): string {
  const trimmed = value.trim();
  switch (name) {
    case "fullName":
      if (!trimmed) return "Enter your full name so we can reserve your chair.";
      if (trimmed.length < 2) return "Name must be at least 2 characters.";
      return "";
    case "email":
      if (!trimmed) return "Enter an email address for your booking confirmation.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return "Enter a valid email address (for example, name@domain.com).";
      }
      return "";
    case "phone":
      if (!trimmed) return "Enter a mobile number for SMS chair reminders.";
      if (trimmed.replace(/\D/g, "").length < 7) {
        return "Enter a valid phone number with at least 7 digits.";
      }
      return "";
    case "serviceId":
      if (!trimmed) return "Select a preferred service or membership.";
      return "";
    case "date":
      if (!trimmed) return "Choose a preferred appointment date.";
      return "";
    case "timeSlot":
      if (!trimmed) return "Select a preferred appointment time slot.";
      return "";
    default:
      return "";
  }
}

function StrokeDrawCheck({
  variant = "field",
}: {
  variant?: "field" | "submit";
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      className={
        variant === "submit"
          ? "anim-stroke-check-submit h-5 w-5"
          : "anim-stroke-check h-4 w-4"
      }
    >
      <path strokeLinecap="square" strokeLinejoin="miter" d="M4 10.5l4 4 8-8.5" />
    </svg>
  );
}

export function BookingForm() {
  const searchParams = useSearchParams();
  const queryService = searchParams.get("service") ?? "";
  const queryBarber = searchParams.get("barber") ?? "";

  const matchedService = BOOKABLE_OPTIONS.some((o) => o.id === queryService)
    ? queryService
    : SERVICES[0].id;

  const matchedBarber = MASTER_BARBERS.some((b) => b.slug === queryBarber)
    ? queryBarber
    : "first-available";

  return (
    <BookingFormInner
      key={`${matchedService}::${matchedBarber}`}
      initialService={matchedService}
      initialBarber={matchedBarber}
    />
  );
}

function BookingFormInner({
  initialService,
  initialBarber,
}: {
  initialService: string;
  initialBarber: string;
}) {
  const minDate = useSyncExternalStore(
    emptySubscribe,
    getClientIsoToday,
    () => ""
  );

  const [values, setValues] = useState<FormValues>({
    fullName: "",
    email: "",
    phone: "",
    serviceId: initialService,
    barberSlug: initialBarber,
    date: "",
    timeSlot: "02:00 PM",
    notes: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<
    Partial<Record<keyof FormValues, boolean>>
  >({});
  const [shaking, setShaking] = useState<
    Partial<Record<keyof FormValues, boolean>>
  >({});
  const [submitPhase, setSubmitPhase] = useState<"idle" | "loading" | "success">(
    "idle"
  );
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);

  const receiptRef = useRef<HTMLDivElement>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const submitTimersRef = useRef<number[]>([]);

  const effectiveDate = values.date || minDate;

  const triggerFieldShake = useCallback((fields: (keyof FormValues)[]) => {
    if (fields.length === 0) return;
    setShaking((prev) => {
      const next = { ...prev };
      for (const f of fields) next[f] = true;
      return next;
    });
    const tid = window.setTimeout(() => {
      setShaking((prev) => {
        const next = { ...prev };
        for (const f of fields) delete next[f];
        return next;
      });
    }, 260);
    submitTimersRef.current.push(tid);
  }, []);

  useEffect(() => {
    const timers = submitTimersRef.current;
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, []);

  // Mask-reveal confirmation pass smoothly via WAAPI using V3 tokens
  useEffect(() => {
    if (!confirmed || !receiptRef.current) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const el = receiptRef.current;
    const anim = el.animate(
      [
        {
          opacity: 0,
          clipPath: "inset(0 0 100% 0)",
          transform: "translate3d(0, 14px, 0)",
        },
        {
          opacity: 1,
          clipPath: "inset(0 0 0% 0)",
          transform: "translate3d(0, 0, 0)",
        },
      ],
      {
        duration: 560,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "both",
      }
    );
    anim.onfinish = () => {
      anim.cancel();
    };
  }, [confirmed]);

  const handleChange = (name: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (touched[name] || errors[name]) {
      const nextErr = validateField(name, value);
      setErrors((prev) => {
        const copy = { ...prev };
        if (nextErr) copy[name] = nextErr;
        else delete copy[name];
        return copy;
      });
    }
  };

  const handleBlur = (name: keyof FormValues) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const valToCheck = name === "date" ? effectiveDate : values[name];
    const err = validateField(name, valToCheck);
    setErrors((prev) => {
      const copy = { ...prev };
      if (err) copy[name] = err;
      else delete copy[name];
      return copy;
    });
    if (err) {
      triggerFieldShake([name]);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitPhase !== "idle") return;

    const resolvedValues: FormValues = {
      ...values,
      date: effectiveDate,
    };

    const requiredFields: (keyof FormValues)[] = [
      "fullName",
      "email",
      "phone",
      "serviceId",
      "date",
      "timeSlot",
    ];

    const nextErrors: FormErrors = {};
    const nextTouched: Partial<Record<keyof FormValues, boolean>> = {};
    for (const key of requiredFields) {
      nextTouched[key] = true;
      const msg = validateField(key, resolvedValues[key]);
      if (msg) nextErrors[key] = msg;
    }

    setTouched((prev) => ({ ...prev, ...nextTouched }));
    setErrors(nextErrors);

    const invalidKeys = Object.keys(nextErrors) as (keyof FormValues)[];
    if (invalidKeys.length > 0) {
      triggerFieldShake(invalidKeys);
      requestAnimationFrame(() => {
        errorSummaryRef.current?.focus();
      });
      return;
    }

    const selectedServiceObj = BOOKABLE_OPTIONS.find(
      (o) => o.id === resolvedValues.serviceId
    );
    const selectedBarberObj = MASTER_BARBERS.find(
      (b) => b.slug === resolvedValues.barberSlug
    );

    const codeNum = 1000 + Math.floor(Math.random() * 9000);
    const bookingPayload: ConfirmedBooking = {
      ...resolvedValues,
      referenceCode: `BE-${codeNum}`,
      serviceLabel: selectedServiceObj?.label ?? resolvedValues.serviceId,
      barberLabel: selectedBarberObj
        ? `${selectedBarberObj.name} (${selectedBarberObj.chairNumber})`
        : "First Available Master Barber",
    };

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      setConfirmed(bookingPayload);
      return;
    }

    // In-place loading spinner -> 400ms stroke-draw check -> mask-revealed confirmation pass
    setSubmitPhase("loading");
    const t1 = window.setTimeout(() => {
      setSubmitPhase("success");
      const t2 = window.setTimeout(() => {
        setSubmitPhase("idle");
        setConfirmed(bookingPayload);
      }, 420);
      submitTimersRef.current.push(t2);
    }, 240);
    submitTimersRef.current.push(t1);
  };

  const activeErrorEntries = Object.entries(errors) as [
    keyof FormValues,
    string,
  ][];

  const isFieldValid = (name: "fullName" | "phone" | "email") =>
    Boolean(touched[name] && !errors[name] && values[name].trim().length > 0);

  return (
    <div
      data-anim-group="booking-form"
      data-stagger-ms="80"
      data-crosshairs="true"
      className="relative border border-hairline bg-surface p-6 sm:p-10"
    >
      {confirmed ? (
        <div
          ref={receiptRef}
          role="status"
          aria-live="polite"
          className="booking-receipt-card flex flex-col gap-6"
        >
          <div className="flex items-center justify-between border-b border-hairline pb-5">
            <div className="inline-flex items-center gap-3">
              <span className="anim-check-in flex h-10 w-10 items-center justify-center bg-ember text-obsidian">
                <StrokeDrawCheck variant="submit" />
              </span>
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-ember">
                  CHAIR RESERVATION CONFIRMED
                </p>
                <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-ink">
                  REF {"//"} {confirmed.referenceCode}
                </h2>
              </div>
            </div>
            <span className="hidden sm:inline-block border border-ember/50 bg-ember/10 px-3 py-1 font-mono text-xs uppercase tracking-[0.18em] text-ember">
              INSTANT PASS
            </span>
          </div>

          <p className="text-sm sm:text-base text-muted leading-relaxed">
            Thank you,{" "}
            <span className="text-ink font-semibold">{confirmed.fullName}</span>
            . A confirmation pass and calendar invite have been queued for{" "}
            <span className="text-ink font-mono text-sm">
              {confirmed.email}
            </span>
            . Please arrive 5 minutes early for complimentary espresso or cold
            brew.
          </p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-y border-hairline py-6">
            <div className="border border-hairline bg-obsidian p-4">
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ember mb-1">
                SELECTED RITUAL
              </dt>
              <dd className="text-sm font-medium text-ink">
                {confirmed.serviceLabel}
              </dd>
            </div>
            <div className="border border-hairline bg-obsidian p-4">
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ember mb-1">
                MASTER BARBER
              </dt>
              <dd className="text-sm font-medium text-ink">
                {confirmed.barberLabel}
              </dd>
            </div>
            <div className="border border-hairline bg-obsidian p-4">
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ember mb-1">
                DATE &amp; CHAIR WINDOW
              </dt>
              <dd className="font-mono text-sm font-semibold text-ink tabular-nums">
                {confirmed.date} @ {confirmed.timeSlot}
              </dd>
            </div>
            <div className="border border-hairline bg-obsidian p-4">
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ember mb-1">
                STUDIO ADDRESS
              </dt>
              <dd className="text-sm font-medium text-ink">
                {BRAND.address.street}, SoHo
              </dd>
            </div>
          </dl>

          {confirmed.notes && (
            <div className="border border-hairline bg-obsidian p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted mb-1">
                CONSULTATION NOTES
              </p>
              <p className="text-sm text-ink">{confirmed.notes}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => setConfirmed(null)}
              className="anim-btn anim-btn-primary min-h-12 px-6 bg-ember text-obsidian font-display text-sm font-bold uppercase tracking-[0.14em] hover:bg-ember-hover cursor-pointer"
            >
              <span className="relative z-10">
                Modify or Book Another Chair
              </span>
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
          <div
            data-anim="enter"
            data-razor-line="dark"
            className="border-b border-hairline pb-5"
          >
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-ember block mb-2">
              01 // DIRECT RESERVATION &amp; CONCIERGE INQUIRY
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-ink">
              BOOK YOUR CHAIR
            </h2>
          </div>

          {/* Accessible Error Summary */}
          {activeErrorEntries.length > 0 && (
            <div
              ref={errorSummaryRef}
              tabIndex={-1}
              role="alert"
              aria-labelledby="booking-error-summary-title"
              className="anim-error-msg border-l-4 border-ember bg-obsidian p-4 sm:p-5"
            >
              <p
                id="booking-error-summary-title"
                className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-ember mb-2"
              >
                Please review {activeErrorEntries.length} highlighted field
                {activeErrorEntries.length > 1 ? "s" : ""}:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-ink">
                {activeErrorEntries.map(([field, message]) => (
                  <li key={field}>
                    <a
                      href={`#field-${field}`}
                      className="underline hover:text-ember"
                    >
                      {message}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Row 1: Name + Phone */}
          <div
            data-anim="enter"
            className="grid grid-cols-1 sm:grid-cols-2 gap-5"
          >
            <div className="flex flex-col gap-2">
              <label
                htmlFor="field-fullName"
                className="font-mono text-xs uppercase tracking-[0.18em] text-ink"
              >
                Full Name <span className="text-ember">*</span>
              </label>
              <div
                data-shake={shaking.fullName ? "true" : undefined}
                className="field-razor-wrap"
              >
                <input
                  id="field-fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  value={values.fullName}
                  onChange={(e) => handleChange("fullName", e.target.value)}
                  onBlur={() => handleBlur("fullName")}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? "err-fullName" : undefined}
                  placeholder="e.g. Julian Sterling"
                  className={`anim-field-input min-h-12 px-4 pr-10 bg-obsidian border text-sm text-ink placeholder:text-muted/60 ${
                    errors.fullName
                      ? "border-ember"
                      : "border-hairline focus:border-ember"
                  }`}
                />
                {isFieldValid("fullName") && (
                  <span aria-hidden="true" className="field-valid-badge">
                    <StrokeDrawCheck />
                  </span>
                )}
              </div>
              {errors.fullName && (
                <p
                  id="err-fullName"
                  className="anim-error-msg font-mono text-xs text-ember"
                >
                  {errors.fullName}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="field-phone"
                className="font-mono text-xs uppercase tracking-[0.18em] text-ink"
              >
                Mobile Number <span className="text-ember">*</span>
              </label>
              <div
                data-shake={shaking.phone ? "true" : undefined}
                className="field-razor-wrap"
              >
                <input
                  id="field-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={values.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  onBlur={() => handleBlur("phone")}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "err-phone" : undefined}
                  placeholder="+1 (212) 555-0140"
                  className={`anim-field-input min-h-12 px-4 pr-10 bg-obsidian border text-sm text-ink placeholder:text-muted/60 ${
                    errors.phone
                      ? "border-ember"
                      : "border-hairline focus:border-ember"
                  }`}
                />
                {isFieldValid("phone") && (
                  <span aria-hidden="true" className="field-valid-badge">
                    <StrokeDrawCheck />
                  </span>
                )}
              </div>
              {errors.phone && (
                <p
                  id="err-phone"
                  className="anim-error-msg font-mono text-xs text-ember"
                >
                  {errors.phone}
                </p>
              )}
            </div>
          </div>

          {/* Row 2: Email */}
          <div data-anim="enter" className="flex flex-col gap-2">
            <label
              htmlFor="field-email"
              className="font-mono text-xs uppercase tracking-[0.18em] text-ink"
            >
              Email Address <span className="text-ember">*</span>
            </label>
            <div
              data-shake={shaking.email ? "true" : undefined}
              className="field-razor-wrap"
            >
              <input
                id="field-email"
                name="email"
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={(e) => handleChange("email", e.target.value)}
                onBlur={() => handleBlur("email")}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "err-email" : undefined}
                placeholder="client@domain.com"
                className={`anim-field-input min-h-12 px-4 pr-10 bg-obsidian border text-sm text-ink placeholder:text-muted/60 ${
                  errors.email
                    ? "border-ember"
                    : "border-hairline focus:border-ember"
                }`}
              />
              {isFieldValid("email") && (
                <span aria-hidden="true" className="field-valid-badge">
                  <StrokeDrawCheck />
                </span>
              )}
            </div>
            {errors.email && (
              <p
                id="err-email"
                className="anim-error-msg font-mono text-xs text-ember"
              >
                {errors.email}
              </p>
            )}
          </div>

          {/* Row 3: Preferred Service + Preferred Barber */}
          <div
            data-anim="enter"
            className="grid grid-cols-1 sm:grid-cols-2 gap-5"
          >
            <div className="flex flex-col gap-2">
              <label
                htmlFor="field-serviceId"
                className="font-mono text-xs uppercase tracking-[0.18em] text-ink"
              >
                Preferred Ritual / Club <span className="text-ember">*</span>
              </label>
              <div className="field-razor-wrap">
                <select
                  id="field-serviceId"
                  name="serviceId"
                  value={values.serviceId}
                  onChange={(e) => handleChange("serviceId", e.target.value)}
                  onBlur={() => handleBlur("serviceId")}
                  className="anim-field-input min-h-12 px-4 bg-obsidian border border-hairline text-sm text-ink focus:border-ember cursor-pointer"
                >
                  {BOOKABLE_OPTIONS.map((opt) => (
                    <option
                      key={opt.id}
                      value={opt.id}
                      className="bg-obsidian text-ink"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="field-barberSlug"
                className="font-mono text-xs uppercase tracking-[0.18em] text-ink"
              >
                Preferred Master Barber
              </label>
              <div className="field-razor-wrap">
                <select
                  id="field-barberSlug"
                  name="barberSlug"
                  value={values.barberSlug}
                  onChange={(e) => handleChange("barberSlug", e.target.value)}
                  className="anim-field-input min-h-12 px-4 bg-obsidian border border-hairline text-sm text-ink focus:border-ember cursor-pointer"
                >
                  <option value="first-available" className="bg-obsidian text-ink">
                    First Available Master Barber
                  </option>
                  {MASTER_BARBERS.map((barber) => (
                    <option
                      key={barber.slug}
                      value={barber.slug}
                      className="bg-obsidian text-ink"
                    >
                      {barber.name} — {barber.chairNumber} ({barber.role})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Row 4: Date + Time Slot Pills */}
          <div
            data-anim="enter"
            className="grid grid-cols-1 sm:grid-cols-12 gap-5"
          >
            <div className="sm:col-span-5 flex flex-col gap-2">
              <label
                htmlFor="field-date"
                className="font-mono text-xs uppercase tracking-[0.18em] text-ink"
              >
                Preferred Date <span className="text-ember">*</span>
              </label>
              <div
                data-shake={shaking.date ? "true" : undefined}
                className="field-razor-wrap"
              >
                <input
                  id="field-date"
                  name="date"
                  type="date"
                  min={minDate || undefined}
                  value={effectiveDate}
                  onChange={(e) => handleChange("date", e.target.value)}
                  onBlur={() => handleBlur("date")}
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={errors.date ? "err-date" : undefined}
                  className={`anim-field-input min-h-12 px-4 bg-obsidian border font-mono text-sm text-ink scheme-dark ${
                    errors.date
                      ? "border-ember"
                      : "border-hairline focus:border-ember"
                  }`}
                />
              </div>
              {errors.date && (
                <p
                  id="err-date"
                  className="anim-error-msg font-mono text-xs text-ember"
                >
                  {errors.date}
                </p>
              )}
            </div>

            <div className="sm:col-span-7 flex flex-col gap-2">
              <span
                id="time-slot-group-label"
                className="font-mono text-xs uppercase tracking-[0.18em] text-ink"
              >
                Preferred Chair Window <span className="text-ember">*</span>
              </span>
              <div
                role="radiogroup"
                aria-labelledby="time-slot-group-label"
                className="grid grid-cols-2 sm:grid-cols-4 gap-2"
              >
                {TIME_SLOTS.map((slot) => {
                  const selected = values.timeSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleChange("timeSlot", slot)}
                      className={`anim-btn min-h-11 px-2 font-mono text-xs tabular-nums border cursor-pointer ${
                        selected
                          ? "bg-ember border-ember text-obsidian font-bold"
                          : "bg-obsidian border-hairline text-muted hover:border-ember hover:text-ink"
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 5: Notes */}
          <div data-anim="enter" className="flex flex-col gap-2">
            <label
              htmlFor="field-notes"
              className="font-mono text-xs uppercase tracking-[0.18em] text-ink"
            >
              Consultation Notes / Beverage Preference{" "}
              <span className="text-muted">(Optional)</span>
            </label>
            <div className="field-razor-wrap">
              <textarea
                id="field-notes"
                name="notes"
                rows={3}
                value={values.notes}
                onChange={(e) => handleChange("notes", e.target.value)}
                placeholder="Share hair growth history, upcoming event details, or espresso / cold brew preference..."
                className="anim-field-input p-4 bg-obsidian border border-hairline text-sm text-ink placeholder:text-muted/60 focus:border-ember resize-y block"
              />
            </div>
          </div>

          {/* Submit (In-place spinner -> 400ms stroke-draw check keeps button width/height 100% fixed) */}
          <div
            data-anim="enter"
            className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <p className="font-mono text-[11px] text-muted">
              No prepayment required. Free rescheduling up to 24h prior.
            </p>
            <button
              type="submit"
              disabled={submitPhase !== "idle"}
              className="anim-btn anim-btn-primary relative min-h-13 px-8 bg-ember text-obsidian font-display text-sm font-bold uppercase tracking-[0.16em] hover:bg-ember-hover cursor-pointer shrink-0"
            >
              <span
                className={`relative z-10 transition-opacity duration-150 ${
                  submitPhase !== "idle" ? "opacity-0" : "opacity-100"
                }`}
              >
                Confirm Appointment
              </span>

              {submitPhase === "loading" && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 z-10 flex items-center justify-center"
                >
                  <span className="anim-spinner h-5 w-5 rounded-full border-2 border-obsidian/30 border-t-obsidian" />
                </span>
              )}

              {submitPhase === "success" && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 z-10 flex items-center justify-center text-obsidian"
                >
                  <StrokeDrawCheck variant="submit" />
                </span>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export function BookingFormSkeleton() {
  return (
    <div className="border border-hairline bg-surface p-6 sm:p-10 space-y-6">
      <div className="h-8 w-56 bg-obsidian border border-hairline" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="h-12 bg-obsidian border border-hairline" />
        <div className="h-12 bg-obsidian border border-hairline" />
      </div>
      <div className="h-12 bg-obsidian border border-hairline" />
      <div className="h-28 bg-obsidian border border-hairline" />
    </div>
  );
}
