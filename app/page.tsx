import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CircleDollarSign,
  Gauge,
  LineChart,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";

export const metadata: Metadata = {
  title: "AI Profitability Intelligence | Track AI Costs, Revenue & Margins",
  description:
    "Understand the real economics of your AI products. Track API spending, customer revenue, gross profit and margins in one clear workspace. Built by Anish Singh.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "AI Profitability Intelligence",
    description: "See what your AI products really earn after AI costs. Track spending, revenue and profitability in one workspace.",
    url: "/",
    siteName: "AI Profitability Intelligence by Anish",
    type: "website",
  },
};

const features = [
  {
    icon: CircleDollarSign,
    title: "Track AI spending",
    description: "Bring usage costs into one place and understand how much your AI models are costing.",
  },
  {
    icon: BarChart3,
    title: "Measure customer profitability",
    description: "Compare customer revenue with the AI costs associated with serving each customer.",
  },
  {
    icon: LineChart,
    title: "Understand your margins",
    description: "See revenue, AI costs, gross profit and margin together instead of relying on guesswork.",
  },
  {
    icon: Target,
    title: "Spot areas to investigate",
    description: "Use customer and model breakdowns to find where costs deserve a closer look.",
  },
];

const steps = [
  ["01", "Import your data", "Bring in your AI usage and customer revenue records."],
  ["02", "Review the numbers", "Explore spending, revenue, profit and customer-level results."],
  ["03", "Make informed decisions", "Use the breakdowns to investigate costs and improve unit economics."],
];

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#fbfaf7] text-stone-900">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="AI Profitability Intelligence home">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
            <TrendingUp className="h-5 w-5" />
          </span>
          <span className="text-sm font-bold leading-tight tracking-tight sm:text-base">
            TECHIES
            <span className="block font-medium text-stone-500">AI Profitability Intelligence</span>
          </span>
        </Link>
        <nav className="flex items-center gap-3">
          <Link href="/auth/login" className="hidden rounded-full px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100 sm:inline-flex">
            Sign in
          </Link>
          <Link href="/auth/signup" className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800">
            Get started <ArrowRight className="h-4 w-4" />
          </Link>
        </nav>
      </header>

      <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:pb-28 lg:pt-20">
        <div className="absolute -left-36 top-0 h-80 w-80 rounded-full bg-emerald-100/60 blur-3xl" />
        <div className="relative">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-emerald-800">
            <Sparkles className="h-3.5 w-3.5" /> Clarity for AI business economics
          </div>
          <h1 className="max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Know what your AI product <span className="text-emerald-700">really earns.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-stone-600 sm:text-lg">
            Connect the dots between AI usage costs, customer revenue and gross profit. Make your AI business economics easier to understand.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/auth/signup" className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/10 transition hover:bg-emerald-800">
              Get started <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/auth/login" className="inline-flex items-center rounded-full border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-stone-700 transition hover:border-stone-400 hover:bg-stone-50">
              Sign in
            </Link>
          </div>
          <p className="mt-5 text-xs text-stone-500">A Techies product · Created by Anish Singh</p>
        </div>

        <div className="relative">
          <div className="rounded-3xl border border-stone-200 bg-white p-4 shadow-2xl shadow-stone-900/10 sm:p-6">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div>
                <p className="text-sm font-bold">Profitability overview</p>
                <p className="mt-1 text-xs text-stone-500">Illustrative dashboard preview</p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Overview</span>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {[
                ["AI costs", "Track spend"],
                ["Revenue", "Customer income"],
                ["Gross profit", "Revenue − AI cost"],
                ["Profit margin", "Profit ÷ revenue"],
              ].map(([label, hint]) => (
                <div key={label} className="rounded-2xl bg-stone-50 p-4">
                  <p className="text-xs font-medium text-stone-500">{label}</p>
                  <p className="mt-3 text-lg font-bold tracking-tight text-stone-800">{hint}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-2xl border border-stone-100 p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Revenue vs AI costs</p>
                <Gauge className="h-4 w-4 text-emerald-700" />
              </div>
              <div className="mt-5 flex h-28 items-end gap-2">
                {[42, 58, 48, 76, 64, 88, 70, 96, 78, 100, 84, 92].map((height, i) => (
                  <div key={i} className="flex-1 rounded-t-md bg-emerald-600/80" style={{ height: height + "%" }} />
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-stone-400">
                <span>Illustrative visualization</span><span>Not live account data</span>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-5 -left-4 hidden items-center gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-xs font-semibold shadow-lg sm:flex">
            <ShieldCheck className="h-4 w-4 text-emerald-700" /> Your workspace stays private
          </div>
        </div>
      </section>

      <section className="border-y border-stone-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-emerald-700">One clear picture</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">The numbers behind your AI business, together.</h2>
            <p className="mt-4 leading-7 text-stone-600">AI usage is only one part of the equation. Understand it alongside the revenue it helps generate.</p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, description }) => (
              <article key={title} className="rounded-2xl border border-stone-200 bg-[#fbfaf7] p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800"><Icon className="h-5 w-5" /></span>
                <h3 className="mt-5 text-base font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-emerald-700">How it works</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">From raw records to clearer decisions.</h2>
            <p className="mt-4 leading-7 text-stone-600">A practical workflow for reviewing the financial impact of AI usage.</p>
          </div>
          <div className="space-y-4">
            {steps.map(([number, title, description]) => (
              <div key={number} className="flex gap-5 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
                <span className="text-sm font-bold text-emerald-700">{number}</span>
                <div><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm leading-6 text-stone-600">{description}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-emerald-950 px-5 py-16 text-white sm:px-8 sm:py-20">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-emerald-300">Make the economics visible</p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Build with a clearer view of AI profitability.</h2>
          <p className="mx-auto mt-4 max-w-2xl leading-7 text-emerald-100/80">Explore your workspace to review AI costs, customer revenue and profitability insights.</p>
          <Link href="/auth/signup" className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-emerald-950 transition hover:bg-emerald-50">
            Create your workspace <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>© {new Date().getFullYear()} Techies · AI Profitability Intelligence. Created by Anish Singh.</p>
        <div className="flex flex-wrap gap-x-5 gap-y-2"><Link href="/about" className="hover:text-stone-900">About</Link><Link href="/resources" className="hover:text-stone-900">Resources</Link><Link href="/contact" className="hover:text-stone-900">Contact</Link><Link href="/privacy-policy" className="hover:text-stone-900">Privacy</Link><Link href="/terms" className="hover:text-stone-900">Terms</Link><Link href="/auth/login" className="hover:text-stone-900">Sign in</Link><Link href="/auth/signup" className="hover:text-stone-900">Get started</Link></div>
      </footer>
    </main>
  );
}
