import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Preparing Clean Data for a Profitability Report",
  description: "A practical guide to preparing consistent CSV records for AI usage and customer profitability analysis.",
};

export default function ArticlePage() {
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <article className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        <Link href="/resources" className="text-sm font-semibold text-emerald-700">← Learning resources</Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[.18em] text-emerald-700">Data preparation</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Preparing clean data for a profitability report</h1>
        <p className="mt-5 text-lg leading-8 text-stone-600">A report is only useful when its underlying records are consistent, complete and understandable.</p>
        <div className="mt-8 space-y-6 leading-7 text-stone-700">
          <section><h2 className="text-2xl font-bold text-stone-900">Start with a clear schema</h2><p className="mt-3">For this application's CSV import, the required columns are date, customer_id, customer_name, ai_model, input_tokens, output_tokens, ai_cost and customer_revenue. A requests column is optional and defaults to one when omitted.</p></section>
          <section><h2 className="text-2xl font-bold text-stone-900">Keep formats consistent</h2><p className="mt-3">Use dates in YYYY-MM-DD format. Counts such as tokens and requests should be whole non-negative numbers. Enter monetary values as plain non-negative decimal numbers without currency symbols or thousands separators. Keep all monetary values in the same currency for a given report.</p></section>
          <section><h2 className="text-2xl font-bold text-stone-900">Use stable customer identifiers</h2><p className="mt-3">A customer should have a consistent identifier across rows and reporting periods. Avoid creating separate spellings or IDs for the same customer unless they genuinely represent different accounts.</p></section>
          <section><h2 className="text-2xl font-bold text-stone-900">Check for duplicates and missing periods</h2><p className="mt-3">Before importing, inspect whether records have been exported twice, whether the date range is complete and whether any values are missing. If you append files, check that the new file does not repeat records already imported.</p></section>
          <section><h2 className="text-2xl font-bold text-stone-900">Protect customer information</h2><p className="mt-3">Only upload records you are authorised to process. Use internal customer IDs where possible and avoid adding names, email addresses or other personal details that are not necessary for the analysis. Store source files securely.</p></section>
          <section><h2 className="text-2xl font-bold text-stone-900">Review the result after import</h2><p className="mt-3">Compare record counts and totals with the source export. Check the currency setting and reporting period. Investigate large differences before relying on the report for business decisions.</p></section>
        </div>
        <p className="mt-10 border-t border-stone-200 pt-6 text-sm text-stone-500">Educational information only. <Link href="/about" className="text-emerald-700 underline">Learn about the application</Link>.</p>
      </article>
    </main>
  );
}
