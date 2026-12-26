"use server";
// =============================================================================
// Every change to your data goes through this file.
// "use server" means these functions run on the server, even when a button in
// the browser calls them. Each one: talk to the database → refresh the pages
// that show that data → (sometimes) send you to another page.
// =============================================================================

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, requireUser } from "@/lib/supabase/server";
import { isCompanyCategory, type CompanyCategory } from "@/lib/companyColumns";
import { isStatus, type Status } from "@/lib/statuses";
import type { TargetCompany } from "@/lib/types";

// Read the job form's fields into an object the database understands.
// Empty boxes become null (nothing) rather than "".
function jobFromForm(form: FormData) {
  const text = (name: string) => {
    const value = String(form.get(name) ?? "").trim();
    return value === "" ? null : value;
  };
  const status = form.get("status");
  return {
    company: text("company") ?? "",
    role: text("role") ?? "",
    status: isStatus(status) ? status : "wishlist",
    url: text("url"),
    salary: text("salary"),
    location: text("location"),
    jd_text: text("jd_text"),
    notes: text("notes"),
  };
}

// Throw a readable error if the database said no.
function check(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

// Tidy a pasted web link. Only http/https links are allowed, so a link can't
// run code when clicked. Empty stays empty.
function cleanUrl(value: FormDataEntryValue | null) {
  let url = String(value ?? "").trim();
  if (!url) return null;
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  try {
    new URL(url);
  } catch {
    throw new Error("That doesn't look like a website link.");
  }
  return url;
}

// After any change, tell Next.js these pages have new data to show.
function refreshPages(jobId?: string) {
  revalidatePath("/dashboard");
  revalidatePath("/pipeline");
  revalidatePath("/settings"); // the archived jobs list
  if (jobId) revalidatePath(`/jobs/${jobId}`);
}

// ---- Jobs -------------------------------------------------------------------

export async function createJob(form: FormData) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("jobs")
    // position = current time, so a new card lands at the bottom of its column
    .insert({ ...jobFromForm(form), position: Date.now() })
    .select("id")
    .single();
  check(error);
  refreshPages();
  redirect(`/jobs/${data!.id}`);
}

export async function updateJob(jobId: string, form: FormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("jobs")
    // last_change_source tells the timeline trigger this came from the edit form
    // Saving the form also clears the "Check" flag — you've looked at it.
    .update({ ...jobFromForm(form), last_change_source: "manual", needs_review: false, review_note: null })
    .eq("id", jobId);
  check(error);
  refreshPages(jobId);
  redirect(`/jobs/${jobId}`);
}

// "Looks right" on a flagged job: clear the Check flag.
export async function markJobReviewed(jobId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("jobs").update({ needs_review: false, review_note: null }).eq("id", jobId);
  check(error);
  refreshPages(jobId);
}

export async function deleteJob(jobId: string) {
  const supabase = await createClient();
  // Contacts and timeline rows are deleted automatically ("on delete cascade").
  const { error } = await supabase.from("jobs").delete().eq("id", jobId);
  check(error);
  refreshPages();
  redirect("/pipeline");
}

// Called when you drop a card on the board: new column + new place in that column.
export async function moveJob(jobId: string, status: Status, position: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("jobs")
    .update({ status, position, last_change_source: "drag" })
    .eq("id", jobId);
  check(error);
  refreshPages(jobId);
}

// Take a job off the board without deleting anything.
export async function archiveJob(jobId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("jobs").update({ archived_at: new Date().toISOString() }).eq("id", jobId);
  check(error);
  refreshPages(jobId);
}

// Put an archived job back in the column it came from.
export async function restoreJob(jobId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("jobs").update({ archived_at: null }).eq("id", jobId);
  check(error);
  refreshPages(jobId);
}

// ---- Aspiration companies ---------------------------------------------------

// Add a company (id = null) or save changes to one. Returns the saved row.
export async function saveCompany(id: string | null, category: CompanyCategory, form: FormData): Promise<TargetCompany> {
  const text = (name: string) => String(form.get(name) ?? "").trim() || null;
  const name = text("name");
  if (!name || !isCompanyCategory(category)) throw new Error("Company name is required.");
  const fields = { name, url: cleanUrl(form.get("url")), offices: text("offices"), notes: text("notes") };

  const supabase = await createClient();
  const { data, error } = await (id
    ? supabase.from("target_companies").update(fields).eq("id", id)
    : supabase.from("target_companies").insert({ ...fields, category, position: Date.now() })
  )
    .select("*")
    .single<TargetCompany>();
  check(error);
  revalidatePath("/companies");
  return data!;
}

export async function moveCompany(id: string, category: CompanyCategory, position: number) {
  if (!isCompanyCategory(category)) throw new Error("Unknown column.");
  const supabase = await createClient();
  const { error } = await supabase.from("target_companies").update({ category, position }).eq("id", id);
  check(error);
  revalidatePath("/companies");
}

export async function deleteCompany(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("target_companies").delete().eq("id", id);
  check(error);
  revalidatePath("/companies");
}

// Name the third column. Empty = nameless again.
export async function renameCompanyColumn(name: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("profiles")
    .upsert({ user_id: user.id, company_column_name: name.trim().slice(0, 40) || null, updated_at: new Date().toISOString() });
  check(error);
  revalidatePath("/companies");
}

// ---- Contacts ---------------------------------------------------------------

export async function addContact(jobId: string, form: FormData) {
  const text = (name: string) => String(form.get(name) ?? "").trim() || null;
  const name = text("name");
  if (!name) return; // a contact needs at least a name

  const supabase = await createClient();
  const { error } = await supabase.from("contacts").insert({
    job_id: jobId,
    name,
    title: text("title"),
    email: text("email"),
    linkedin_url: text("linkedin_url"),
  });
  check(error);
  refreshPages(jobId);
}

export async function deleteContact(contactId: string, jobId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("contacts").delete().eq("id", contactId);
  check(error);
  refreshPages(jobId);
}

// ---- CVs --------------------------------------------------------------------
// (Uploading happens straight from the browser to Supabase Storage — see
// components/CvUploadForm.tsx — because CV files are too big to pass through here.)

export async function renameCv(cvId: string, form: FormData) {
  const name = String(form.get("name") ?? "").trim();
  if (!name) return;
  const supabase = await createClient();
  const { error } = await supabase.from("cvs").update({ name }).eq("id", cvId);
  check(error);
  revalidatePath("/cvs");
}

export async function deleteCv(cvId: string) {
  const supabase = await createClient();
  // Find where the file is stored, delete the file, then delete the row.
  const { data: cv } = await supabase.from("cvs").select("file_path").eq("id", cvId).single();
  if (cv) await supabase.storage.from("cvs").remove([cv.file_path]);
  const { error } = await supabase.from("cvs").delete().eq("id", cvId);
  check(error);
  revalidatePath("/cvs");
}

// ---- Saved answers ----------------------------------------------------------

function answerFromForm(form: FormData) {
  return {
    question: String(form.get("question") ?? "").trim(),
    answer: String(form.get("answer") ?? "").trim(),
  };
}

export async function createAnswer(form: FormData) {
  const fields = answerFromForm(form);
  if (!fields.question || !fields.answer) return;
  const supabase = await createClient();
  const { error } = await supabase.from("answers").insert(fields);
  check(error);
  revalidatePath("/answers");
}

export async function updateAnswer(answerId: string, form: FormData) {
  const fields = answerFromForm(form);
  if (!fields.question || !fields.answer) return;
  const supabase = await createClient();
  const { error } = await supabase
    .from("answers")
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq("id", answerId);
  check(error);
  revalidatePath("/answers");
}

export async function deleteAnswer(answerId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("answers").delete().eq("id", answerId);
  check(error);
  revalidatePath("/answers");
}

// ---- Profile ----------------------------------------------------------------

// Save (or clear) your portfolio link.
export async function savePortfolioUrl(form: FormData) {
  const url = cleanUrl(form.get("portfolio_url"));
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await supabase
    .from("profiles")
    .upsert({ user_id: user.id, portfolio_url: url, updated_at: new Date().toISOString() });
  check(error);
  revalidatePath("/", "layout");
}

// ---- Sign out ---------------------------------------------------------------

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

// ---- Gmail import key -------------------------------------------------------

// Make a new secret import key for Claude's Gmail import, and return it ONCE.
// The database keeps only a scrambled copy (hash), so the key can't be read
// back later — make a new one if you lose it (the old one stops working).
export async function createImportKey(): Promise<string> {
  const { randomBytes, createHash } = await import("node:crypto");
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) throw new Error("Not signed in");

  const key = "jt_" + randomBytes(24).toString("hex");
  const hash = createHash("sha256").update(key).digest("hex");
  const { error } = await supabase
    .from("import_keys")
    .upsert({ user_id: userId, key_hash: hash, created_at: new Date().toISOString() });
  check(error);
  revalidatePath("/settings");
  return key;
}
