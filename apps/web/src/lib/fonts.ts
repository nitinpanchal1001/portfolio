import { Inter, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";

/**
 * Type system:
 * - Clash Display (self-hosted variable font) — headings & display. Characterful.
 * - Inter — body. Invisible, in the good way.
 * - JetBrains Mono — "system" voice: routing badges, metrics, latency numbers.
 */

export const clash = localFont({
  src: "../fonts/ClashDisplay-Variable.woff2",
  variable: "--font-clash",
  weight: "200 700",
  display: "swap",
});

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const fontVariables = `${clash.variable} ${inter.variable} ${jetbrains.variable}`;
