import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AI Business Learning Resources",
  description: "Practical, original guides to AI costs, customer revenue, gross profit and SaaS unit economics.",
};

const articles = [
  { href: "/resources/robotics-starter", title: "Plan your first microcontroller robotics project", desc: "Choose a measurable problem, check component compatibility and test a project safely." },
  { href: "/resources/ai-api-cost-basics", title: "A practical way to track AI API costs", desc: "Understand usage records, model pricing and the difference between AI cost and total business cost." },
  { href: "/resources/ai-costs-vs-revenue", title: "AI costs vs customer revenue: the basics", desc: "Understand the difference between usage costs, revenue and gross profit." },
  { href: "/resources/ai-unit-economics", title: "A beginner's guide to AI SaaS unit economics", desc: "Learn why customer-level costs and margins matter when building an AI product." },
  { href: "/resources/csv-profitability-data", title: "Preparing clean data for a profitability report", desc: "A practical checklist for dates, costs, revenue and customer records." },
];

export default function ResourcesPage() {
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8">
        <Link href="/" className="text-sm font-semibold text-emerald-700">← AI Profitability Intelligence</Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[.18em] text-emerald-700">Learning centre</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Understand the economics of AI products.</h1>
        <p className="mt-5 max-w-2xl leading-7 text-stone-600">Straightforward educational guides for people building or operating AI-powered products. Examples are illustrative and should not be treated as financial advice.</p>
        <div className="mt-10 grid gap-4">
          {articles.map((article) => (
            <Link key={article.href} href={article.href} className="rounded-2xl border border-stone-200 bg-white p-6 transition hover:border-emerald-300">
              <h2 className="text-xl font-bold">{article.title}</h2>
              <p className="mt-2 text-sm leading-6 text-stone-600">{article.desc}</p>
              <span className="mt-4 inline-block text-sm font-semibold text-emerald-700">Read guide →</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
