"use client"; // filters, search and edit mode happen in the browser

// The Remote jobs list: filter tabs (To check / Shortlisted / Not a fit / All),
// a search box, an "Add company" form, then one card per company with its
// links, open roles and buttons to shortlist, rule out, edit or delete it.

import { useState } from "react";
import { createLead, deleteLead, setLeadStatus, updateLead } from "@/lib/actions";
import type { Lead } from "@/lib/types";
import SubmitButton from "@/components/SubmitButton";

type Filter = Lead["status"] | "all";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "to_check", label: "To check" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "not_a_fit", label: "Not a fit" },
  { value: "all", label: "All" },
];

const STATUS_STYLE: Record<Lead["status"], string> = {
  to_check: "bg-slate-100 text-slate-600",
  shortlisted: "bg-emerald-50 text-emerald-700",
  not_a_fit: "bg-rose-50 text-rose-600",
};
const STATUS_LABEL: Record<Lead["status"], string> = {
  to_check: "To check",
  shortlisted: "Shortlisted",
  not_a_fit: "Not a fit",
};

export default function LeadList({ leads }: { leads: Lead[] }) {
  const [filter, setFilter] = useState<Filter>("to_check");
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);

  const term = search.trim().toLowerCase();
  const shown = leads.filter(
    (l) =>
      (filter === "all" || l.status === filter) &&
      (!term || [l.company, l.india_location, l.open_roles, l.notes, l.stage].some((v) => v?.toLowerCase().includes(term))),
  );
  const count = (f: Filter) => (f === "all" ? leads.length : leads.filter((l) => l.status === f).length);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${
              filter === f.value ? "bg-indigo-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            {f.label} <span className="tabular-nums opacity-70">{count(f.value)}</span>
          </button>
        ))}
        <button onClick={() => setAdding((a) => !a)} className="ml-auto rounded-md px-3 py-1.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50">
          {adding ? "Close" : "+ Add company"}
        </button>
      </div>

      {adding && (
        <div className="rounded-xl border border-indigo-200 bg-white p-5">
          <LeadForm action={createLead} submitLabel="Add company" onDone={() => setAdding(false)} />
        </div>
      )}

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search companies, roles, notes…"
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
      />

      {leads.length === 0 && (
        <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-400">No companies yet.</p>
      )}
      {leads.length > 0 && shown.length === 0 && <p className="py-6 text-center text-sm text-slate-400">Nothing here.</p>}

      {shown.map((l) => (
        <LeadCard key={l.id} lead={l} />
      ))}
    </div>
  );
}

// "Senior PM | https://…" → { title, url }
function parseRoles(text: string | null) {
  return (text ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, url] = line.split("|").map((p) => p.trim());
      return { title: title || url, url: url?.startsWith("http") ? url : null };
    });
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">
      {children}
    </a>
  );
}

function LeadCard({ lead }: { lead: Lead }) {
  const [editing, setEditing] = useState(false);
  const roles = parseRoles(lead.open_roles);

  if (editing) {
    return (
      <div className="rounded-xl border border-indigo-200 bg-white p-5">
        <LeadForm action={updateLead.bind(null, lead.id)} lead={lead} submitLabel="Save" onDone={() => setEditing(false)} />
      </div>
    );
  }

  const statusButton = (status: Lead["status"], label: string, style: string) =>
    lead.status !== status && (
      <form action={setLeadStatus.bind(null, lead.id, status)}>
        <SubmitButton busyLabel="…" className={`rounded-md px-3 py-1 text-sm ${style}`}>
          {label}
        </SubmitButton>
      </form>
    );

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-900">{lead.company}</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {[lead.hq && `HQ ${lead.hq}`, lead.stage, lead.india_location].filter(Boolean).join(" · ")}
          </p>
        </div>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[lead.status]}`}>{STATUS_LABEL[lead.status]}</span>
      </div>

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {lead.website && <ExternalLink href={lead.website}>Website ↗</ExternalLink>}
        {lead.careers_url && <ExternalLink href={lead.careers_url}>Careers page ↗</ExternalLink>}
      </div>

      {lead.india_signal && (
        <p className="mt-3 text-sm text-slate-700">
          <span className="font-medium text-slate-900">India signal: </span>
          {lead.india_signal}
        </p>
      )}

      {roles.length > 0 && (
        <div className="mt-3 text-sm">
          <p className="font-medium text-slate-900">Matching roles</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-slate-700">
            {roles.map((r, i) => (
              <li key={i}>{r.url ? <ExternalLink href={r.url}>{r.title}</ExternalLink> : r.title}</li>
            ))}
          </ul>
        </div>
      )}

      {lead.salary && (
        <p className="mt-2 text-sm text-slate-700">
          <span className="font-medium text-slate-900">Salary: </span>
          {lead.salary}
        </p>
      )}
      {lead.notes && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-500">{lead.notes}</p>}

      <div className="mt-3 flex flex-wrap items-center justify-end gap-1 border-t border-slate-100 pt-3">
        {statusButton("shortlisted", "Shortlist", "text-emerald-700 hover:bg-emerald-50")}
        {statusButton("not_a_fit", "Not a fit", "text-slate-500 hover:bg-slate-100")}
        {statusButton("to_check", "Back to To check", "text-slate-500 hover:bg-slate-100")}
        <button onClick={() => setEditing(true)} className="rounded-md px-3 py-1 text-sm text-slate-500 hover:bg-slate-100">
          Edit
        </button>
        <form
          action={deleteLead.bind(null, lead.id)}
          onSubmit={(e) => {
            if (!confirm(`Delete ${lead.company} from the list?`)) e.preventDefault();
          }}
        >
          <SubmitButton busyLabel="Deleting…" className="rounded-md px-3 py-1 text-sm text-slate-400 hover:bg-rose-50 hover:text-rose-600">
            Delete
          </SubmitButton>
        </form>
      </div>
    </article>
  );
}

function LeadForm({
  action,
  lead,
  submitLabel,
  onDone,
}: {
  action: (form: FormData) => Promise<void>;
  lead?: Lead;
  submitLabel: string;
  onDone: () => void;
}) {
  const input =
    "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100";
  const label = "block text-sm font-medium text-slate-700";
  const field = (name: keyof Lead, title: string, placeholder?: string) => (
    <label className={label}>
      {title}
      <input name={name} defaultValue={(lead?.[name] as string) ?? ""} placeholder={placeholder} className={input} />
    </label>
  );

  return (
    <form
      action={async (form) => {
        await action(form);
        onDone();
      }}
      className="space-y-3"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={label}>
          Company
          <input name="company" required defaultValue={lead?.company ?? ""} className={input} />
        </label>
        {field("stage", "Stage / last round", "Series B — $40M, 2026")}
        {field("website", "Website", "https://…")}
        {field("careers_url", "Careers page", "https://…")}
        {field("india_location", "India location", "Bengaluru")}
        {field("salary", "Salary", "Not listed")}
      </div>
      {field("india_signal", "India signal", "Why you think they hire in India")}
      <label className={label}>
        Matching roles <span className="font-normal text-slate-400">(one per line: Title | link)</span>
        <textarea name="open_roles" rows={3} defaultValue={lead?.open_roles ?? ""} className={input} />
      </label>
      <label className={label}>
        Notes
        <textarea name="notes" rows={2} defaultValue={lead?.notes ?? ""} className={input} />
      </label>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onDone} className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">
          Cancel
        </button>
        <SubmitButton busyLabel="Saving…" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500">
          {submitLabel}
        </SubmitButton>
      </div>
    </form>
  );
}
