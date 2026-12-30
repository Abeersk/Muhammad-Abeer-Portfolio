import type { Metadata, Viewport } from "next";

import { AutomationProvider } from "@/components/features/playground/AutomationProvider";
import { ResumeDialogProvider } from "@/components/features/resume/ResumeDialogProvider";
import { BackToTop } from "@/components/layout/BackToTop";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SkipLink } from "@/components/layout/SkipLink";
import { Toaster } from "@/components/ui/sonner";
import { siteConfig } from "@/data/site";
import { isResumePdfAvailable } from "@/lib/resume";
import { fontVariables } from "@/lib/fonts";
import { getSiteUrl } from "@/lib/site-url";
import { cn } from "@/lib/utils";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  authors: [{ name: siteConfig.author }],
  creator: siteConfig.author,
  applicationName: siteConfig.name,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: siteConfig.name,
    title: siteConfig.ogTitle,
    description: siteConfig.ogDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.twitterTitle,
    description: siteConfig.twitterDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#070a14",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const pdfAvailable = isResumePdfAvailable();

  return (
    <html lang="en" className={cn("dark scroll-smooth", fontVariables)}>
      <body className="bg-brand-dark font-sans text-brand-text antialiased">
        <AutomationProvider>
          <ResumeDialogProvider pdfAvailable={pdfAvailable}>
            <SkipLink />
            <SiteHeader />
            {children}
            <SiteFooter />
            <BackToTop />
            <Toaster position="bottom-right" />
          </ResumeDialogProvider>
        </AutomationProvider>
      </body>
    </html>
  );
}
