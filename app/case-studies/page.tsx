// List of case studies: other products I've built, newest first.
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { CASE_STUDIES } from "@/lib/caseStudies";

export const metadata = { title: "Case studies" };

export default function CaseStudiesPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Case studies" subtitle="Other things I've built, and how I made the calls." />
      <div className="space-y-4">
        {CASE_STUDIES.map((c) => (
          <Link
            key={c.slug}
            href={`/case-studies/${c.slug}`}
            className="block rounded-xl border border-slate-200 bg-white p-5 hover:border-indigo-300 hover:shadow-sm"
          >
            <h2 className="font-semibold text-slate-900">{c.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{c.summary}</p>
            <p className="mt-3 text-xs text-slate-400">
              {c.shipped} · {c.builtWith}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
