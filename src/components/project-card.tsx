import Link from "next/link";
import type { Project } from "@/content/site";
import { Media } from "./media";

export function ProjectCard({ project, index, featured = false }: { project: Project; index: number; featured?: boolean }) {
  return (
    <article className={`group ${featured ? "md:col-span-2 md:grid md:grid-cols-5 md:gap-10" : ""}`}>
      <Link href={`/work/${project.slug}`} className={`block ${featured ? "md:col-span-3" : ""}`} tabIndex={-1} aria-hidden>
        <Media
          img={project.cover}
          sizes={featured ? "(min-width: 768px) 60vw, 100vw" : "(min-width: 768px) 50vw, 100vw"}
          priority={featured}
          className="transition-transform duration-500 group-hover:-translate-y-1"
        />
      </Link>
      <div className={`mt-5 ${featured ? "md:col-span-2 md:mt-0 md:flex md:flex-col md:justify-center" : ""}`}>
        <p className="font-mono text-xs text-muted">
          <span className="text-accent">{String(index).padStart(2, "0")}</span> — {project.kicker}
        </p>
        <h3 className={`mt-2 font-serif leading-[1.05] tracking-tight ${featured ? "text-4xl sm:text-5xl" : "text-3xl"}`}>
          <Link href={`/work/${project.slug}`} className="link">
            {project.title}
          </Link>
        </h3>
        <p className="mt-3 max-w-prose text-[15px] leading-relaxed text-muted">{project.summary}</p>
        {project.highlight && featured && (
          <p className="mt-4 border-l-2 border-accent pl-3 text-sm">{project.highlight}</p>
        )}
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tech stack">
          {project.stack.slice(0, featured ? 7 : 5).map((t) => (
            <li key={t} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] text-muted">
              {t}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
