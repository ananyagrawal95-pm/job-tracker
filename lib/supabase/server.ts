// Supabase connection used by code running on the SERVER (pages and actions).
// It reads the signed-in user's session from their cookies, so every database
// query runs "as" that user — and Row Level Security only returns their rows.
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (toSet) => {
          // Pages can't write cookies (only actions and the proxy can).
          // That's fine: proxy.ts refreshes the session on every request.
          try {
            toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {}
        },
      },
    },
  );
}

// Use at the top of any signed-in page: returns the user, or sends them to /login.
//
// Two speed-ups:
//  • getClaims() checks your sign-in token's signature on the server itself,
//    instead of asking Supabase over the internet on every page (getUser did that).
//  • cache() means the layout and the page share ONE check per page load,
//    instead of each doing their own.
export const requireUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) redirect("/login");
  return { supabase, user: { id: claims.sub, email: claims.email } };
});
