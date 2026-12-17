// One case study, laid out like a short product write-up.
import Link from "next/link";
import { notFound } from "next/navigation";
import { CASE_STUDIES } from "@/lib/caseStudies";

export function generateStaticParams() {
  return CASE_STUDIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/case-studies/[slug]">) {
  const { slug } = await params;
  const c = CASE_STUDIES.find((x) => x.slug === slug);
  return { title: c?.title ?? "Case study" };
}

function Heading({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-2 mt-8 text-lg font-semibold text-slate-900">{children}</h2>;
}

export default async function CaseStudyPage({ params }: PageProps<"/case-studies/[slug]">) {
  const { slug } = await params;
  const c = CASE_STUDIES.find((x) => x.slug === slug);
  if (!c) notFound();

  return (
    <article className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6 sm:p-10">
      <Link href="/case-studies" className="text-sm text-slate-500 hover:text-slate-900">
        ← All case studies
      </Link>
      <p className="mt-4 text-xs font-medium uppercase tracking-wide text-indigo-600">Case study</p>
      <h1 className="mt-1 text-2xl font-semibold text-slate-900 sm:text-3xl">{c.title}</h1>

      <dl className="mt-5 grid gap-3 rounded-lg bg-slate-50 p-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs text-slate-400">Role</dt>
          <dd className="text-slate-700">{c.role}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-400">Shipped</dt>
          <dd className="text-slate-700">{c.shipped}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-400">Built with</dt>
          <dd className="text-slate-700">{c.builtWith}</dd>
        </div>
      </dl>

      <Heading>Problem</Heading>
      {c.problem.map((p) => (
        <p key={p} className="leading-relaxed text-slate-700">{p}</p>
      ))}

      {c.sections.map((s) => {
        const List = s.numbered ? "ol" : "ul";
        return (
          <section key={s.heading}>
            <Heading>{s.heading}</Heading>
            {s.intro && <p className="mb-2 leading-relaxed text-slate-700">{s.intro}</p>}
            {s.body && <p className="leading-relaxed text-slate-700">{s.body}</p>}
            {s.points && (
              <List className={`space-y-2 pl-5 text-slate-700 ${s.numbered ? "list-decimal" : "list-disc"}`}>
                {s.points.map((p) => (
                  <li key={p} className="leading-relaxed">{p}</li>
                ))}
              </List>
            )}
          </section>
        );
      })}

      <Heading>What I learned</Heading>
      <ul className="list-disc space-y-2 pl-5 text-slate-700">
        {c.learned.map((p) => (
          <li key={p} className="leading-relaxed">{p}</li>
        ))}
      </ul>
    </article>
  );
}
