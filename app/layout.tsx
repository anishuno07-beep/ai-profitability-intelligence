import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Providers } from "@/components/Providers";

const siteName = "AI Profitability Intelligence";
const siteUrl = "https://ai-profitability-intelligence.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteName,
  title: {
    default: siteName,
    template: `%s · ${siteName}`,
  },
  description:
    "Understand AI API expenses, customer-wise costs, revenue and profitability for your AI startup.",
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName,
    title: siteName,
    description:
      "Understand AI API expenses, customer-wise costs, revenue and profitability for your AI startup.",
  },
  twitter: {
    card: "summary",
    title: siteName,
    description:
      "Understand AI API expenses, customer-wise costs, revenue and profitability for your AI startup.",
  },
  verification: {
    google: "Cwg3Ey7BYAnbk0dl4T6Yn7NxOQzJ8VVFUqOMAd-S9qo",
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteName,
  alternateName: "AI Profitability Intelligence SaaS",
  url: siteUrl,
  description:
    "Understand AI API expenses, customer-wise costs, revenue and profitability for your AI startup.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
