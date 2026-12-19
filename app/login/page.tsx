// The sign-in page: one "Continue with Google" button.
import Link from "next/link";
import GoogleButton from "./GoogleButton";
import { PORTFOLIO_URL } from "@/lib/links";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
          J
        </div>
        <h1 className="text-xl font-semibold text-slate-900">Job Tracker</h1>
        <p className="mt-1 mb-6 text-sm text-slate-500">Every application, one board.</p>
        <GoogleButton />
        {error && <p className="mt-4 text-sm text-rose-600">Sign-in didn&apos;t complete. Please try again.</p>}
        <Link href="/demo" className="mt-6 block text-sm font-medium text-indigo-600 hover:underline">
          Try the demo board first (no sign-in) →
        </Link>
        <Link href="/case-studies" className="mt-3 block text-sm text-slate-500 hover:text-indigo-600">
          See my case studies →
        </Link>
        <a
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 block text-sm text-slate-500 hover:text-indigo-600"
        >
          Visit my portfolio ↗
        </a>
      </div>
    </main>
  );
}
