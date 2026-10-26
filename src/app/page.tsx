import { profile, projects, experience, skills, designWork } from "@/content/site";
import { ProjectCard } from "@/components/project-card";
import { SectionLabel } from "@/components/section-label";
import { Media } from "@/components/media";

const wrap = "mx-auto max-w-6xl px-5 sm:px-8";

export default function Home() {
  const [featured, ...rest] = projects;

  return (
    <>
      {/* Hero */}
      <section className={`${wrap} pt-16 pb-20 sm:pt-28 sm:pb-28`} aria-labelledby="hero-title">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
          {profile.title} · {profile.location}
        </p>
        <h1
          id="hero-title"
          className="mt-6 max-w-4xl font-serif text-5xl leading-[1.02] tracking-tight text-balance sm:text-7xl lg:text-[5.5rem]"
        >
          Frontend engineer building React, Flutter, and <em className="whitespace-nowrap text-accent">AI-powered</em> products.
        </h1>
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted">{profile.intro}</p>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a
            href="#work"
            className="rounded-full bg-ink px-5 py-2.5 text-sm text-paper transition-opacity hover:opacity-85"
          >
            See selected work
          </a>
          <a href={profile.resume} className="link text-sm">
            Download résumé (PDF)
          </a>
          <p className="flex items-center gap-2 text-sm text-muted">
            <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
            {profile.availability}
          </p>
        </div>
      </section>

      {/* Work */}
      <section className={`${wrap} pb-24`} aria-labelledby="work">
        <SectionLabel index="01" id="work">Selected work</SectionLabel>
        <div className="grid md:grid-cols-2">
          <ProjectCard project={featured} index={1} featured />
        </div>
        <div className="mt-20 grid gap-x-8 gap-y-16 md:grid-cols-3">
          {rest.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i + 2} />
          ))}
        </div>
      </section>

      {/* Experience */}
      <section className={`${wrap} pb-24`} aria-labelledby="experience">
        <SectionLabel index="02" id="experience">Experience</SectionLabel>
        <ol className="divide-y divide-line border-b border-line">
          {experience.map((job) => (
            <li key={job.company} className="grid gap-2 py-6 md:grid-cols-12 md:gap-6">
              <p className="font-mono text-xs text-muted md:col-span-3 md:pt-1.5">{job.dates}</p>
              <div className="md:col-span-4">
                <h3 className="font-serif text-2xl leading-tight">{job.company}</h3>
                <p className="text-sm text-muted">{job.role}</p>
              </div>
              <ul className="space-y-1.5 text-[15px] leading-relaxed md:col-span-5">
                {job.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <a href={profile.resume} className="link mt-6 inline-block text-sm">
          Full résumé (PDF) →
        </a>
      </section>

      {/* Design background */}
      <section className={`${wrap} pb-24`} aria-labelledby="design">
        <SectionLabel index="03" id="design">Design background</SectionLabel>
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <p className="font-serif text-3xl leading-tight">Six years as a UI/UX designer before I wrote production code.</p>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              I designed for brands including Viacom, CBS, and Macy&apos;s, and studied Communications Design at Pratt.
              That background is why I care about type, spacing, and interaction details, and why I can take a feature
              from Figma to shipped component on my own.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:col-span-2">
            {designWork.map((img) => (
              <li key={img.label}>
                <Media img={img} sizes="(min-width: 768px) 22vw, 50vw" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Skills */}
      <section className={`${wrap} pb-24`} aria-labelledby="skills">
        <SectionLabel index="04" id="skills">Toolkit</SectionLabel>
        <dl className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {skills.map((s) => (
            <div key={s.group}>
              <dt className="font-serif text-xl">{s.group}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed text-muted">{s.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Contact */}
      <section className={`${wrap} pb-28`} aria-labelledby="contact">
        <SectionLabel index="05" id="contact">Contact</SectionLabel>
        <p className="max-w-3xl font-serif text-4xl leading-[1.1] tracking-tight sm:text-6xl">
          Building something people use every day? Let&apos;s talk.
        </p>
        <a
          href={`mailto:${profile.email}`}
          className="link mt-8 inline-block font-serif text-2xl text-accent sm:text-3xl"
        >
          {profile.email}
        </a>
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <li><a className="link" href={profile.links.linkedin} target="_blank" rel="noopener">LinkedIn ↗</a></li>
          <li><a className="link" href={profile.links.github} target="_blank" rel="noopener">GitHub ↗</a></li>
          <li><a className="link" href={profile.resume}>Résumé (PDF) ↓</a></li>
        </ul>
      </section>
    </>
  );
}
