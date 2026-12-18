import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: {
    default: "AI Profitability Intelligence",
    template: "%s · AI Profitability Intelligence",
  },
  description:
    "Understand AI API expenses, customer-wise costs, revenue and profitability for your AI startup.",
  verification: {
    google: "Cwg3Ey7BYAnbk0dl4T6Yn7NxOQzJ8VVFUqOMAd-S9qo",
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
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
