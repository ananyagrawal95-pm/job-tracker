// The shapes of the rows we read from the database (matches 001_init.sql).
import type { Status } from "./statuses";

export type Job = {
  id: string;
  company: string;
  role: string;
  status: Status;
  position: number;
  jd_text: string | null;
  url: string | null;
  salary: string | null;
  location: string | null;
  notes: string | null;
  // Set by the Gmail import when an email was unclear — shows a "Check" flag.
  needs_review: boolean;
  review_note: string | null;
  created_at: string;
  updated_at: string;
};

export type Contact = {
  id: string;
  job_id: string;
  name: string;
  title: string | null;
  email: string | null;
  linkedin_url: string | null;
  notes: string | null;
};

export type Cv = {
  id: string;
  name: string;
  file_path: string;
  file_name: string;
  file_size: number | null;
  created_at: string;
};

export type Answer = {
  id: string;
  question: string;
  answer: string;
  updated_at: string;
};

export type StatusEvent = {
  id: string;
  from_status: Status | null;
  to_status: Status;
  source: "manual" | "drag" | "gmail";
  changed_at: string;
};

// A company on the Remote jobs list (matches 007_remote_leads.sql).
export type Lead = {
  id: string;
  company: string;
  website: string | null;
  careers_url: string | null;
  hq: string | null;
  stage: string | null;
  india_signal: string | null;
  india_location: string | null;
  open_roles: string | null; // one per line: "Senior PM | https://…"
  salary: string | null;
  notes: string | null;
  status: "to_check" | "shortlisted" | "not_a_fit";
  source: string;
  created_at: string;
};
