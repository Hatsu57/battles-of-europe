import type { Metadata, Viewport } from "next";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";
import { OG_HOME } from "@/lib/og";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const DESCRIPTION =
  "An interactive map of the battles fought in Europe, North Africa and the Middle East from AD 100 to 1945: from Adrianople and Hastings to Hattin, Waterloo, El Alamein and Stalingrad. Every battle sourced; disputed figures shown as ranges.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Battles of Europe — an interactive atlas, 100–1945",
    template: "%s · Battles of Europe",
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_GB",
    url: "/",
    title: "Battles of Europe — an interactive atlas, 100–1945",
    description: DESCRIPTION,
    images: [{ url: OG_HOME, width: 1200, height: 630, alt: "Battles of Europe: a dark map of Europe and the Mediterranean scattered with gold stars marking battles" }],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#03050a",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  // Draw under the iPhone notch and home bar; controls add safe-area padding.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
