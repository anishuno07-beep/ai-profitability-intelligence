import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy information for AI Profitability Intelligence.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <article className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        <Link href="/" className="text-sm font-semibold text-emerald-700">← AI Profitability Intelligence</Link>
        <h1 className="mt-10 text-4xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="mt-3 text-sm text-stone-500">Last updated: December 22, 2026</p>
        <p className="mt-6 leading-7 text-stone-600">This policy explains how AI Profitability Intelligence (“the service”) handles information when you visit the public website or use the application. Please do not upload information that you are not authorised to share.</p>
        <div className="mt-8 space-y-7 text-stone-600">
          <section><h2 className="text-xl font-bold text-stone-900">1. Information you provide</h2><p className="mt-2 leading-7">If you create an account, authentication information such as your email address is processed through Supabase Auth. If you use the analytics application, you may submit CSV records containing customer identifiers, model names, usage counts, costs and revenue. You are responsible for ensuring you have permission to upload that information.</p></section>
          <section><h2 className="text-xl font-bold text-stone-900">2. How information is used</h2><p className="mt-2 leading-7">Information is used to authenticate accounts, store workspace records, calculate analytics, display reports, maintain service security and troubleshoot the application. The service does not claim to independently verify the accuracy of imported business records.</p></section>
          <section><h2 className="text-xl font-bold text-stone-900">3. Hosting and service providers</h2><p className="mt-2 leading-7">The application is hosted using Vercel and uses Supabase for authentication and database services. Those providers process information as needed to operate their services and under their own terms and privacy policies. Review their policies before using the application.</p></section>
          <section><h2 className="text-xl font-bold text-stone-900">4. Cookies and advertising</h2><p className="mt-2 leading-7">The service and its providers may use essential technologies needed for authentication, security and website operation. If Google AdSense or another advertising provider is enabled in the future, that provider may use cookies or similar technologies to serve, measure and personalise ads as permitted by applicable settings and law. This policy must be updated to reflect the actual advertising configuration before ads are enabled. You can learn about Google's advertising technologies in Google's own privacy documentation.</p></section>
          <section><h2 className="text-xl font-bold text-stone-900">5. Data security and retention</h2><p className="mt-2 leading-7">Reasonable technical measures, including account-based access controls, are used to protect stored workspace information. No online service can guarantee absolute security. Data may remain with the hosting, authentication or database providers while needed to provide the service or meet legitimate operational and legal requirements. Use the account and provider controls available to request deletion where supported.</p></section>
          <section><h2 className="text-xl font-bold text-stone-900">6. Children's privacy</h2><p className="mt-2 leading-7">The service is intended for people using business analytics tools and is not designed to collect personal information from children. A child should use the service only with appropriate parent or guardian involvement and should not upload personal or confidential information.</p></section>
          <section><h2 className="text-xl font-bold text-stone-900">7. Changes and contact</h2><p className="mt-2 leading-7">This policy may be updated as the service changes. For privacy questions or requests, use the contact page. A working support contact must be published there before the service is promoted broadly.</p></section>
        </div>
        <p className="mt-10 text-sm">Related: <Link className="text-emerald-700 underline" href="/terms">Terms of Service</Link> · <Link className="text-emerald-700 underline" href="/contact">Contact</Link></p>
      </article>
    </main>
  );
}
