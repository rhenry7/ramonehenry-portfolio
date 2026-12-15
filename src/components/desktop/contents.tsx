"use client";

import type { ReactNode } from "react";
import { designWork, profile, projectImages, recycleBin, type BinItem, type Project } from "@/content/site";
import { Diagram } from "@/components/diagram";
import { Carousel } from "./carousel";
import { Icon } from "./icons";
import { IconButton } from "./icon-button";

/** Two columns: scrollable text on the left, image carousel on the right. Stacked on phones. */
function TwoColumn({ text, images }: { text: ReactNode; images: ReactNode | null }) {
  // No images: the text takes the whole window.
  if (!images) {
    return (
      <div className="flex h-full min-h-0 flex-col p-1">
        <div className="field scroll doc min-h-0 flex-1 px-5 py-4">{text}</div>
      </div>
    );
  }
  return (
    <div className="flex h-full min-h-0 flex-col gap-2 overflow-auto p-1 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.43fr)] md:overflow-hidden">
      <div className="shrink-0 md:order-2 md:min-h-0">{images}</div>
      <div className="field scroll doc px-5 py-4 md:order-1 md:min-h-0 max-md:overflow-visible">{text}</div>
    </div>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return <h3 className="mt-6 mb-2 border-b border-bevel pb-1 text-[15px] font-bold">{children}</h3>;
}

export function ProjectWindow({ project }: { project: Project }) {
  const facts = [
    project.year && { k: "When", v: project.year },
    { k: "Role", v: project.role },
    { k: "Stack", v: project.stack.join(", ") },
  ].filter(Boolean) as { k: string; v: string }[];

  return (
    <TwoColumn
      images={
        projectImages(project).length ? (
          <Carousel key={project.slug} images={projectImages(project)} title={project.title} />
        ) : null
      }
      text={
        <article>
          <p className="text-xs font-bold text-title">{project.kicker}</p>
          <h2 className="mt-1 text-xl font-bold leading-tight">{project.title}</h2>
          <p className="mt-3">{project.summary}</p>

          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
            {facts.map((f) => (
              <div key={f.k} className="contents">
                <dt className="font-bold">{f.k}:</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>

          {project.links.length > 0 && (
            <p className="mt-4 flex flex-wrap gap-2">
              {project.links.map((l) => (
                <a
                  key={l.href}
                  className={l.label === "Live app" ? "btn btn-primary" : "btn"}
                  href={l.href}
                  target="_blank"
                  rel="noopener"
                >
                  <span>{l.label} ↗</span>
                </a>
              ))}
            </p>
          )}

          {project.sections.map((s) => (
            <section key={s.heading}>
              <Heading>{s.heading}</Heading>
              {s.body?.map((para) => (
                <p key={para} className="mt-2">
                  {para}
                </p>
              ))}
              {s.diagram && <Diagram name={s.diagram} />}
              {s.bullets && (
                <ul className="mt-2 list-[square] space-y-1.5 pl-5">
                  {s.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>
      }
    />
  );
}

export function DesignWindow() {
  return (
    <TwoColumn
      images={<Carousel images={designWork} title="Design background" />}
      text={
        <article>
          <h2 className="text-xl font-bold leading-tight">Digital Illustration</h2>
          <p className="mt-3">
            I have designed for brands including Viacom, CBS, and Macy&apos;s, and studied Communications Design at Pratt. I focus on type, spacing, and interaction details.
          </p>
        </article>
      }
    />
  );
}

export function AboutWindow() {
  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-3">
      <div className="scroll flex min-h-0 flex-1 gap-4">
        <Icon name="computer" size={48} className="hidden shrink-0 sm:block" />
        <div className="doc">
          <p className="text-xs font-bold">
            {profile.title} · {profile.location}
          </p>
          <h2 className="mt-1 text-2xl font-bold leading-tight">
            Hi! I&apos;m <span className="text-title">{profile.name}</span>.
          </h2>
          <p className="mt-3 font-bold">{profile.headline}</p>
          <p className="mt-2">{profile.intro}</p>
          <p className="field mt-4 flex items-center gap-2 px-3 py-2">
            <span className="inline-block h-2.5 w-2.5 shrink-0 bg-[#2f9e44]" aria-hidden />
            {profile.availability}
          </p>
          <p className="mt-3 text-xs">Tip: double-click a project folder on the desktop to open it, or use the Start menu.</p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap justify-end gap-2">
        <a className="btn" href={profile.resume} target="_blank" rel="noopener">
          <span>Résumé</span>
        </a>
        <a className="btn" href={`mailto:${profile.email}`}>
          <span>Email me</span>
        </a>
      </div>
    </div>
  );
}

/** The Recycle Bin: a folder of smaller games. One click opens a game's window. */
export function RecycleBinWindow({ open }: { open: (id: string) => void }) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <ul className="field scroll folder-view flex min-h-0 flex-1 flex-wrap content-start gap-2 p-3" aria-label="Miscellaneous">
        {recycleBin.map((b) => (
          <li key={b.slug}>
            <IconButton
              icon="app"
              label={b.title}
              hint={`${b.title} — ${b.kicker}`}
              selected={false}
              onSelect={() => {}}
              onOpen={() => open(`bin:${b.slug}`)}
              openOnClick
              wide
            />
          </li>
        ))}
      </ul>
      <div className="mt-1 flex shrink-0 gap-1 text-xs">
        <p className="status flex-1 px-2 py-0.5">{recycleBin.length} object(s)</p>
        <p className="status px-2 py-0.5">Click one to open it</p>
      </div>
    </div>
  );
}

/** One game from the Recycle Bin: description and Play button, screenshot beside it. */
export function BinItemWindow({ item }: { item: BinItem }) {
  return (
    <TwoColumn
      images={<Carousel key={item.slug} images={[item.image]} title={item.title} />}
      text={
        <article>
          <p className="text-xs font-bold text-title">{item.kicker}</p>
          <h2 className="mt-1 text-xl font-bold leading-tight">{item.title}</h2>
          {item.summary.map((para) => (
            <p key={para} className="mt-3">
              {para}
            </p>
          ))}
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
            <dt className="font-bold">When:</dt>
            <dd>{item.year}</dd>
            <dt className="font-bold">Stack:</dt>
            <dd>{item.stack.join(", ")}</dd>
          </dl>
          <p className="mt-5 flex flex-wrap gap-2">
            <a className="btn px-5 font-bold" href={item.play.href} target="_blank" rel="noopener">
              <span>▶ {item.play.label}</span>
            </a>
            {item.code && (
              <a className="btn" href={item.code.href} target="_blank" rel="noopener">
                <span>{item.code.label} ↗</span>
              </a>
            )}
          </p>
        </article>
      }
    />
  );
}
