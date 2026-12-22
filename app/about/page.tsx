import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description: "Learn about AI Profitability Intelligence, its purpose, features and creator.",
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        <Link href="/" className="text-sm font-semibold text-emerald-700">← AI Profitability Intelligence</Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[.18em] text-emerald-700">About the project</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Making AI business economics easier to understand.</h1>
        <p className="mt-6 text-lg leading-8 text-stone-600">AI Profitability Intelligence is a software project created to help AI builders and small teams understand the relationship between AI usage costs, customer revenue and gross profit.</p>
        <section className="mt-10 space-y-4">
          <h2 className="text-2xl font-bold">What the product does</h2>
          <p className="leading-7 text-stone-600">Users can import structured usage and revenue records, review cost and revenue summaries, compare customer-level results, explore model usage and export reports. The product is designed to make supplied business data easier to inspect.</p>
          <h2 className="pt-4 text-2xl font-bold">How the numbers are calculated</h2>
          <p className="leading-7 text-stone-600">Gross profit in the current analytics model is calculated as customer revenue minus the AI cost supplied in the imported records. Profit margin is gross profit divided by customer revenue, multiplied by 100. These figures are only as accurate as the data provided by the user.</p>
          <h2 className="pt-4 text-2xl font-bold">What the product does not claim</h2>
          <p className="leading-7 text-stone-600">The product does not currently connect directly to AI provider billing systems, verify invoices or automatically fetch live model prices. It is an analytics aid, not accounting, tax, investment or professional financial advice.</p>
          <h2 className="pt-4 text-2xl font-bold">Creator</h2>
          <p className="leading-7 text-stone-600">AI Profitability Intelligence is built by Anish Singh as an independent software project.</p>
        </section>
        <div className="mt-12 flex flex-wrap gap-5 border-t border-stone-200 pt-6 text-sm">
          <Link href="/resources" className="text-emerald-700 hover:underline">Learning resources</Link>
          <Link href="/privacy-policy" className="text-emerald-700 hover:underline">Privacy policy</Link>
          <Link href="/terms" className="text-emerald-700 hover:underline">Terms</Link>
          <Link href="/contact" className="text-emerald-700 hover:underline">Contact</Link>
        </div>
      </div>
    </main>
  );
}
