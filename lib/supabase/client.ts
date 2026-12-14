// Supabase connection used by code running in the BROWSER (e.g. the sign-in button).
// The two values come from .env.local. Both are safe to expose: the publishable key
// can only do what the database's Row Level Security rules allow.
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
