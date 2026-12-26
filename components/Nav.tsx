"use client"; // needs the browser's current URL to highlight the active page

// The menu on every signed-in page: down the left side on laptops, and a bar
// across the top on phones and narrow windows.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/lib/actions";
import SubmitButton from "@/components/SubmitButton";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/pipeline", label: "Pipeline" },
  { href: "/companies", label: "Aspiration companies" },
  { href: "/cvs", label: "CVs" },
  { href: "/answers", label: "Answers" },
  { href: "/settings", label: "Settings" },
];

export default function Nav({ email, portfolioUrl }: { email: string; portfolioUrl: string | null }) {
  const path = usePathname();

  const links = (
    <>
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={path.startsWith(link.href) ? "page" : undefined}
          className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium lg:py-2 ${
            path.startsWith(link.href) ? "bg-slate-100 text-slate-900" : "text-slate-500 hover:text-slate-900"
          }`}
        >
          {link.label}
        </Link>
      ))}
      {/* Your own portfolio link, set in Settings. Hidden if you haven't added one. */}
      {portfolioUrl && (
        <a
          href={portfolioUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 lg:py-2"
        >
          Portfolio ↗
        </a>
      )}
    </>
  );

  const logo = (
    <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-slate-900">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-sm text-white">J</span>
      Job Tracker
    </Link>
  );

  const addJob = (
    <Link
      href="/jobs/new"
      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-center text-sm font-medium text-white hover:bg-indigo-500 lg:py-2"
    >
      + Add job
    </Link>
  );

  const signOutButton = (
    <form action={signOut}>
      <SubmitButton busyLabel="Signing out…" className="text-sm text-slate-500 hover:text-slate-900">
        Sign out
      </SubmitButton>
    </form>
  );

  return (
    <>
      {/* Laptops: left side */}
      <aside className="sticky top-0 hidden h-screen w-52 shrink-0 flex-col gap-6 overflow-y-auto border-r border-slate-200 bg-white p-4 lg:flex">
        {logo}
        {addJob}
        <nav aria-label="Main" className="flex flex-col gap-1">
          {links}
        </nav>
        <div className="mt-auto space-y-2 border-t border-slate-100 px-3 pt-4">
          <p className="break-all text-xs text-slate-400">{email}</p>
          {signOutButton}
        </div>
      </aside>

      {/* Phones and narrow windows: across the top */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur lg:hidden">
        <div className="flex h-14 items-center gap-4 px-4">
          {logo}
          <div className="ml-auto flex items-center gap-3">
            {addJob}
            {signOutButton}
          </div>
        </div>
        <nav aria-label="Main" className="flex gap-1 overflow-x-auto px-2 pb-2">
          {links}
        </nav>
      </header>
    </>
  );
}
