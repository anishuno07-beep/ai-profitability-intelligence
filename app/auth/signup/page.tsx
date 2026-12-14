import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";

export default function SignupPage() {
  return <Suspense fallback={<div className="p-8 text-center text-sm text-stone-500">Loading sign up…</div>}><AuthForm mode="signup" /></Suspense>;
}
