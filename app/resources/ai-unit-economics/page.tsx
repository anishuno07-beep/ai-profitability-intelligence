import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "A Beginner's Guide to AI SaaS Unit Economics",
  description: "An introductory guide to customer-level costs, revenue, contribution and AI SaaS unit economics.",
};

export default function ArticlePage() {
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <article className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        <Link href="/resources" className="text-sm font-semibold text-emerald-700">← Learning resources</Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[.18em] text-emerald-700">SaaS fundamentals</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">A beginner's guide to AI SaaS unit economics</h1>
        <p className="mt-5 text-lg leading-8 text-stone-600">Unit economics looks at the revenue and costs associated with serving one customer, one account or another clearly defined unit.</p>
        <div className="mt-8 space-y-6 leading-7 text-stone-700">
          <section><h2 className="text-2xl font-bold text-stone-900">Why customer-level analysis matters</h2><p className="mt-3">An average across an entire product can hide differences in customer behaviour. Some customers may make frequent requests, use larger models or generate more revenue. Looking at each customer separately helps teams understand these patterns.</p></section>
          <section><h2 className="text-2xl font-bold text-stone-900">Choose a consistent measurement period</h2><p className="mt-3">Compare revenue and costs over the same period. Monthly comparisons are often easier to interpret than mixing a full month of revenue with only a few days of usage costs. Clearly label partial periods.</p></section>
          <section><h2 className="text-2xl font-bold text-stone-900">Include the limits of a simplified calculation</h2><p className="mt-3">Revenue minus AI API costs is a useful starting point, but it is not a complete measure of contribution or net profit. A fuller analysis may need hosting, payment processing, customer support, refunds, discounts and other variable costs.</p></section>
          <section><h2 className="text-2xl font-bold text-stone-900">Avoid misleading comparisons</h2><p className="mt-3">Use the same currency, define what counts as a request, and make sure usage is attributed consistently. Check whether free trials, internal testing and failed requests are included. Document any assumptions before comparing customers.</p></section>
          <section><h2 className="text-2xl font-bold text-stone-900">Turn observations into questions</h2><p className="mt-3">If one account's costs rise, investigate whether its usage increased, its model mix changed or the data import contains duplicates. If revenue falls, check billing records and the reporting period. Analytics should guide investigation rather than replace it.</p></section>
        </div>
        <p className="mt-10 border-t border-stone-200 pt-6 text-sm text-stone-500">Educational information only; not professional financial advice. <Link href="/about" className="text-emerald-700 underline">About the project</Link>.</p>
      </article>
    </main>
  );
}
