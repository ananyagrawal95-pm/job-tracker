// Wraps every signed-in page (dashboard, pipeline, jobs) with the same menu,
// so the app feels like one product. The "(app)" folder name in brackets groups
// these pages without adding "/app" to the URL.
import Nav from "@/components/Nav";
import { requireUser } from "@/lib/supabase/server";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const { user, supabase } = await requireUser();
  // Your own portfolio link from Settings (only your row is readable).
  const { data: profile } = await supabase.from("profiles").select("portfolio_url").maybeSingle();

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <Nav email={user.email ?? ""} portfolioUrl={profile?.portfolio_url ?? null} />
      <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
