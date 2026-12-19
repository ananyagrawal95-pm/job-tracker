"use client"; // needs the browser's current URL to highlight the active tab

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/lib/actions";
import SubmitButton from "@/components/SubmitButton";
import { PORTFOLIO_URL } from "@/lib/links";

const LINKS = [
  { href: "/case-studies", label: "Case studies" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/pipeline", label: "Pipeline" },
  { href: "/cvs", label: "CVs" },
  { href: "/answers", label: "Answers" },
  { href: "/remote-jobs", label: "Remote jobs" },
  { href: "/settings", label: "Settings" },
];

// The bar across the top of every signed-in page.
export default function Nav({ email }: { email: string }) {
  const path = usePathname();

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:gap-6">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-slate-900">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-sm text-white">J</span>
          <span className="hidden sm:inline">Job Tracker</span>
        </Link>

        <nav className="flex min-w-0 gap-1 overflow-x-auto">
          {LINKS.map((link) => {
            const active = path.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                  active ? "bg-slate-100 text-slate-900" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer" className="shrink-0 rounded-md px-3 py-1.5 text-sm font-medium text-slate-500 hover:text-slate-900">
            Portfolio ↗
          </a>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <Link
            href="/jobs/new"
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
          >
            + Add job
          </Link>
          <span className="hidden text-xs text-slate-400 md:inline">{email}</span>
          <form action={signOut}>
            <SubmitButton busyLabel="Signing out…" className="text-sm text-slate-500 hover:text-slate-900">
              Sign out
            </SubmitButton>
          </form>
        </div>
      </div>
    </header>
  );
}
