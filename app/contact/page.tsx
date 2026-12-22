import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact information for AI Profitability Intelligence.",
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <div className="mx-auto max-w-2xl px-5 py-14 sm:px-8">
        <Link href="/" className="text-sm font-semibold text-emerald-700">← AI Profitability Intelligence</Link>
        <h1 className="mt-10 text-4xl font-bold tracking-tight">Contact</h1>
        <p className="mt-5 leading-7 text-stone-600">For product questions, feedback or privacy-related requests, a public support email will be listed here once the project owner has confirmed the address.</p>
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="font-semibold text-amber-950">Support contact setup pending</p>
          <p className="mt-2 text-sm leading-6 text-amber-900">This page is not yet a working contact channel. Please do not treat it as one. A verified support email or functioning contact form must be added before broad promotion or an AdSense application.</p>
        </div>
        <p className="mt-8 text-sm text-stone-500">Product information: <Link className="text-emerald-700 underline" href="/about">About this project</Link>.</p>
      </div>
    </main>
  );
}
