import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { WorkspaceProvider } from "@/lib/workspace-context";
import { supabaseRepository } from "@/lib/supabase-repository";
import { localRepository } from "@/lib/repository";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: {
    default: "AI Profitability Intelligence",
    template: "%s · AI Profitability Intelligence",
  },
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
        <WorkspaceProvider repository={getSupabasePublicEnv() ? supabaseRepository : localRepository}>
          <AppShell>{children}</AppShell>
        </WorkspaceProvider>
      </body>
    </html>
  );
}
