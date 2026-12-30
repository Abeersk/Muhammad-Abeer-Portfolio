import { Fira_Code, Inter, Reenie_Beanie } from "next/font/google";

/**
 * Self-hosted fonts matching reference.html:
 * - Inter (300-900) for sans copy
 * - Fira Code (400-700) for mono labels/code
 * - Reenie Beanie (400) for the signature accent
 */
export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const firaCode = Fira_Code({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fira-code",
  display: "swap",
});

export const reenieBeanie = Reenie_Beanie({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-reenie-beanie",
  display: "swap",
  // Signature accent only appears in the Experience section, so it does not
  // need to compete with the LCP font requests above the fold.
  preload: false,
});

export const fontVariables = [
  inter.variable,
  firaCode.variable,
  reenieBeanie.variable,
].join(" ");
