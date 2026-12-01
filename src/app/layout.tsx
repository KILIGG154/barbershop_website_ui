import type { Metadata } from "next";
import { Oswald, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import "../styles/inner-animations.css";
import { BRAND } from "@/config/brand";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SubpageChrome } from "@/components/layout/SubpageChrome";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { InnerAnimationsProvider } from "@/components/providers/InnerAnimationsProvider";

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} | ${BRAND.tagline}`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${oswald.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-obsidian text-ink selection:bg-ember selection:text-obsidian">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-ember focus:text-obsidian focus:px-4 focus:py-2.5 focus:font-mono focus:text-xs focus:font-bold focus:uppercase"
        >
          Skip to main content
        </a>
        <SmoothScrollProvider>
          <Navbar />
          <SubpageChrome>
            <div
              aria-hidden="true"
              className="h-20 w-full shrink-0 pointer-events-none"
            />
          </SubpageChrome>
          <main id="main-content" className="flex-1">
            <InnerAnimationsProvider>{children}</InnerAnimationsProvider>
          </main>
          <SubpageChrome>
            <Footer />
          </SubpageChrome>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
