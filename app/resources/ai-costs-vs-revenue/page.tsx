import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AI Costs vs Customer Revenue: The Basics",
  description: "Learn how AI usage costs, customer revenue and gross profit fit together in a simple profitability review.",
};

export default function ArticlePage() {
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <article className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        <Link href="/resources" className="text-sm font-semibold text-emerald-700">← Learning resources</Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[.18em] text-emerald-700">AI business basics</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">AI costs vs customer revenue: the basics</h1>
        <p className="mt-5 text-lg leading-8 text-stone-600">An AI product can attract paying customers and still have weak economics if the cost of serving those customers is not understood.</p>
        <div className="mt-8 space-y-6 leading-7 text-stone-700">
          <section><h2 className="text-2xl font-bold text-stone-900">Separate revenue from usage cost</h2><p className="mt-3">Customer revenue is the money a business receives from a customer for a product or service. AI usage cost is the amount attributed to model or API usage. They are different measurements and should be recorded separately.</p></section>
          <section><h2 className="text-2xl font-bold text-stone-900">Calculate a simple gross profit figure</h2><p className="mt-3">For a simplified AI-usage view, subtract the AI cost attributed to a customer from that customer's revenue:</p><p className="mt-3 rounded-xl bg-white p-4 font-semibold">Illustrative gross profit = customer revenue − attributed AI cost</p><p className="mt-3">For example, if a sample customer generates ₹1,000 in revenue and the associated AI usage cost is ₹180, the difference is ₹820. This is not the business's final net profit: other expenses such as salaries, hosting, support, taxes and payment fees may still apply.</p></section>
          <section><h2 className="text-2xl font-bold text-stone-900">Look beyond a single total</h2><p className="mt-3">A total across all customers can hide important differences. One customer may use far more model capacity than another. Reviewing costs by customer, model and time period can help a team decide what to investigate next.</p></section>
          <section><h2 className="text-2xl font-bold text-stone-900">Check the quality of the inputs</h2><p className="mt-3">Use consistent dates, customer identifiers, model names and currency units. Confirm whether the cost data includes all relevant usage and whether revenue is recorded for the same period. Do not compare figures in different currencies without converting them first.</p></section>
          <section><h2 className="text-2xl font-bold text-stone-900">A useful review habit</h2><p className="mt-3">Review totals, customer-level differences and unusual changes together. Treat an unexpected result as a prompt to inspect the source records, not as proof that a customer or model is inherently unprofitable.</p></section>
        </div>
        <p className="mt-10 border-t border-stone-200 pt-6 text-sm text-stone-500">Educational information only; not accounting, tax or financial advice. <Link href="/about" className="text-emerald-700 underline">About the project</Link>.</p>
      </article>
    </main>
  );
}
