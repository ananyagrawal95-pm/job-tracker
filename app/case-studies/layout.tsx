// Case studies are public (anyone with the link can read them, no sign-in).
// Signed-in visitors get the normal menu; everyone else gets a simple header.
import Link from "next/link";
import Nav from "@/components/Nav";
import { createClient } from "@/lib/supabase/server";
import { PORTFOLIO_URL } from "@/lib/links";

export default async function CaseStudiesLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email = data?.claims?.email as string | undefined;
  // Signed in: show that person's own portfolio link (from Settings) in their menu.
  const { data: profile } = data?.claims
    ? await supabase.from("profiles").select("portfolio_url").maybeSingle()
    : { data: null };

  return (
    <div className={`min-h-screen bg-slate-50 ${data?.claims ? "lg:flex" : ""}`}>
      {data?.claims ? (
        <Nav email={email ?? ""} portfolioUrl={profile?.portfolio_url ?? null} />
      ) : (
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4">
            <Link href="/case-studies" className="flex items-center gap-2 font-semibold text-slate-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-sm text-white">J</span>
              Case studies
            </Link>
            <a
              href={PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto text-sm text-slate-500 hover:text-slate-900"
            >
              Portfolio ↗
            </a>
            <Link href="/demo" className="ml-4 text-sm font-medium text-indigo-600 hover:text-indigo-500">
              Try the Job Tracker →
            </Link>
          </div>
        </header>
      )}
      <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
