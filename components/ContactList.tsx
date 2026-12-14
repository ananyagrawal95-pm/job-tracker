// People linked to a job, plus a small form to add another.
import { addContact, deleteContact } from "@/lib/actions";
import type { Contact } from "@/lib/types";
import SubmitButton from "@/components/SubmitButton";

const input =
  "w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm focus:border-indigo-500 focus:outline-none";

export default function ContactList({ jobId, contacts }: { jobId: string; contacts: Contact[] }) {
  return (
    <div className="space-y-4">
      {contacts.length === 0 && <p className="text-sm text-slate-400">No contacts yet.</p>}

      <ul className="space-y-3">
        {contacts.map((c) => (
          <li key={c.id} className="flex items-start justify-between gap-2 text-sm">
            <div>
              <p className="font-medium text-slate-800">{c.name}</p>
              {c.title && <p className="text-slate-500">{c.title}</p>}
              <div className="flex gap-3 text-xs">
                {c.email && (
                  <a href={`mailto:${c.email}`} className="text-indigo-600 hover:underline">
                    {c.email}
                  </a>
                )}
                {c.linkedin_url && (
                  <a href={c.linkedin_url} target="_blank" className="text-indigo-600 hover:underline">
                    LinkedIn
                  </a>
                )}
              </div>
            </div>
            {/* .bind() pre-fills which contact to delete when the button is pressed */}
            <form action={deleteContact.bind(null, c.id, jobId)}>
              <SubmitButton busyLabel="Removing…" ariaLabel={`Remove ${c.name}`} className="text-xs text-slate-400 hover:text-rose-600">
                Remove
              </SubmitButton>
            </form>
          </li>
        ))}
      </ul>

      <form action={addContact.bind(null, jobId)} className="space-y-2 border-t border-slate-100 pt-4">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Add contact</p>
        <input name="name" required placeholder="Name *" className={input} />
        <input name="title" placeholder="Title (e.g. Recruiter)" className={input} />
        <input name="email" type="email" placeholder="Email" className={input} />
        <input name="linkedin_url" type="url" placeholder="LinkedIn URL" className={input} />
        <SubmitButton busyLabel="Adding…" className="w-full rounded-md border border-slate-300 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
          Add
        </SubmitButton>
      </form>
    </div>
  );
}
