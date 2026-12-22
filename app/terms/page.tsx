import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms for using AI Profitability Intelligence.",
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <article className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        <Link href="/" className="text-sm font-semibold text-emerald-700">← AI Profitability Intelligence</Link>
        <h1 className="mt-10 text-4xl font-bold tracking-tight">Terms of Service</h1>
        <p className="mt-3 text-sm text-stone-500">Last updated: December 22, 2026</p>
        <div className="mt-8 space-y-7 text-stone-600">
          <section><h2 className="text-xl font-bold text-stone-900">1. Using the service</h2><p className="mt-2 leading-7">By accessing AI Profitability Intelligence, you agree to use it lawfully and responsibly. Do not attempt to disrupt the service, bypass access controls, upload malicious files or access another user's workspace.</p></section>
          <section><h2 className="text-xl font-bold text-stone-900">2. Accounts and information</h2><p className="mt-2 leading-7">You are responsible for keeping your account credentials secure and for the accuracy and legality of information you upload. Do not upload personal, confidential or commercially sensitive information unless you have the authority and a suitable lawful basis to do so.</p></section>
          <section><h2 className="text-xl font-bold text-stone-900">3. Analytics limitations</h2><p className="mt-2 leading-7">Calculations use the values supplied in imported records. The service does not currently verify provider invoices, fetch live AI model prices or replace accounting systems. Results may be incomplete or inaccurate if source data is incomplete or incorrect.</p></section>
          <section><h2 className="text-xl font-bold text-stone-900">4. No professional advice</h2><p className="mt-2 leading-7">Charts, reports and insights are informational tools only. They are not financial, investment, tax, legal or accounting advice. You are responsible for checking results and obtaining professional advice where appropriate before making business decisions.</p></section>
          <section><h2 className="text-xl font-bold text-stone-900">5. Availability and changes</h2><p className="mt-2 leading-7">Features may change, be interrupted or be unavailable. We will make reasonable efforts to maintain the service but do not promise uninterrupted availability or that every feature will be error-free.</p></section>
          <section><h2 className="text-xl font-bold text-stone-900">6. Third-party services</h2><p className="mt-2 leading-7">The service relies on third-party providers, including hosting and database/authentication providers. Their services are subject to their own terms and policies.</p></section>
          <section><h2 className="text-xl font-bold text-stone-900">7. Contact and changes to these terms</h2><p className="mt-2 leading-7">These terms may be updated as the service evolves. Questions can be directed through the <Link className="text-emerald-700 underline" href="/contact">contact page</Link>.</p></section>
        </div>
        <p className="mt-10 text-sm"><Link className="text-emerald-700 underline" href="/privacy-policy">Read the Privacy Policy</Link></p>
      </article>
    </main>
  );
}
