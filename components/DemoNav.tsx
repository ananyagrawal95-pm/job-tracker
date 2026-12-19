"use client"; // highlights the tab you're on

// Top bar for the public demo pages: Pipeline and Answers tabs, plus sign-in.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PORTFOLIO_URL } from "@/lib/links";

const TABS = [
  { href: "/demo", label: "Pipeline" },
  { href: "/demo/answers", label: "Answers" },
];

export default function DemoNav() {
  const path = usePathname();
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        <span className="flex items-center gap-2 font-semibold text-slate-900">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-sm text-white">J</span>
          Job Tracker
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">Demo</span>
        </span>
        <nav className="flex gap-1">
          {TABS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className={`rounded-md px-3 py-1.5 text-sm ${
                path === t.href ? "bg-slate-100 font-medium text-slate-900" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {t.label}
            </Link>
          ))}
          <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer" className="rounded-md px-3 py-1.5 text-sm text-slate-500 hover:text-slate-900">
            Portfolio ↗
          </a>
        </nav>
        <Link href="/login" className="ml-auto text-sm font-medium text-indigo-600 hover:text-indigo-500">
          Sign in to use your own tracker →
        </Link>
      </div>
    </header>
  );
}
