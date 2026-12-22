import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Providers } from "@/components/Providers";

const siteName = "Techies · AI Profitability Intelligence";
const siteUrl = "https://ai-profitability-intelligence.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteName,
  authors: [{ name: "Anish Singh" }],
  creator: "Anish Singh",
  publisher: "Techies",
  title: {
    default: siteName,
    template: `%s · ${siteName}`,
  },
  description:
    "AI Profitability Intelligence by Anish Singh. Understand AI API expenses, customer-wise costs, revenue and profitability for your AI startup.",
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName,
    title: siteName,
    description:
      "AI Profitability Intelligence by Anish Singh. Understand AI API expenses, customer-wise costs, revenue and profitability for your AI startup.",
  },
  twitter: {
    card: "summary",
    title: siteName,
    description:
      "AI Profitability Intelligence by Anish Singh. Understand AI API expenses, customer-wise costs, revenue and profitability for your AI startup.",
  },
  verification: {
    google: "Cwg3Ey7BYAnbk0dl4T6Yn7NxOQzJ8VVFUqOMAd-S9qo",
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteName,
  alternateName: ["AI Profitability Intelligence", "Techies AI Profitability Intelligence"],
  url: siteUrl,
  description:
    "AI Profitability Intelligence by Anish Singh. Understand AI API expenses, customer-wise costs, revenue and profitability for your AI startup.",
  creator: {
    "@type": "Person",
    name: "Anish Singh",
  },
  publisher: {
    "@type": "Organization",
    name: "Techies",
  },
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
