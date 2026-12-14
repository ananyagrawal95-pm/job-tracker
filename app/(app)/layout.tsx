// Wraps every signed-in page (dashboard, pipeline, jobs) with the same top nav,
// so the app feels like one product. The "(app)" folder name in brackets groups
// these pages without adding "/app" to the URL.
import Nav from "@/components/Nav";
import { requireUser } from "@/lib/supabase/server";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const { user } = await requireUser();

  return (
    <div className="min-h-screen bg-slate-50">
      <Nav email={user.email ?? ""} />
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
