// The shapes of the rows we read from the database (matches 001_init.sql).
import type { CompanyCategory } from "./companyColumns";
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
  // When it was archived. Empty = it's on the board.
  archived_at: string | null;
  created_at: string;
  updated_at: string;
};

// A company on the Aspiration companies board.
export type TargetCompany = {
  id: string;
  name: string;
  category: CompanyCategory;
  position: number;
  url: string | null;
  offices: string | null;
  notes: string | null;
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
  source: "manual" | "drag" | "gmail" | "auto";
  changed_at: string;
};
