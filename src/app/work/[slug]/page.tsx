import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/site";
import { Media } from "@/components/media";
import { Diagram } from "@/components/diagram";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    openGraph: { title: project.title, description: project.summary },
  };
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const i = projects.indexOf(project);
  const next = projects[(i + 1) % projects.length];

  const facts = [
    project.year && { k: "When", v: project.year },
    { k: "Role", v: project.role },
    { k: "Stack", v: project.stack.join(", ") },
  ].filter(Boolean) as { k: string; v: string }[];

  return (
    <article className="mx-auto max-w-6xl px-5 pt-12 pb-24 sm:px-8 sm:pt-16">
      <Link href="/#work" className="link font-mono text-xs uppercase tracking-[0.2em] text-muted hover:text-ink">
        ← All work
      </Link>

      <header className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="font-mono text-xs text-accent">{project.kicker}</p>
          <h1 className="mt-3 font-serif text-5xl leading-[1.02] tracking-tight text-balance sm:text-6xl">
            {project.title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{project.summary}</p>
        </div>
        <dl className="space-y-4 border-t border-ink pt-4 text-sm lg:col-span-4">
          {facts.map((f) => (
            <div key={f.k}>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-muted">{f.k}</dt>
              <dd className="mt-1 leading-relaxed">{f.v}</dd>
            </div>
          ))}
          {project.links.length > 0 && (
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-muted">Links</dt>
              <dd className="mt-1 flex flex-wrap gap-4">
                {project.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noopener" className="link text-accent">
                    {l.label} ↗
                  </a>
                ))}
              </dd>
            </div>
          )}
        </dl>
      </header>

      <Media img={project.cover} priority sizes="(min-width: 1152px) 1088px, 100vw" className="mt-14" />

      {project.highlight && (
        <p className="mx-auto mt-14 max-w-3xl border-l-2 border-accent pl-5 font-serif text-3xl leading-tight sm:text-4xl">
          {project.highlight}
        </p>
      )}

      <div className="mx-auto mt-16 max-w-3xl space-y-14">
        {project.sections.map((s) => (
          <section key={s.heading} aria-labelledby={`h-${s.heading}`}>
            <h2 id={`h-${s.heading}`} className="font-serif text-3xl tracking-tight">
              {s.heading}
            </h2>
            {s.body && s.body.length > 0 && (
              <div className="mt-4 space-y-4 text-[17px] leading-relaxed">
                {s.body.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            )}
            {s.diagram && <Diagram name={s.diagram} />}
            {s.bullets && (
              <ul className="mt-5 space-y-2.5 text-[17px] leading-relaxed">
                {s.bullets.map((b) => (
                  <li key={b} className="flex gap-3">
                    <span aria-hidden className="mt-[0.7em] h-px w-4 shrink-0 bg-accent" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}
            {s.image && <Media img={s.image} className="mt-8" sizes="(min-width: 768px) 768px, 100vw" />}
          </section>
        ))}
      </div>

      <nav aria-label="Next project" className="mt-24 border-t border-ink pt-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Next project</p>
        <Link href={`/work/${next.slug}`} className="link mt-3 inline-block font-serif text-4xl tracking-tight sm:text-5xl">
          {next.title} →
        </Link>
      </nav>
    </article>
  );
}
