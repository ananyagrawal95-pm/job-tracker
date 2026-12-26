"use client"; // drag-and-drop happens in the browser

// =============================================================================
// The pipeline board.
// How dragging works (using the dnd-kit library):
//   • every card is "draggable"
//   • every column AND every card is a "drop target"
//   • drop on a column  → the card goes to the bottom of that column
//   • drop on a card    → the card goes just above that card
// The board updates on screen instantly, then saves to the database in the
// background (the database trigger then adds the move to the job's timeline).
// In demo mode (the public /demo page) nothing is saved: moves only happen on
// screen and reset when the page is reloaded.
// =============================================================================

import { useState, useTransition } from "react";
import Link from "next/link";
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
import { STATUSES, isStatus, type Status } from "@/lib/statuses";
import { moveJob } from "@/lib/actions";
import type { Job } from "@/lib/types";

export default function KanbanBoard({ initialJobs, demo = false }: { initialJobs: Job[]; demo?: boolean }) {
  const [jobs, setJobs] = useState(initialJobs);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  // A drag only starts after moving 6px (mouse) or holding 200ms (touch),
  // so a normal click still opens the job.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
  );

  // The cards in one column, top to bottom.
  const columnJobs = (status: Status) =>
    jobs.filter((j) => j.status === status).sort((a, b) => a.position - b.position);

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    if (!over) return;

    const dragged = jobs.find((j) => j.id === active.id);
    if (!dragged || over.id === dragged.id) return;

    let newStatus: Status;
    let newPosition: number;

    if (isStatus(over.id)) {
      // Dropped on a column → bottom of that column.
      newStatus = over.id;
      const others = columnJobs(newStatus).filter((j) => j.id !== dragged.id);
      newPosition = others.length ? others[others.length - 1].position + 1000 : 1000;
    } else {
      // Dropped on a card → just above it. The new position is halfway between
      // that card and the one before it, so no other card needs renumbering.
      const target = jobs.find((j) => j.id === over.id);
      if (!target) return;
      newStatus = target.status;
      const others = columnJobs(newStatus).filter((j) => j.id !== dragged.id);
      const index = others.findIndex((j) => j.id === target.id);
      const before = index > 0 ? others[index - 1].position : target.position - 2000;
      newPosition = (before + target.position) / 2;
    }

    // 1. Update the screen straight away.
    const previous = jobs;
    setJobs((all) => all.map((j) => (j.id === dragged.id ? { ...j, status: newStatus, position: newPosition } : j)));

    // 2. Save. If saving fails, put the card back and show a message.
    //    (Demo cards are never saved.)
    if (demo) return;
    startTransition(async () => {
      try {
        setError(null);
        await moveJob(dragged.id, newStatus, newPosition);
      } catch {
        setJobs(previous);
        setError("Couldn't save that move — please try again.");
      }
    });
  }

  const activeJob = jobs.find((j) => j.id === activeId);

  return (
    <>
      {error && <p className="mb-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      <DndContext
        sensors={sensors}
        onDragStart={(e) => setActiveId(String(e.active.id))}
        onDragCancel={() => setActiveId(null)}
        onDragEnd={handleDragEnd}
      >
        {/* Columns share the width so they all fit. Only phones scroll sideways. */}
        <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-4 md:gap-2 lg:gap-3">
          {STATUSES.map((s) => (
            <Column key={s.id} status={s.id} label={s.label} dot={s.dot} jobs={columnJobs(s.id)} demo={demo} />
          ))}
        </div>

        {/* The floating copy of the card that follows your cursor while dragging */}
        <DragOverlay>{activeJob && <CardBody job={activeJob} lifted />}</DragOverlay>
      </DndContext>
    </>
  );
}

function Column({
  status,
  label,
  dot,
  jobs,
  demo,
}: {
  status: Status;
  label: string;
  dot: string;
  jobs: Job[];
  demo: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <section
      ref={setNodeRef}
      className={`flex w-64 shrink-0 flex-col rounded-xl border p-3 transition-colors md:w-auto md:min-w-0 md:flex-1 md:p-2 ${
        isOver ? "border-indigo-300 bg-indigo-50" : "border-slate-200 bg-slate-100/60"
      }`}
    >
      <h2 className="mb-3 flex items-center gap-2 px-1 text-sm font-semibold text-slate-700">
        <span className={`h-2 w-2 rounded-full ${dot}`} />
        {label}
        <span className="ml-auto text-xs font-normal text-slate-400">{jobs.length}</span>
      </h2>
      <div className="flex min-h-24 flex-col gap-2">
        {jobs.map((job) => (
          <Card key={job.id} job={job} demo={demo} />
        ))}
        {jobs.length === 0 && <p className="px-1 py-6 text-center text-xs text-slate-400">Drop cards here</p>}
      </div>
    </section>
  );
}

function Card({ job, demo }: { job: Job; demo: boolean }) {
  const drag = useDraggable({ id: job.id });
  const drop = useDroppable({ id: job.id });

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
      {/* A line shows where the card will land when you hover over another card */}
      {drop.isOver && !drag.isDragging && <div className="absolute -top-1.5 left-0 right-0 h-0.5 rounded bg-indigo-500" />}
      {/* Demo cards have no detail page, so they aren't links */}
      {demo ? (
        <CardBody job={job} />
      ) : (
        <Link href={`/jobs/${job.id}`} draggable={false}>
          <CardBody job={job} />
        </Link>
      )}
    </div>
  );
}

function CardBody({ job, lifted }: { job: Job; lifted?: boolean }) {
  return (
    <div
      className={`cursor-grab break-words rounded-lg border border-slate-200 bg-white p-3 hover:border-slate-300 ${
        lifted ? "rotate-2 shadow-lg" : "shadow-sm"
      }`}
    >
      {job.needs_review && (
        <p
          title={job.review_note ?? "Added from email — please check"}
          className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800"
        >
          ⚠ Check
        </p>
      )}
      <p className="text-sm font-medium text-slate-900">{job.role}</p>
      <p className="text-sm text-slate-500">{job.company}</p>
      {(job.location || job.salary) && (
        <p className="mt-2 truncate text-xs text-slate-400">{[job.location, job.salary].filter(Boolean).join(" · ")}</p>
      )}
    </div>
  );
}
