"use client"; // drag-and-drop and editing happen in the browser

// =============================================================================
// The Aspiration companies board. Works like the pipeline board: drag a card to
// another column, or above another card. You can also add, edit and delete
// companies here, and name the third column.
// Changes show on screen straight away, then save in the background.
// =============================================================================

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import SubmitButton from "@/components/SubmitButton";
import { deleteCompany, moveCompany, renameCompanyColumn, saveCompany } from "@/lib/actions";
import { COMPANY_COLUMNS, isCompanyCategory, type CompanyCategory } from "@/lib/companyColumns";
import type { TargetCompany } from "@/lib/types";

const INPUT = "w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm";
const PLAIN_BUTTON = "rounded-md px-2 py-1.5 text-sm text-slate-500 hover:text-slate-900";

export default function CompanyBoard({
  initialCompanies,
  customName,
}: {
  initialCompanies: TargetCompany[];
  customName: string;
}) {
  const [companies, setCompanies] = useState(initialCompanies);
  const [thirdName, setThirdName] = useState(customName);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
  );

  const inColumn = (category: CompanyCategory) =>
    companies.filter((c) => c.category === category).sort((a, b) => a.position - b.position);

  // Save something; if it fails, put the screen back and say so.
  async function trySaving(save: () => Promise<void>, undo: () => void, message: string) {
    setError(null);
    try {
      await save();
    } catch {
      undo();
      setError(message);
    }
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    const dragged = companies.find((c) => c.id === active.id);
    if (!over || !dragged || over.id === dragged.id) return;

    // Dropped on a column → bottom of it. Dropped on a card → just above that card.
    const target = companies.find((c) => c.id === over.id);
    const category = isCompanyCategory(over.id) ? over.id : target?.category;
    if (!category) return;
    const others = inColumn(category).filter((c) => c.id !== dragged.id);
    let position = others.length ? others[others.length - 1].position + 1000 : 1000;
    if (target) {
      const index = others.findIndex((c) => c.id === target.id);
      const before = index > 0 ? others[index - 1].position : target.position - 2000;
      position = (before + target.position) / 2;
    }

    const place = (cat: CompanyCategory, pos: number) =>
      setCompanies((all) => all.map((c) => (c.id === dragged.id ? { ...c, category: cat, position: pos } : c)));
    place(category, position);
    trySaving(
      () => moveCompany(dragged.id, category, position),
      () => place(dragged.category, dragged.position),
      "Couldn't save that move — please try again.",
    );
  }

  function remove(company: TargetCompany) {
    if (!confirm(`Delete ${company.name} from this board? This can't be undone.`)) return;
    setCompanies((all) => all.filter((c) => c.id !== company.id));
    trySaving(
      () => deleteCompany(company.id),
      () => setCompanies((all) => [...all, company]),
      "Couldn't delete that company — please try again.",
    );
  }

  function rename(name: string) {
    const previous = thirdName;
    setThirdName(name);
    trySaving(() => renameCompanyColumn(name), () => setThirdName(previous), "Couldn't save that name — please try again.");
  }

  const upsert = (saved: TargetCompany) =>
    setCompanies((all) => (all.some((c) => c.id === saved.id) ? all.map((c) => (c.id === saved.id ? saved : c)) : [...all, saved]));

  const active = companies.find((c) => c.id === activeId);

  return (
    <>
      {error && (
        <p role="alert" className="mb-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}
      <DndContext
        id="companies"
        sensors={sensors}
        onDragStart={(e) => setActiveId(String(e.active.id))}
        onDragCancel={() => setActiveId(null)}
        onDragEnd={handleDragEnd}
      >
        <div className="grid items-start gap-3 md:grid-cols-3">
          {COMPANY_COLUMNS.map((col) => (
            <Column
              key={col.id}
              id={col.id}
              label={col.label ?? thirdName}
              dot={col.dot}
              onRename={col.id === "custom" ? rename : undefined}
              companies={inColumn(col.id)}
              onSaved={upsert}
              onDelete={remove}
            />
          ))}
        </div>
        <DragOverlay>{active && <CardBody company={active} lifted />}</DragOverlay>
      </DndContext>
    </>
  );
}

function Column({
  id,
  label,
  dot,
  companies,
  onRename,
  onSaved,
  onDelete,
}: {
  id: CompanyCategory;
  label: string;
  dot: string;
  companies: TargetCompany[];
  onRename?: (name: string) => void;
  onSaved: (company: TargetCompany) => void;
  onDelete: (company: TargetCompany) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const [adding, setAdding] = useState(false);
  const [renaming, setRenaming] = useState(false);

  return (
    <section
      ref={setNodeRef}
      aria-label={label || "Unnamed column"}
      className={`min-w-0 rounded-xl border p-3 transition-colors ${
        isOver ? "border-indigo-300 bg-indigo-50" : "border-slate-200 bg-slate-100/60"
      }`}
    >
      {renaming ? (
        <form
          className="mb-3 flex gap-1"
          onSubmit={(e) => {
            e.preventDefault();
            onRename?.(String(new FormData(e.currentTarget).get("name") ?? "").trim());
            setRenaming(false);
          }}
        >
          <input name="name" defaultValue={label} maxLength={40} autoFocus aria-label="Column name" placeholder="e.g. Fashion tech" className={INPUT} />
          <button className="rounded-md bg-indigo-600 px-3 text-sm font-medium text-white hover:bg-indigo-500">Save</button>
        </form>
      ) : (
        <h2 className="mb-3 flex items-center gap-2 px-1 text-sm font-semibold text-slate-700">
          <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} />
          <span className={`min-w-0 break-words ${label ? "" : "font-normal italic text-slate-400"}`}>{label || "No name yet"}</span>
          {onRename && (
            <button
              onClick={() => setRenaming(true)}
              className="shrink-0 rounded-md px-1.5 py-0.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
            >
              {label ? "Edit" : "Edit name"}
            </button>
          )}
          <span className="ml-auto text-xs font-normal text-slate-400">{companies.length}</span>
        </h2>
      )}

      <div className="flex min-h-16 flex-col gap-2">
        {companies.map((c) => (
          <Card key={c.id} company={c} onSaved={onSaved} onDelete={onDelete} />
        ))}
        {companies.length === 0 && !adding && <p className="py-4 text-center text-xs text-slate-400">Drop cards here</p>}
      </div>

      {adding ? (
        <div className="mt-2">
          <CompanyForm category={id} onDone={() => setAdding(false)} onSaved={onSaved} />
        </div>
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="mt-2 w-full rounded-lg px-2 py-2 text-left text-sm font-medium text-slate-500 hover:bg-white hover:text-slate-900"
        >
          + Add company
        </button>
      )}
    </section>
  );
}

function Card({
  company,
  onSaved,
  onDelete,
}: {
  company: TargetCompany;
  onSaved: (company: TargetCompany) => void;
  onDelete: (company: TargetCompany) => void;
}) {
  const [editing, setEditing] = useState(false);
  const drag = useDraggable({ id: company.id, disabled: editing });
  const drop = useDroppable({ id: company.id });

  if (editing) {
    return (
      <CompanyForm
        company={company}
        category={company.category}
        onDone={() => setEditing(false)}
        onSaved={onSaved}
        onDelete={() => onDelete(company)}
      />
    );
  }

  return (
    <div
      ref={(node) => {
        drag.setNodeRef(node);
        drop.setNodeRef(node);
      }}
      {...drag.listeners}
      {...drag.attributes}
      className={`relative ${drag.isDragging ? "opacity-30" : ""}`}
    >
      {drop.isOver && !drag.isDragging && <div className="absolute -top-1.5 left-0 right-0 h-0.5 rounded bg-indigo-500" />}
      <CardBody company={company} />
      <button
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onClick={() => setEditing(true)}
        aria-label={`Edit ${company.name}`}
        className="absolute right-2 top-2 rounded-md px-1.5 py-1 text-xs font-medium text-slate-400 hover:bg-slate-100 hover:text-slate-900"
      >
        Edit
      </button>
    </div>
  );
}

function CardBody({ company, lifted }: { company: TargetCompany; lifted?: boolean }) {
  return (
    <div
      className={`cursor-grab break-words rounded-lg border border-slate-200 bg-white p-3 hover:border-slate-300 ${
        lifted ? "rotate-1 shadow-lg" : "shadow-sm"
      }`}
    >
      <p className="pr-10 text-sm font-medium text-slate-900">{company.name}</p>
      {company.offices && <p className="text-xs text-slate-500">{company.offices}</p>}
      {company.notes && <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">{company.notes}</p>}
      {company.url && (
        <a
          href={company.url}
          target="_blank"
          rel="noopener noreferrer"
          draggable={false}
          className="mt-1.5 inline-block text-xs font-medium text-indigo-600 hover:underline"
        >
          Careers page ↗
        </a>
      )}
    </div>
  );
}

// Used both for adding a company and for editing one.
function CompanyForm({
  company,
  category,
  onDone,
  onSaved,
  onDelete,
}: {
  company?: TargetCompany;
  category: CompanyCategory;
  onDone: () => void;
  onSaved: (company: TargetCompany) => void;
  onDelete?: () => void;
}) {
  const [values, setValues] = useState({
    name: company?.name ?? "",
    offices: company?.offices ?? "",
    url: company?.url ?? "",
    notes: company?.notes ?? "",
  });
  const [failed, setFailed] = useState(false);
  // Typed text is kept in "values", so it isn't lost if saving fails.
  const field = (name: keyof typeof values) => ({
    name,
    value: values[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValues((v) => ({ ...v, [name]: e.target.value })),
  });

  return (
    <form
      action={async (form) => {
        setFailed(false);
        try {
          onSaved(await saveCompany(company?.id ?? null, category, form));
          onDone();
        } catch {
          setFailed(true);
        }
      }}
      className="space-y-2 rounded-lg border border-indigo-200 bg-white p-3"
    >
      <input {...field("name")} required autoFocus aria-label="Company name" placeholder="Company name" className={INPUT} />
      <input {...field("offices")} aria-label="Offices" placeholder="Offices, e.g. Bengaluru · London" className={INPUT} />
      <input {...field("url")} inputMode="url" aria-label="Careers page link" placeholder="Careers page link" className={INPUT} />
      <textarea {...field("notes")} rows={3} aria-label="Notes" placeholder="Notes" className={INPUT} />
      {failed && <p role="alert" className="text-xs text-rose-700">Couldn&apos;t save. Check the link, then try again.</p>}
      <div className="flex flex-wrap items-center gap-1">
        <SubmitButton busyLabel="Saving…" className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500">
          Save
        </SubmitButton>
        <button type="button" onClick={onDone} className={PLAIN_BUTTON}>
          Cancel
        </button>
        {onDelete && (
          <button type="button" onClick={onDelete} className="ml-auto rounded-md px-2 py-1.5 text-sm text-rose-600 hover:bg-rose-50">
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
