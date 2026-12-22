import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AI API Cost Basics: Track Usage and Estimate Unit Economics",
  description: "Learn what to record when estimating AI API costs, how token pricing works at a high level, and why cost estimates need verification.",
};

export default function AiCostBasics() {
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <article className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        <Link href="/resources" className="text-sm font-semibold text-emerald-700">← Techies Learning Centre</Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[.18em] text-emerald-700">AI & software</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">A practical way to track AI API costs</h1>
        <p className="mt-5 text-lg leading-8 text-stone-600">AI features can have a variable cost every time someone uses them. A simple, consistent usage log makes those costs easier to understand.</p>
        <div className="mt-10 space-y-8">
          <section><h2 className="text-xl font-bold">Record the details that explain each request</h2><p className="mt-3 leading-7 text-stone-700">For each usage event, record the date, provider, exact model identifier, customer or project, input usage, output usage and the calculated cost. Also record the currency and the pricing source or date used for the estimate.</p></section>
          <section><h2 className="text-xl font-bold">Understand input and output pricing</h2><p className="mt-3 leading-7 text-stone-700">Some model providers price input and output tokens separately, and other services may use different units. Use the provider's current pricing page and the model's exact identifier. Do not copy an old price from a blog post or assume every model has the same rate.</p></section>
          <section><h2 className="text-xl font-bold">Separate AI cost from total business cost</h2><p className="mt-3 leading-7 text-stone-700">Revenue minus AI API cost can be a useful contribution-style view, but it is not the same as complete company profit. Hosting, payment fees, salaries, support, taxes and other expenses may still need to be included in a full financial model.</p></section>
          <section><h2 className="text-xl font-bold">Check estimates against provider invoices</h2><p className="mt-3 leading-7 text-stone-700">Keep a record of the pricing assumptions and compare estimates with provider usage reports or invoices. Differences can arise from retries, cached tokens, tools, image or audio usage, discounts, taxes and billing rules.</p></section>
          <section><h2 className="text-xl font-bold">Use a repeatable spreadsheet structure</h2><p className="mt-3 leading-7 text-stone-700">Start with columns for date, customer, provider, model, input units, output units, currency, unit rates, estimated cost and revenue attributed to that usage. Keep raw records so calculations can be checked later.</p></section>
        </div>
        <aside className="mt-10 rounded-2xl border border-stone-200 bg-white p-5 text-sm leading-6 text-stone-700">Pricing changes. This guide is educational, not financial advice; verify rates and billing details directly with your provider before making business decisions.</aside>
      </article>
    </main>
  );
}
