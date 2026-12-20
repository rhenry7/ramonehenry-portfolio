"use client";

import type { ReactNode } from "react";
import { artWork, designWork, profile, projectImages, projects, recycleBin, type BinItem, type Project } from "@/content/site";
import { Diagram } from "@/components/diagram";
import { Carousel } from "./carousel";
import { Icon } from "./icons";
import { IconButton } from "./icon-button";

/** Material Symbols "chevron-forward-rounded": marks a link that opens in a new tab. */
function Chevron() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" className="-mr-1 shrink-0">
      <path
        fill="currentColor"
        d="M12.6 12L8.7 8.1q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.6 4.6q.15.15.213.325t.062.375t-.062.375t-.213.325l-4.6 4.6q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7z"
      />
    </svg>
  );
}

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
      <div className="field scroll doc px-5 py-4 md:order-1 md:min-h-0 max-md:grow max-md:overflow-visible">{text}</div>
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
                  <span>{l.label}</span>
                  <Chevron />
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

/** Just the slides: each one's caption bar says what it is. */
export function DesignWindow() {
  return (
    <div className="flex h-full min-h-0 flex-col p-1">
      {/* The slides fill the whole window, and flat artwork needs a light touch. */}
      <Carousel images={designWork} title="Digital Illustration" sizes="(min-width: 768px) 1000px, 100vw" quality={90} fillHeight />
    </div>
  );
}

/** The Paintings folder in Misc: a slider of artwork, or a note while it's empty. */
export function ArtWindow() {
  if (!artWork.length) {
    return (
      <div className="field flex h-full items-center justify-center p-3 text-[13px]">
        Nothing here yet.
      </div>
    );
  }
  return (
    <div className="flex h-full min-h-0 flex-col p-1">
      <Carousel images={artWork} title="Paintings" sizes="(min-width: 768px) 1000px, 100vw" quality={90} fillHeight />
    </div>
  );
}

/** A labeled list: the title sits above an etched frame. */
function GroupBox({ label, items }: { label: string; items: string[] }) {
  return (
    <section>
      <h3 className="mb-1 text-xs font-bold">{label}</h3>
      <ul className="border border-bevel px-3 py-1.5 text-[13px] leading-[1.7] shadow-[1px_1px_#fff,inset_1px_1px_#fff]">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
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
            Hey, I’m <span className="text-title">{profile.firstName}</span>!
          </h2>
          <p className="mt-3">{profile.intro}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <GroupBox label="Skills" items={profile.skills} />
            <GroupBox label="Tools" items={profile.tools} />
          </div>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap justify-end gap-2">
        <a className="btn" href={`mailto:${profile.email}`}>
          <span>Contact</span>
        </a>
      </div>
    </div>
  );
}

/** The Misc folder: paintings, digital illustration, projects marked `misc`, and smaller games. One click opens a window. */
export function RecycleBinWindow({ open }: { open: (id: string) => void }) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <ul className="field scroll folder-view flex min-h-0 flex-1 flex-wrap content-start gap-2 p-3" aria-label="Misc">
        <li>
          <IconButton
            icon="folder"
            label="Paintings"
            selected={false}
            onSelect={() => {}}
            onOpen={() => open("art")}
            openOnClick
            wide
          />
        </li>
        <li>
          <IconButton
            icon="paint"
            label="Digital Illustration"
            selected={false}
            onSelect={() => {}}
            onOpen={() => open("design")}
            openOnClick
            wide
          />
        </li>
        {projects.filter((p) => p.misc).map((p) => (
          <li key={p.slug}>
            <IconButton
              icon="folder"
              label={p.title}
              hint={`${p.title} — ${p.kicker}`}
              selected={false}
              onSelect={() => {}}
              onOpen={() => open(`project:${p.slug}`)}
              openOnClick
              wide
            />
          </li>
        ))}
        {recycleBin.map((b) => (
          <li key={b.slug}>
            <IconButton
              icon="joystick"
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
    </div>
  );
}

/** One game from the Recycle Bin: description and Play button, screenshot beside it. */
export function BinItemWindow({ item }: { item: BinItem }) {
  return (
    <TwoColumn
      images={<Carousel key={item.slug} images={[item.image, ...(item.gallery ?? [])]} title={item.title} />}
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
            <a className="btn btn-primary px-5 font-bold" href={item.play.href} target="_blank" rel="noopener">
              <span>▶ {item.play.label}</span>
            </a>
            {item.code && (
              <a className="btn" href={item.code.href} target="_blank" rel="noopener">
                <span>{item.code.label}</span>
                <Chevron />
              </a>
            )}
          </p>
        </article>
      }
    />
  );
}
