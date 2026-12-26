// Sample jobs for the public demo board (/demo). The companies are made up.
// Nothing here touches the database.
import type { Job } from "./types";
import type { Status } from "./statuses";

type Sample = [company: string, role: string, status: Status, location: string, salary?: string, reviewNote?: string];

const SAMPLES: Sample[] = [
  ["Northwind Labs", "Product Manager", "wishlist", "Bengaluru"],
  ["Bluefin Health", "Senior Product Manager", "wishlist", "Remote", "₹45–55 LPA"],
  ["Orbit Pay", "Product Manager, Payments", "applied", "Bengaluru", "₹35–45 LPA"],
  ["Kestrel AI", "AI Product Manager", "applied", "Remote"],
  ["Lumen Retail", "Product Manager", "applied", "Mumbai", undefined, "Role guessed — the email didn't say which role."],
  ["Tidewater Logistics", "Product Manager II", "applied", "Bengaluru"],
  ["Harbour Travel", "Product Manager", "no_response", "Mumbai"],
  ["Granite Cloud", "Technical Product Manager", "interview", "Bengaluru", "₹40–50 LPA"],
  ["Saffron Foods", "Senior Product Manager", "interview", "Gurugram"],
  ["Pebble Learning", "Associate Product Manager", "rejected", "Remote"],
];

const now = new Date().toISOString();

export const DEMO_JOBS: Job[] = SAMPLES.map(([company, role, status, location, salary, reviewNote], i) => ({
  id: `demo-${i}`,
  company,
  role,
  status,
  position: (i + 1) * 1000,
  jd_text: null,
  url: null,
  salary: salary ?? null,
  location,
  notes: null,
  needs_review: Boolean(reviewNote),
  review_note: reviewNote ?? null,
  archived_at: null,
  created_at: now,
  updated_at: now,
}));
