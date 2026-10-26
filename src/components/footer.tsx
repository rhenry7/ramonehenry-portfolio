import { profile } from "@/content/site";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>
          © {profile.name}. Designed and built with Next.js.
        </p>
        <ul className="flex gap-5">
          <li><a className="link hover:text-ink" href={`mailto:${profile.email}`}>Email</a></li>
          <li><a className="link hover:text-ink" href={profile.links.github} rel="noopener" target="_blank">GitHub</a></li>
          <li><a className="link hover:text-ink" href={profile.links.linkedin} rel="noopener" target="_blank">LinkedIn</a></li>
        </ul>
      </div>
    </footer>
  );
}
