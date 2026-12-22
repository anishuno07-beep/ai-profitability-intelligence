import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact AI Profitability Intelligence through its official Instagram account.",
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <div className="mx-auto max-w-2xl px-5 py-14 sm:px-8">
        <Link href="/" className="text-sm font-semibold text-emerald-700">← AI Profitability Intelligence</Link>
        <h1 className="mt-10 text-4xl font-bold tracking-tight">Contact</h1>
        <p className="mt-5 leading-7 text-stone-600">For product questions, feedback and general enquiries, contact the project through its official Instagram account:</p>
        <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-stone-500">Instagram</p>
          <p className="mt-2 text-2xl font-bold">@byte_samurai07</p>
          <a
            href="https://www.instagram.com/byte_samurai07/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex rounded-full bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Visit Instagram profile ↗
          </a>
          <p className="mt-4 text-sm leading-6 text-stone-500">Please do not send passwords, payment details or confidential customer data through social media. For privacy requests, avoid sharing sensitive information in public comments.</p>
        </div>
        <p className="mt-8 text-sm text-stone-500">Product information: <Link className="text-emerald-700 underline" href="/about">About this project</Link>.</p>
      </div>
    </main>
  );
}
